"""Make ../assets/path14.js for the Chapter 14 slides.
da    butadiene + ethylene, the reaction path (M06-2X/ma-def2-SVP, toluene) from the instructor's repository mechanism-animations,
      reactions/da_butadiene_ethylene_m062x/02_irc (irc_IRC_Full_trj.xyz and irc_path.json), every fifth frame. Energies are in
      kJ/mol from separated reactants, with the transition state at +78.4 kJ/mol as in docs/results/da_butadiene_ethylene.md
scis  the turn of 1,3-butadiene (B3LYP/6-31G*), from orgo-live-figures, ch14/diels-alder-ts/path_data.js
endo, exo, anth   products, force-field shapes (MMFF94s, RDKit)
Run: python3 path14.py irc.xyz irc_path.json path_data.js"""
import json, sys, os
import numpy as np
from rdkit import Chem
from rdkit.Chem import AllChem
s = open(sys.argv[3]).read(); D = json.loads(s[s.index('{'):s.rindex('}') + 1]); R = {'H': .31, 'C': .76, 'O': .66}
def bonds(el, P, f=1.25): return [[i, j] for i in range(len(el)) for j in range(i) if np.linalg.norm(P[i] - P[j]) < f * (R[el[i]] + R[el[j]])]
out = {}
L = open(sys.argv[1]).read().split('\n'); n = int(L[0]); X = [[l.split() for l in L[k * (n + 2) + 2:(k + 1) * (n + 2)]] for k in range(len(L) // (n + 2))]; J = json.load(open(sys.argv[2])); ts = J['ts_index']; assert len(X) == len(J['energies_eh']) == 302 and np.argmax(J['energies_eh']) == ts
keep = sorted({0, len(X) - 1} | set(range(ts % 5, len(X), 5))); IRC = {'id': 'da', 'frames': [X[k] for k in keep], 'e': [round((J['energies_eh'][k] - J['energies_eh'][ts]) * 2625.4996 + 78.4, 1) for k in keep], 'x': {'s': [round((k - ts) * .05, 2) for k in keep], 'ts': keep.index(ts)}}
for q in [IRC, D['paths'][1]]:
    F = [[a[1:] for a in f] for f in q['frames']]; el = [a[0] for a in q['frames'][0]]; F = np.array(F, float); F -= F.mean(axis=1, keepdims=True)
    for i in range(1, len(F)):  # turn each frame onto the one before it
        U, _, V = np.linalg.svd(F[i].T @ F[i - 1]); d = np.sign(np.linalg.det(U @ V)); F[i] = F[i] @ (U @ np.diag([1, 1, d]) @ V)
    E = q['energies'] if 'energies' in q else q['e']
    out[q['id']] = {'e': ''.join(el), 'f': np.round(F, 3).tolist(), 'E': E, 'b0': bonds(el, F[0]), 'b1': bonds(el, F[-1]), **q.get('x', {})}
def product(smi, pick=None):
    m = Chem.AddHs(Chem.MolFromSmiles(smi)); AllChem.EmbedMolecule(m, randomSeed=7); AllChem.MMFFOptimizeMolecule(m, 'MMFF94s', maxIters=5000); P = m.GetConformer().GetPositions(); P -= P.mean(axis=0)
    U, S, V = np.linalg.svd(P); P = P @ V.T; P *= [1, 1, np.sign(np.linalg.det(V))]
    Chem.Kekulize(m, clearAromaticFlags=True)
    return m, P, {'e': ''.join(a.GetSymbol() for a in m.GetAtoms()), 'p': np.round(P, 3).tolist(), 'b': [[b.GetBeginAtomIdx(), b.GetEndAtomIdx(), int(b.GetBondTypeAsDouble())] for b in m.GetBonds()]}
q = Chem.MolFromSmarts('O=C1OC(=O)C2C1C1C=CC2C1')
for smi in ('O=C1OC(=O)[C@@H]2[C@H]1[C@H]1C=C[C@@H]2C1', 'O=C1OC(=O)[C@@H]2[C@H]1[C@@H]1C=C[C@H]2C1'):
    m, P, o = product(smi); t = m.GetSubstructMatch(q); assert t; ce = [t[1], t[3]]; dbl = [t[8], t[9]]; br = t[11]
    a = min(np.linalg.norm(P[i] - P[j]) for i in ce for j in dbl); b = min(np.linalg.norm(P[i] - P[br]) for i in ce); name = 'endo' if a < b else 'exo'; assert name not in out
    o['m'] = {'co': ce, 'db': dbl, 'br': br}; out[name] = o; print(name, 'C=O carbon to C=C', round(a, 2), 'to the CH2 bridge', round(b, 2))
m, P, o = product('O=C1OC(=O)C2C1C1c3ccccc3C2c2ccccc21'); out['anth'] = o
js = '/* Made by source/path14.py. da: butadiene + ethylene (M06-2X/ma-def2-SVP), scis: the turn of butadiene (B3LYP/6-31G*), energies in kJ/mol. endo, exo: cyclopentadiene + maleic anhydride, anth: anthracene + maleic anhydride (MMFF94s). */\n(function (g) { const D = ' + json.dumps(out, separators=(',', ':')) + ';\n  if (typeof module !== "undefined") module.exports = D; else g.PATH14 = D;\n})(typeof window !== "undefined" ? window : globalThis);\n'
open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../assets/path14.js'), 'w').write(js); print(len(js))
for k in ('da', 'scis'): print(k, out[k]['e'], len(out[k]['f']), out[k]['E'])
