#!/usr/bin/env python3
"""Gera painel/pendencias.html a partir de tarefas/TAREFAS.md. Falha se uma linha estiver fora do formato."""
import html, re, sys
from pathlib import Path
R = Path(__file__).resolve().parent.parent
css = re.search(r"<link href=.*?</style>", (R/"painel/ferramentas.html").read_text(encoding="utf-8"), re.S).group(0)
secs, atual = [], None
for l in (R/"tarefas/TAREFAS.md").read_text(encoding="utf-8").splitlines():
    if l.startswith("## "): atual = (l[3:], []); secs.append(atual)
    elif atual and l.startswith("- "):
        p = [x.strip().strip("*") for x in l[2:].split(" | ")]
        if len(p) != (2 if atual[0] == "Feito" else 3): sys.exit(f"fora do formato: {l[:90]}")
        atual[1].append([html.escape(x) for x in p])
def bloco(t, its):
    if t == "Feito": li = "".join(f"<li><b>{a}</b><p>{b}</p></li>" for a, b in its)
    else: li = "".join(f"<li><b>{a}</b><p>{b}</p><small>{c}</small></li>" for a, b, c in its)
    return f'<section><h2>{html.escape(t)} <span>{len(its)}</span></h2><ul>{li}</ul></section>'
data = sys.argv[1] if len(sys.argv) > 1 else sys.exit("uso: gerar_pendencias.py DD/MM/AAAA")
extra = """<style>main{max-width:860px}h2{font:400 26px/1.2 "Libre Caslon Text",Georgia,serif;margin:28px 0 4px;border-bottom:1px solid var(--ink);padding-bottom:8px}h2 span{color:var(--mut);font:500 16px Inter,sans-serif}ul{list-style:none;margin:0;padding:0}li{border-bottom:1px solid var(--rule);padding:14px 0}li p{margin:2px 0}li small{color:var(--teal);font-size:14px;font-weight:500}</style>"""
(R/"painel/pendencias.html").write_text(f"""<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Nossas pendências</title>
<meta name="claude:search" content="Lista de pendências do Giuseppe e do Concierge: o que depende de cada um, o que espera outras pessoas e o que já foi feito.">
{css}{extra}</head><body>
<header><h1>Nossas pendências</h1><p>O que depende de você, o que eu estou devendo e o que já foi feito. Atualizado em {data}.</p></header>
<main>{''.join(bloco(*s) for s in secs)}</main></body></html>
""", encoding="utf-8")
print({t: len(i) for t, i in secs})
