#!/usr/bin/env python3
"""voz.py <filme> — grava cada fala (voz local), confere por transcrição e escreve tempos.json + narracao.wav.
Usa o gerador do kit cardshorts (CARDSHORTS=pasta). Quem não tem: ponha voz/<id>.wav gravado por você e rode com --so-montar
(os tempos das palavras saem repartidos pelo tamanho de cada uma). Ensaio sem voz nenhuma: --mudo."""
import json, os, re, subprocess, sys
from pathlib import Path
RAIZ = Path(__file__).resolve().parent.parent
filme = RAIZ / "filmes" / sys.argv[1]
mudo = "--mudo" in sys.argv; so = mudo or "--so-montar" in sys.argv
R = json.loads((filme / "roteiro.json").read_text())
voz = filme / "voz"; voz.mkdir(exist_ok=True)
VEL = float(R.get("velocidade", 1.1)); PAUSA = float(R.get("pausa", 0.28))
def dur(p): return float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",str(p)]))
ids = [f["id"] for f in R["falas"]]
ruins = [i for i in ids if not re.match(r"^\d\d(-[a-z0-9-]+)?$", i)]
if ruins or len({i[:2] for i in ids}) != len(ids): sys.exit(f"erro: cada id começa com um número de dois dígitos que não se repete (01-abertura, 02-motor…). Confira: {ruins or ids}")
def silencio(i, w):  # o WAV atual é o silêncio do ensaio?
    reg = voz / "mudo.json"; m = json.loads(reg.read_text()).get(i) if reg.exists() else None
    return bool(m) and m[1] == w.stat().st_mtime
for f in R["falas"]:  # gravação de celular ou de outro programa vira WAV
    w = voz / f"{f['id']}.wav"
    for x in ("m4a", "mp3", "ogg", "opus", "aac"):
        o = voz / f"{f['id']}.{x}"
        if o.exists() and (not w.exists() or silencio(f['id'], w) or o.stat().st_mtime > w.stat().st_mtime): subprocess.run(["ffmpeg","-v","error","-y","-i",str(o),"-ar","48000","-ac","1",str(w)],check=True)
if mudo:  # ensaio sem voz: silêncio do tamanho provável de cada fala; nunca mexe em gravação sua; refaz se o texto mudou
    reg = voz / "mudo.json"; M = json.loads(reg.read_text()) if reg.exists() else {}
    for f in R["falas"]:
        w = voz / f"{f['id']}.wav"; m = M.get(f["id"])
        if not w.exists() or (m and m[1] == w.stat().st_mtime and m[0] != f["texto"]):
            subprocess.run(["ffmpeg","-v","error","-y","-f","lavfi","-i","anullsrc=r=48000:cl=mono","-t",f"{0.5 + len(f['texto']) * 0.055:.2f}",str(w)],check=True); M[f["id"]] = [f["texto"], w.stat().st_mtime]
    reg.write_text(json.dumps(M, ensure_ascii=False))
cs = None
if not so:
    sys.path.insert(0, os.environ.get("CARDSHORTS", str(Path.home() / "projetos/cardshorts")))
    import cardshorts as cs
    r = {"voz": R["voz"], "_obra": filme / ".obra", "cenas": [{"fala": f["texto"]} for f in R["falas"]]}
    r["_obra"].mkdir(exist_ok=True); cs.gerar_voz(r)
    for f, c in zip(R["falas"], r["cenas"]):
        subprocess.run(["ffmpeg","-y","-v","error","-i",str(c["_wav"]),"-af",f"atempo={VEL},loudnorm=I=-16:TP=-1.5,aresample=48000","-ac","1",str(voz/f"{f['id']}.wav")],check=True)
INI = float(R.get('inicio', 0)); t, saida, partes = INI, [], []
for f in R["falas"]:
    w = voz / f"{f['id']}.wav"; d = dur(w); pal = f["texto"].split()
    tempos = None
    if cs:
        ouv = cs.transcrever(w, filme / ".obra" / "conf" / f["id"], palavras=True)
        if len(ouv) == len(pal): tempos = [(x["start"], x["end"]) for x in ouv]
        elif ouv:
            ini, fim = ouv[0]["start"], ouv[-1]["end"]; pesos = [len(p)+1.5 for p in pal]; s = 0; tempos = []
            for p in pesos: tempos.append((ini+(fim-ini)*s/sum(pesos), ini+(fim-ini)*(s+p)/sum(pesos))); s += p
    if not tempos:
        pesos = [len(p)+1.5 for p in pal]; s = 0; tempos = []
        for p in pesos: tempos.append((d*s/sum(pesos), d*(s+p)/sum(pesos))); s += p
    pausa = float(f.get("pausa", PAUSA))
    saida.append({"id": f["id"], "ini": round(t,3), "fim": round(t+d+pausa,3), "palavras": [[p, round(t+a,3), round(t+b,3)] for p,(a,b) in zip(pal,tempos)]})
    partes += ["-i", str(w)]; t += d + pausa
cauda = float(R.get("cauda", 3.0))
filt = "".join(f"[{i}]apad=pad_dur={float(f.get('pausa',PAUSA))}[a{i}];" for i,f in enumerate(R["falas"])) + "".join(f"[a{i}]" for i in range(len(R["falas"]))) + f"concat=n={len(R['falas'])}:v=0:a=1,adelay={int(INI*1000)},apad=pad_dur={cauda}[o]"
subprocess.run(["ffmpeg","-y","-v","error",*partes,"-filter_complex",filt,"-map","[o]","-ar","48000",str(filme/"narracao.wav")],check=True)
(filme/"tempos.json").write_text(json.dumps({"duracao": round(t+cauda,3), "falas": saida}, ensure_ascii=False, indent=1))
print("ok: duração", round(t+cauda,2), "s")
