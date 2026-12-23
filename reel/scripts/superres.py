"""4x upscaling with the official realesr-general-x4v3 weights, without torch.

Faithful upscale only: no generative fill. The .pth is parsed with a restricted
unpickler and rebuilt as an ONNX graph (SRVGGNetCompact: conv+PReLU x33 -> pixelshuffle
+ nearest-neighbour residual).
"""
import collections, pickle, zipfile
import numpy as np, onnx, onnxruntime as ort
from onnx import helper as h, numpy_helper as nh, TensorProto as T


def load_pth(path):
    z = zipfile.ZipFile(path)
    root = [n for n in z.namelist() if n.endswith("data.pkl")][0][: -len("data.pkl")]
    types = {"FloatStorage": np.float32, "HalfStorage": np.float16}

    class U(pickle.Unpickler):
        def find_class(self, m, n):
            if n in types: return types[n]
            if n == "_rebuild_tensor_v2":
                return lambda s, off, size, stride, *a: np.lib.stride_tricks.as_strided(
                    s[off:], size, [x * s.itemsize for x in stride]).copy()
            if n == "_rebuild_parameter": return lambda d, *a: d
            if n == "OrderedDict": return collections.OrderedDict
            raise pickle.UnpicklingError(f"blocked {m}.{n}")

        def persistent_load(self, pid):
            _, ty, key, _, _ = pid
            return np.frombuffer(z.read(f"{root}data/{key}"), dtype=ty)

    sd = U(z.open(root + "data.pkl")).load()
    return sd.get("params_ema", sd.get("params", sd))


def session(path):
    sd = load_pth(path)
    ids = sorted({int(k.split(".")[1]) for k in sd})
    nodes, init, cur = [], [], "x"
    for i in ids:
        w = sd[f"body.{i}.weight"].astype(np.float32)
        if w.ndim == 4:
            init += [nh.from_array(w, f"w{i}"), nh.from_array(sd[f"body.{i}.bias"].astype(np.float32), f"b{i}")]
            nodes.append(h.make_node("Conv", [cur, f"w{i}", f"b{i}"], [f"o{i}"], pads=[1] * 4, kernel_shape=[3, 3]))
        else:
            init.append(nh.from_array(w.reshape(-1, 1, 1), f"w{i}"))
            nodes.append(h.make_node("PRelu", [cur, f"w{i}"], [f"o{i}"]))
        cur = f"o{i}"
    init.append(nh.from_array(np.array([1, 1, 4, 4], np.float32), "sc"))
    nodes += [h.make_node("DepthToSpace", [cur], ["ps"], blocksize=4, mode="CRD"),
              h.make_node("Resize", ["x", "", "sc"], ["up"], mode="nearest",
                          coordinate_transformation_mode="asymmetric", nearest_mode="floor"),
              h.make_node("Add", ["ps", "up"], ["y"])]
    g = h.make_graph(nodes, "sr", [h.make_tensor_value_info("x", T.FLOAT, [1, 3, None, None])],
                     [h.make_tensor_value_info("y", T.FLOAT, [1, 3, None, None])], init)
    m = h.make_model(g, opset_imports=[h.make_opsetid("", 17)]); m.ir_version = 8
    return ort.InferenceSession(m.SerializeToString())


def upscale(sess, rgb, tile=256, pad=16):
    H, W = rgb.shape[:2]
    out = np.zeros((H * 4, W * 4, 3), np.uint8)
    p = np.pad(rgb, ((pad, pad), (pad, pad), (0, 0)), mode="reflect").astype(np.float32) / 255
    for y in range(0, H, tile):
        for x in range(0, W, tile):
            h_, w_ = min(tile, H - y), min(tile, W - x)
            t = p[y:y + h_ + 2 * pad, x:x + w_ + 2 * pad].transpose(2, 0, 1)[None]
            r = sess.run(None, {"x": t})[0][0].transpose(1, 2, 0)[pad * 4:-pad * 4, pad * 4:-pad * 4]
            out[y * 4:(y + h_) * 4, x * 4:(x + w_) * 4] = (r.clip(0, 1) * 255 + .5).astype(np.uint8)
    return out
