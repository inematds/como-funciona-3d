#!/usr/bin/env python3
"""som.py <filme> — trilha e efeitos calculados em conta (sem baixar nada), na marca de tempo da cena. Voz sempre na frente."""
import json, sys, subprocess, numpy as np, wave
from pathlib import Path
R = Path(__file__).resolve().parent.parent; f = sys.argv[1]; S = 48000; out = R / "saida" / f
ev = json.loads((out / "eventos.json").read_text()); D = json.loads((R / "filmes" / f / "tempos.json").read_text())["duracao"]; N = int(D * S); rng = np.random.default_rng(7)
mus, fx = np.zeros((N, 2)), np.zeros((N, 2))
def poe(b, t, x, g=1., pan=0.):
    i = int(t * S)
    if i < 0 or i >= N: return
    x = x[:N - i]; b[i:i+len(x), 0] += x * g * (1 - max(0, pan)); b[i:i+len(x), 1] += x * g * (1 + min(0, pan))
def tt(d): return np.arange(int(d * S)) / S
def marimba(fr, d=.7): t = tt(d); return (np.sin(2*np.pi*fr*t)*np.exp(-t*7) + .35*np.sin(2*np.pi*fr*3.93*t)*np.exp(-t*22) + .12*np.sin(2*np.pi*fr*9.2*t)*np.exp(-t*50)) * np.minimum(1, t*900)
def baixo(fr, d=.42): t = tt(d); return (np.sin(2*np.pi*fr*t) + .25*np.sin(4*np.pi*fr*t)) * np.exp(-t*4.5) * np.minimum(1, t*300)
def chocalho(): t = tt(.07); x = rng.normal(size=len(t)); return np.diff(x, prepend=0) * np.exp(-t*70) * .4
def bumbo(): t = tt(.24); return np.sin(2*np.pi*(48*t + 60*(1-np.exp(-t*28))/28)) * np.exp(-t*13)
nota = lambda m: 440 * 2 ** ((m - 69) / 12)
bpm = 104; b = 60 / bpm; ac = [[60,64,67,71],[57,60,64,67],[65,69,72,76],[55,59,62,67]]; t = 0.; k = 0
fig = [0,2,1,3,2,1,3,2]
while t < D:
    a = ac[(k // 8) % 4]; q = k % 8; secao = (k // 64) % 4
    if not (secao == 2 and q % 2): poe(mus, t, marimba(nota(a[fig[q]] + 12)), .16, .35 if q % 2 else -.35)
    if secao in (1, 3) and q in (3, 6): poe(mus, t, marimba(nota(a[(q + k // 8) % 4] + 24), .5), .07, -.2)
    if q in (0, 3, 6): poe(mus, t, baixo(nota(a[0] - 24 + (7 if q == 6 else 0))), .24)
    if q % 4 == 0: poe(mus, t, bumbo(), .26)
    poe(mus, t, chocalho(), .10 if q % 2 else .05, .25); t += b / 2; k += 1
def toc(): t = tt(.16); return (np.sin(2*np.pi*(310*t - 500*t*t))*np.exp(-t*38) + .5*np.sin(2*np.pi*920*t)*np.exp(-t*90))
def clique(): t = tt(.06); return np.sin(2*np.pi*1900*t)*np.exp(-t*130) + .5*rng.normal(size=len(t))*np.exp(-t*260)
def plim(): return np.concatenate([marimba(nota(84), .09), marimba(nota(91), .8)])
def erro(): t = tt(.34); return (np.sin(2*np.pi*196*t)*(t < .15) + np.sin(2*np.pi*147*t)*(t >= .17)) * np.exp(-((t % .17) * 9)) * .9
def serra(d): t = tt(d); x = rng.normal(size=len(t)); x = np.convolve(x, np.ones(6)/6, 'same'); return x * (.55 + .45*np.sign(np.sin(2*np.pi*24*t))) * np.minimum(1, np.minimum(t*9, (d-t)*9)) * .8
def helice(d):
    t = tt(d); e = np.clip(np.minimum(t/.5, (d-t)/.35), 0, 1); x = 0
    for j, fr in enumerate((118, 121.3, 124.1, 119.6)): ph = 2*np.pi*np.cumsum(fr*(.55+.45*e)*(1+.012*np.sin(2*np.pi*(.7+.3*j)*t)))/S; x = x + np.sin(ph) + .5*np.sin(2*ph) + .22*np.sin(3*ph)
    return x * e * .12
def estouro(): t = tt(.7); x = rng.normal(size=len(t)); x = np.convolve(x, np.ones(40)/40, 'same') * 5; return (x * np.exp(-t*9) + .9*np.sin(2*np.pi*(44*t + 70*(1-np.exp(-t*22))/22)) * np.exp(-t*7)) * np.minimum(1, t*400)
def maquina(d):  # motor ou compressor em marcha: batida surda e regular
    t = tt(d); e = np.clip(np.minimum(t/.4, (d-t)/.4), 0, 1); p = (t * 11) % 1
    return (np.sin(2*np.pi*52*t) * np.exp(-p*5) + .5*np.sin(2*np.pi*104*t) * np.exp(-p*7) + .25*np.sin(2*np.pi*31*t)) * e * .5
for e in ev:
    t, k = e[0], e[1]; d = e[2] if len(e) > 2 else 0
    if k == 'toc': poe(fx, t, toc(), .34)
    elif k == 'clique': poe(fx, t, clique(), .3)
    elif k == 'plim': poe(fx, t, plim(), .22)
    elif k == 'erro': poe(fx, t, erro(), .22)
    elif k == 'serra': poe(fx, t, serra(d), .12)
    elif k == 'helice' and d > .3: poe(fx, t, helice(d), .16)
    elif k == 'estouro': poe(fx, t, estouro(), .3)
    elif k == 'maquina' and d > .3: poe(fx, t, maquina(d), .13)
    elif k == 'bipes':
        for j in range(int(d / .16)): poe(fx, t + j * .16, marimba(nota(88 + (j % 3) * 3), .12), .07, (j % 3 - 1) * .4)
fade = np.clip(np.minimum(np.arange(N) / (S*.15), (N - np.arange(N)) / (S*1.2)), 0, 1)[:, None]
def grava(n, x):
    with wave.open(str(out / n), 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(S); w.writeframes((np.clip(x * fade, -1, 1) * 32767).astype('<i2').tobytes())
grava('musica.wav', mus); grava('efeitos.wav', fx)
subprocess.run(['ffmpeg','-y','-v','error','-i',str(R/'filmes'/f/'narracao.wav'),'-i',str(out/'musica.wav'),'-i',str(out/'efeitos.wav'),'-filter_complex','[0]aformat=channel_layouts=stereo,asplit[v][k];[1]volume=0.62[m];[m][k]sidechaincompress=threshold=0.03:ratio=5:attack=25:release=350[md];[2]volume=0.95[e];[v][md][e]amix=inputs=3:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000','-t',str(D),str(out/'mistura.wav')], check=True)
img = out / 'imagem.mp4'
if img.exists(): subprocess.run(['ffmpeg','-y','-v','error','-i',str(img),'-i',str(out/'mistura.wav'),'-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart',str(out/f'{f}.mp4')], check=True); print('ok:', out/f'{f}.mp4')
