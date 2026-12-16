#!/usr/bin/env bash
# testes/rodar.sh <filme> — portão: motor sem assunto, ficha coerente, quadro repetível
set -uo pipefail
cd "$(dirname "$0")/.."; F=${1:-drone}; N=0; R=0
ok(){ N=$((N+1)); echo "ok   $1"; }; mal(){ N=$((N+1)); R=$((R+1)); echo "FALHA $1"; }
if grep -riqE "drone|h[ée]lice|bateria|pist[ãa]o|virabrequim|geladeira|compressor" motor/*.js; then mal "motor/ cita o assunto do filme"; else ok "motor/ não cita o assunto"; fi
python3 - "$F" <<'P' && ok "falas, tempos e palavras batem" || mal "falas x tempos"
import json,sys
b=f"filmes/{sys.argv[1]}/"; r=json.load(open(b+"roteiro.json"))["falas"]; t=json.load(open(b+"tempos.json")); f=t["falas"]
assert [x["id"] for x in r]==[x["id"] for x in f], "ids"
for a,c in zip(r,f): assert a["texto"].split()==[p[0] for p in c["palavras"]], a["id"]
ant=0
for c in f:
    assert c["ini"]>=ant-0.001 and c["fim"]>c["ini"], c["id"]; ant=c["fim"]
assert t["duracao"]>=ant
for a in r:
    for k in a.get("cores",{}): assert k.lower() in a["texto"].lower(), (a["id"],k)
P
node testes/repete.mjs "$F" && ok "mesmo instante, mesmo quadro (duas aberturas, ordem trocada)" || mal "quadro não repetível"
echo "$((N-R))/$N"; exit $((R>0))
