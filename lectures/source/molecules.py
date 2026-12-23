"""Lay out the structures used on the Chapter 12 and 13 slides (RDKit) and write ../assets/moldata.js.
Every SMILES is checked against the formula and nominal mass given here. Run: python3 molecules.py"""
import json, os
import numpy as np
from rdkit import Chem
from rdkit.Chem import rdDepictor, rdMolDescriptors
rdDepictor.SetPreferCoordGen(True)
NOM = {'Si': 28, 'H': 1, 'C': 12, 'N': 14, 'O': 16, 'Cl': 35, 'Br': 79}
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
 # Chapter 13
 'mep': ('CCC(=O)OC', 'C4H8O2', 88, 'methyl propanoate'), 'prf': ('CCCOC=O', 'C4H8O2', 88, 'propyl methanoate'), 'ipf': ('CC(C)OC=O', 'C4H8O2', 88, 'isopropyl methanoate'),
 'etbr': ('CCBr', 'C2H5Br', 108, 'bromoethane'), 'iprbr': ('CC(C)Br', 'C3H7Br', 122, '2-bromopropane'), 'propbr': ('CCCBr', 'C3H7Br', 122, '1-bromopropane'),
 'tbme': ('COC(C)(C)C', 'C5H12O', 88, 'tert-butyl methyl ether'), 'ether': ('CCOCC', 'C4H10O', 74, 'diethyl ether'), 'dme': ('COCCOC', 'C4H10O2', 90, '1,2-dimethoxyethane'),
 'pxyl': ('Cc1ccc(C)cc1', 'C8H10', 106, '1,4-dimethylbenzene'), 'mxyl': ('Cc1cccc(C)c1', 'C8H10', 106, '1,3-dimethylbenzene'), 'oxyl': ('Cc1ccccc1C', 'C8H10', 106, '1,2-dimethylbenzene'), 'etbz': ('CCc1ccccc1', 'C8H10', 106, 'ethylbenzene'),
 'tol': ('Cc1ccccc1', 'C7H8', 92, 'toluene'), 'cyhx': ('C1CCCCC1', 'C6H12', 84, 'cyclohexane'), 'mpiv': ('COC(=O)C(C)(C)C', 'C6H12O2', 116, 'methyl 2,2-dimethylpropanoate'),
 'cinn': ('O=C/C=C/c1ccccc1', 'C9H8O', 132, 'trans-cinnamaldehyde'), 'cyme': ('OCC1CCCCC1', 'C7H14O', 114, 'cyclohexylmethanol'), 'mcol': ('CC1(O)CCCCC1', 'C7H14O', 114, '1-methylcyclohexanol'),
 'mche': ('CC1=CCCCC1', 'C7H12', 96, '1-methylcyclohexene'), 'mecy': ('C=C1CCCCC1', 'C7H12', 96, 'methylenecyclohexane'), 'pba': ('CC(=O)c1ccc(Br)cc1', 'C8H7BrO', 198, '4-bromoacetophenone'),
 'ibuoh': ('CC(C)CO', 'C4H10O', 74, '2-methyl-1-propanol'), 'buoh1': ('CCCCO', 'C4H10O', 74, '1-butanol'), 'buoh2': ('CC(O)CC', 'C4H10O', 74, '2-butanol'),
 'banana': ('CC(C)CCOC(C)=O', 'C7H14O2', 130, '3-methylbutyl acetate'), 'hepol': ('CC(O)CCC=C(C)C', 'C8H16O', 128, '6-methyl-5-hepten-2-ol'),
 'etolu': ('CCOC(=O)c1ccc(C)cc1', 'C10H12O2', 164, 'ethyl 4-methylbenzoate'), 'pmp': ('CCC(=O)c1ccc(OC)cc1', 'C10H12O2', 164, '4-methoxypropiophenone'), 'prbz': ('CCCOC(=O)c1ccccc1', 'C10H12O2', 164, 'propyl benzoate'), 'epa': ('CCOC(=O)Cc1ccccc1', 'C10H12O2', 164, 'ethyl phenylacetate'),
 'tamol': ('CCC(C)(C)O', 'C5H12O', 88, '2-methyl-2-butanol'), 'acryl': ('C=CC(=O)OCC', 'C5H8O2', 100, 'ethyl acrylate'), 'butane': ('CCCC', 'C4H10', 58, 'butane'), 'brph': ('BrC/C=C/c1ccccc1', 'C9H9Br', 196, '3-bromo-1-phenylpropene'), 'mebr': ('CBr', 'CH3Br', 94, 'bromomethane'),
 'tms': ('C[Si](C)(C)C', 'C4H12Si', 88, 'tetramethylsilane'), 'prcl': ('CCCCl', 'C3H7Cl', 78, '1-chloropropane'),
}
out = {}
for k, (smi, f, nom, name) in M.items():
    m = Chem.MolFromSmiles(smi); assert m, smi; sym = list(Chem.CanonicalRankAtoms(m, breakTies=False))
    assert rdMolDescriptors.CalcMolFormula(m) == f, (k, rdMolDescriptors.CalcMolFormula(m), f)
    mh = Chem.AddHs(m); assert sum(NOM[a.GetSymbol()] for a in mh.GetAtoms()) == nom, k
    Chem.Kekulize(m, clearAromaticFlags=True); rdDepictor.Compute2DCoords(m); rdDepictor.StraightenDepiction(m)
    p = m.GetConformer().GetPositions()
    if k in ('mebenz', 'anis', 'bzal'): p = p[:, [1, 0, 2]] * [-1, 1, 1]  # lay long molecules on their side
    if k in ('etolu', 'pmp', 'pba', 'prbz', 'epa', 'pxyl', 'tol', 'cinn', 'brph') and np.ptp(p[:, 1]) > np.ptp(p[:, 0]): p = p[:, [1, 0, 2]] * [-1, 1, 1]
    b0 = [((p[b.GetBeginAtomIdx()] - p[b.GetEndAtomIdx()]) ** 2).sum() ** .5 for b in m.GetBonds()]; s = sum(b0) / len(b0) if b0 else 1
    rings = [list(r) for r in m.GetRingInfo().AtomRings()]
    out[k] = {'n': name, 'f': f, 'M': nom,
      'a': [[a.GetSymbol(), round(p[a.GetIdx()][0] / s, 3), round(-p[a.GetIdx()][1] / s, 3), a.GetTotalNumHs(), a.GetFormalCharge(), a.GetNumRadicalElectrons()] for a in m.GetAtoms()],
      'b': [[b.GetBeginAtomIdx(), b.GetEndAtomIdx(), int(b.GetBondTypeAsDouble())] for b in m.GetBonds()], 'r': rings, 'k': sym}
js = '/* Made by source/molecules.py. a: element, x, y, hydrogens, charge, unpaired electrons. b: from, to, order. r: rings. k: atoms with the same number are equivalent by symmetry. */\n(function (g) { const D = ' + json.dumps(out, separators=(',', ':'), ensure_ascii=False) + ';\n  if (typeof module !== "undefined") module.exports = D; else g.MOLS = D;\n})(typeof window !== "undefined" ? window : globalThis);\n'
open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../assets/moldata.js'), 'w').write(js); print(len(out), 'structures', len(js))
