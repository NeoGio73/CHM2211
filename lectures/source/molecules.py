"""Lay out the structures used on the Chapter 12 slides (RDKit) and write ../assets/moldata.js.
Every SMILES is checked against the formula and nominal mass given here. Run: python3 molecules.py"""
import json, os
from rdkit import Chem
from rdkit.Chem import rdDepictor, rdMolDescriptors
rdDepictor.SetPreferCoordGen(True)
NOM = {'H': 1, 'C': 12, 'N': 14, 'O': 16, 'Cl': 35, 'Br': 79}
M = {  # key: SMILES, formula, nominal mass, name
 'pentane': ('CCCCC', 'C5H12', 72, 'pentane'), 'butanal': ('CCCC=O', 'C4H8O', 72, 'butanal'),
 'butanone': ('CC(=O)CC', 'C4H8O', 72, '2-butanone'), 'crotyl': ('C/C=C/CO', 'C4H8O', 72, '2-buten-1-ol'),
 'propane': ('CCC', 'C3H8', 44, 'propane'), 'hexane': ('CCCCCC', 'C6H14', 86, 'hexane'),
 'hexene': ('C=CCCCC', 'C6H12', 84, '1-hexene'), 'hexyne': ('C#CCCCC', 'C6H10', 82, '1-hexyne'),
 'neopentane': ('CC(C)(C)C', 'C5H12', 72, '2,2-dimethylpropane'), 'tbu': ('C[C+](C)C', 'C4H9+', 57, 'tert-butyl cation'),
 'methyl': ('[CH3]', 'CH3', 15, 'methyl radical'), 'propyl': ('[CH2]CC', 'C3H7', 43, 'propyl radical'),
 'mch': ('CC1CCCCC1', 'C7H14', 98, 'methylcyclohexane'), 'ecp': ('CCC1CCCC1', 'C7H14', 98, 'ethylcyclopentane'),
 'pentan2ol': ('CC(O)CCC', 'C5H12O', 88, '2-pentanol'), 'pentan3ol': ('CCC(O)CC', 'C5H12O', 88, '3-pentanol'),
 'pentan1ol': ('CCCCCO', 'C5H12O', 88, '1-pentanol'), 'hexan3ol': ('CCC(O)CCC', 'C6H14O', 102, '3-hexanol'),
 'alc': ('CC(C)C(O)CC', 'C6H14O', 102, '2-methyl-3-pentanol'),
 'oxo': ('CC=[OH+]', 'C2H5O+', 45, 'protonated acetaldehyde, charge on oxygen'), 'carb': ('C[CH+]O', 'C2H5O+', 45, 'the same cation, charge on carbon'),
 'tea': ('CCN(CC)CC', 'C6H15N', 101, 'triethylamine'), 'imin': ('C=[N+](CC)CC', 'C5H12N+', 86, 'iminium ion'),
 'bph': ('CCCC(=O)c1ccccc1', 'C10H12O', 148, 'butyrophenone'), 'acyl': ('[O+]#Cc1ccccc1', 'C7H5O+', 105, 'acyl cation'),
 'brhex': ('CCCCCCBr', 'C6H13Br', 164, '1-bromohexane'), 'propylamine': ('CCCN', 'C3H9N', 59, 'propylamine'),
 'ipa': ('CC(C)N', 'C3H9N', 59, 'isopropylamine'), 'ema': ('CCNC', 'C3H9N', 59, 'N-methylethanamine'), 'tma': ('CN(C)C', 'C3H9N', 59, 'trimethylamine'),
 'etoac': ('CCOC(C)=O', 'C4H8O2', 88, 'ethyl acetate'), 'brbut': ('CCCCBr', 'C4H9Br', 136, '1-bromobutane'),
 'mebenz': ('COC(=O)c1ccccc1', 'C8H8O2', 136, 'methyl benzoate'), 'paa': ('OC(=O)Cc1ccccc1', 'C8H8O2', 136, 'phenylacetic acid'),
 'anis': ('COc1ccc(C=O)cc1', 'C8H8O2', 136, '4-methoxybenzaldehyde'), 'acetone': ('CC(C)=O', 'C3H6O', 58, 'acetone'),
 'cy6': ('O=C1CCCCC1', 'C6H10O', 98, 'cyclohexanone'), 'cy5': ('O=C1CCCC1', 'C5H8O', 84, 'cyclopentanone'), 'cy4': ('O=C1CCC1', 'C4H6O', 70, 'cyclobutanone'),
 'acph': ('CC(=O)c1ccccc1', 'C8H8O', 120, 'acetophenone'), 'acal': ('CC=O', 'C2H4O', 44, 'acetaldehyde'), 'meoac': ('COC(C)=O', 'C3H6O2', 74, 'methyl acetate'),
 'acnh': ('CC(N)=O', 'C2H5NO', 59, 'acetamide'), 'acoh': ('CC(O)=O', 'C2H4O2', 60, 'acetic acid'), 'bzal': ('O=Cc1ccccc1', 'C7H6O', 106, 'benzaldehyde'),
}
out = {}
for k, (smi, f, nom, name) in M.items():
    m = Chem.MolFromSmiles(smi); assert m, smi
    assert rdMolDescriptors.CalcMolFormula(m) == f, (k, rdMolDescriptors.CalcMolFormula(m), f)
    mh = Chem.AddHs(m); assert sum(NOM[a.GetSymbol()] for a in mh.GetAtoms()) == nom, k
    Chem.Kekulize(m, clearAromaticFlags=True); rdDepictor.Compute2DCoords(m); rdDepictor.StraightenDepiction(m)
    p = m.GetConformer().GetPositions()
    if k in ('mebenz', 'anis', 'bzal'): p = p[:, [1, 0, 2]] * [-1, 1, 1]  # lay long molecules on their side
    b0 = [((p[b.GetBeginAtomIdx()] - p[b.GetEndAtomIdx()]) ** 2).sum() ** .5 for b in m.GetBonds()]; s = sum(b0) / len(b0) if b0 else 1
    rings = [list(r) for r in m.GetRingInfo().AtomRings()]
    out[k] = {'n': name, 'f': f, 'M': nom,
      'a': [[a.GetSymbol(), round(p[a.GetIdx()][0] / s, 3), round(-p[a.GetIdx()][1] / s, 3), a.GetTotalNumHs(), a.GetFormalCharge(), a.GetNumRadicalElectrons()] for a in m.GetAtoms()],
      'b': [[b.GetBeginAtomIdx(), b.GetEndAtomIdx(), int(b.GetBondTypeAsDouble())] for b in m.GetBonds()], 'r': rings}
js = '/* Made by source/molecules.py. a: element, x, y, hydrogens, charge, unpaired electrons. b: from, to, order. r: rings. */\n(function (g) { const D = ' + json.dumps(out, separators=(',', ':'), ensure_ascii=False) + ';\n  if (typeof module !== "undefined") module.exports = D; else g.MOLS = D;\n})(typeof window !== "undefined" ? window : globalThis);\n'
open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../assets/moldata.js'), 'w').write(js); print(len(out), 'structures', len(js))
