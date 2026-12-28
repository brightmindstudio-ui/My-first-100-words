"""Original bed for the ticket film: warm keys, soft groove, very quiet low-passed printer texture. Beat = 0.4375 s."""
import numpy as np, wave
SR = 48000; D = 15.0; N = int(SR*D); B = .4375
L = np.zeros(N); R = np.zeros(N); rng = np.random.default_rng(5)
def add(s, at, g, pan=0.):
    i = int(at*SR); n = min(len(s), N-i)
    if n > 0: L[i:i+n] += s[:n]*g*(1-max(0,pan)); R[i:i+n] += s[:n]*g*(1+min(0,pan))
hz = lambda m: 440*2**((m-69)/12)
T = lambda d: np.arange(int(SR*d))/SR
def lp(x, k): return np.convolve(np.convolve(x, np.ones(k)/k, "same"), np.ones(k)/k, "same")
def keys(m, d):
    x = T(d); f = hz(m); e = np.minimum(1, x/.006)*np.exp(-x*1.9)*np.minimum(1, (d-x)/.08)
    return np.sin(2*np.pi*f*x + 1.1*np.exp(-x*5)*np.sin(2*np.pi*f*x))*e*(1+.12*np.sin(2*np.pi*4.6*x))
def kick():
    x = T(.3); return np.sin(2*np.pi*np.cumsum(44+62*np.exp(-x*32))/SR)*np.exp(-x*11)*np.minimum(1, x/.004)
def rim():
    x = T(.09); return lp(rng.normal(size=len(x)), 9)*np.exp(-x*55)*np.minimum(1, x/.003)*2
def shaker():
    x = T(.07); return lp(rng.normal(size=len(x)), 4)*np.exp(-x*60)*np.minimum(1, x/.012)
def bass(m, d):
    x = T(d); return np.sin(2*np.pi*hz(m)*x + .4*np.sin(2*np.pi*hz(m)*x))*np.minimum(1, x/.012)*np.minimum(1, (d-x)/.06)
def feed(d):  # paper motor: a low hum in little steps, no hiss
    x = T(d); return (lp(rng.normal(size=len(x)), 40)*3 + .5*np.sin(2*np.pi*92*x))*(.55+.45*np.sin(2*np.pi*15*x))*np.minimum(1, x/.03)*np.minimum(1, (d-x)/.06)
CH = [((60,64,67,71),36), ((57,60,64,67),33), ((62,65,69,72),38), ((55,59,62,65),31)]
for bar in range(9):
    at = bar*4*B - 2*B; ms, r = CH[bar % 4]
    if at >= 12.2: break
    for j, m in enumerate(ms):
        add(keys(m, 4*B), max(0, at)+j*.012, .10, (-.3, .3, -.15, .15)[j])
        add(keys(m, 1.5*B), max(0, at+2.5*B), .055, (.3, -.3, .15, -.15)[j])
    if at < 11.3 and bar > 0:
        for k, g in ((0,.5), (1.5,.28), (2,.42), (3.5,.25)): add(kick(), at+k*B, g)
        for k in (1, 3): add(rim(), at+k*B, .2)
        for k in range(8): add(shaker(), at+k*B/2, .05 if k % 2 else .03, .3)
        for k, d, m in ((0,1.2,0), (1.5,.45,0), (2.5,.9,7)): add(bass(r+m, d*B), at+k*B, .2)
for at, d in [(.35,.5), (1.75,.35)] + [(2.625+i*1.75,.42) for i in range(4)] + [(9.625,.45)]: add(feed(d), at, .07)
for i in range(4):  # a small rising note each time a new price is written
    for j, m in enumerate((72, 76)): add(keys(m+(0,2,4,7)[i], .9), 2.625+i*1.75+.82+j*.07, .10)
x = T(.35); add((np.sin(2*np.pi*np.cumsum(38+50*np.exp(-x*30))/SR)+lp(rng.normal(size=len(x)), 25)*2)*np.exp(-x*14)*np.minimum(1, x/.002), 10.5, .55)
for j, m in enumerate((60, 67, 72, 76, 79, 84)): add(keys(m, 2.6), 12.0+j*.05, .13)
add(bass(36, 2.2), 12.0, .16)
s = np.stack([L, R], 1); d = int(.33*SR); w = s.copy(); w[d:] += .18*s[:-d, ::-1]; w[2*d:] += .07*s[:-2*d]
w = np.tanh(w*1.3); w *= .78/np.abs(w).max(); w[-int(.6*SR):] *= np.linspace(1, 0, int(.6*SR))[:, None]
f = wave.open("public/assets/audio/ticket-music.wav", "wb"); f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((w*32767).astype("<i2").tobytes()); f.close()
