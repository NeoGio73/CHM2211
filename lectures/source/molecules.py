"""Lay out the structures used on the Chapter 12, 13 and 14 slides (RDKit) and write ../assets/moldata.js.
Every SMILES is checked against the formula and nominal mass given here. Run: python3 molecules.py"""
import json, os
import numpy as np
from rdkit import Chem
from rdkit.Chem import AllChem, rdDepictor, rdMolDescriptors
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
 # Chapter 14
 'ethe': ('C=C', 'C2H4', 28, 'ethylene'), 'prope': ('C=CC', 'C3H6', 42, 'propene'), 'b1ene': ('C=CCC', 'C4H8', 56, '1-butene'), 'buta': ('C=CC=C', 'C4H6', 54, '1,3-butadiene'), 'butac': ('C=CC=C', 'C4H6', 54, '1,3-butadiene, turned s-cis'),
 'pd14': ('C=CCC=C', 'C5H8', 68, '1,4-pentadiene'), 'ipre': ('CC(=C)C=C', 'C5H8', 68, '2-methyl-1,3-butadiene'), 'chpre': ('ClC(=C)C=C', 'C4H5Cl', 88, '2-chloro-1,3-butadiene'), 'allene': ('C=C=C', 'C3H4', 40, '1,2-propadiene'), 'hd15': ('C=CCCC=C', 'C6H10', 82, '1,5-hexadiene'),
 'chd13': ('C1=CCCC=C1', 'C6H8', 80, '1,3-cyclohexadiene'), 'chd14': ('C1=CCC=CC1', 'C6H8', 80, '1,4-cyclohexadiene'), 'cpd': ('C1=CC=CC1', 'C5H6', 66, '1,3-cyclopentadiene'), 'cyhxe': ('C1=CCCCC1', 'C6H10', 82, 'cyclohexene'),
 'br3b': ('C=CC(C)Br', 'C4H7Br', 134, '3-bromo-1-butene'), 'br1b': ('C/C=C/CBr', 'C4H7Br', 134, '1-bromo-2-butene'), 'brch': ('BrC1C=CCCC1', 'C6H9Br', 160, '3-bromocyclohexene'), 'br3m': ('CC(C)(Br)C=C', 'C5H9Br', 148, '3-bromo-3-methyl-1-butene'), 'br1m': ('CC(C)=CCBr', 'C5H9Br', 148, '1-bromo-3-methyl-2-butene'),
 'cat2': ('C[CH+]C=C', 'C4H7+', 55, 'secondary allylic cation, charge on carbon 3'), 'cat4': ('CC=C[CH2+]', 'C4H7+', 55, 'the same cation, charge on carbon 1'), 'cat1': ('[CH2+]CC=C', 'C4H7+', 55, 'primary cation, not allylic'),
 'cti3': ('C[C+](C)C=C', 'C5H9+', 69, 'tertiary allylic cation'), 'cti1': ('CC(C)=C[CH2+]', 'C5H9+', 69, 'the same cation, charge at the other end'), 'cti2': ('CC(=C)[CH+]C', 'C5H9+', 69, 'secondary allylic cation'),
 'butdiol': ('CC(C)(O)CCO', 'C5H12O2', 104, '3-methyl-1,3-butanediol'), 'butdb12': ('C=CC(Br)CBr', 'C4H6Br2', 212, '3,4-dibromo-1-butene'), 'butdb14': ('BrC/C=C/CBr', 'C4H6Br2', 212, '1,4-dibromo-2-butene'),
 'mvk': ('C=CC(C)=O', 'C4H6O', 70, '3-buten-2-one'), 'acrol': ('C=CC=O', 'C3H4O', 56, 'propenal'), 'acn': ('C=CC#N', 'C3H3N', 53, 'propenenitrile'), 'mal': ('O=C1C=CC(=O)O1', 'C4H2O3', 98, 'maleic anhydride'), 'bq': ('O=C1C=CC(=O)C=C1', 'C6H4O2', 108, 'benzoquinone'), 'mpro': ('C#CC(=O)OC', 'C4H4O2', 84, 'methyl propynoate'), 'macr': ('C=CC(=O)OC', 'C4H6O2', 86, 'methyl propenoate'),
 'mve': ('C=COC', 'C3H6O', 58, 'methyl vinyl ether'), 'ibut': ('C=C(C)C', 'C4H8', 56, '2-methylpropene'), 'dmad': ('COC(=O)C#CC(=O)OC', 'C6H6O4', 142, 'dimethyl butynedioate'),
 'acch': ('CC(=O)C1CCC=CC1', 'C8H12O', 124, '3-cyclohexenyl methyl ketone'), 'cnch': ('N#CC1CCC=CC1', 'C7H9N', 107, '3-cyclohexenecarbonitrile'), 'cn2': ('N#CC1CCCC=C1', 'C7H9N', 107, '2-cyclohexenecarbonitrile'), 'cncy': ('N#CC1CCCCC1', 'C7H11N', 109, 'cyclohexanecarbonitrile'),
 'buma': ('O=C1OC(=O)[C@]2([H])CC=CC[C@]12[H]', 'C8H8O3', 152, 'the cis-fused anhydride'), 'bumat': ('O=C1OC(=O)[C@]2([H])CC=CC[C@@]12[H]', 'C8H8O3', 152, 'the trans-fused anhydride'), 'dmadp': ('COC(=O)C1=C(C(=O)OC)CC=CC1', 'C10H12O4', 196, 'dimethyl 1,4-cyclohexadiene-1,2-dicarboxylate'), 'dmadx': ('COC(=O)C1CC=CCC1C(=O)OC', 'C10H14O4', 198, 'dimethyl 4-cyclohexene-1,2-dicarboxylate'), 'dmadb': ('COC(=O)c1ccccc1C(=O)OC', 'C10H10O4', 194, 'dimethyl phthalate'),
 'dmb': ('CC(=C)C(C)=C', 'C6H10', 82, '2,3-dimethyl-1,3-butadiene'), 'dmbc': ('CC(=C)C(C)=C', 'C6H10', 82, '2,3-dimethyl-1,3-butadiene, turned s-cis'), 'dmbp': ('CC1=C(C)CC(C=O)CC1', 'C9H14O', 138, '3,4-dimethyl-3-cyclohexenecarbaldehyde'),
 'mcis': (r'C/C=C\C(=O)OC', 'C5H8O2', 100, 'methyl cis-2-butenoate'), 'mtrans': ('C/C=C/C(=O)OC', 'C5H8O2', 100, 'methyl trans-2-butenoate'), 'pcis': ('C[C@H]1CC=CC[C@H]1C(=O)OC', 'C9H14O2', 154, 'cis product'), 'ptrans': ('C[C@@H]1CC=CC[C@H]1C(=O)OC', 'C9H14O2', 154, 'trans product'),
 'eehd': ('C/C=C/C=C/C', 'C6H10', 82, '(2E,4E)-2,4-hexadiene'), 'zzhd': (r'C/C=C\C=C/C', 'C6H10', 82, '(2Z,4Z)-2,4-hexadiene'), 'eehdc': ('C/C=C/C=C/C', 'C6H10', 82, '(2E,4E)-2,4-hexadiene, turned s-cis'), 'zzhdc': (r'C/C=C\C=C/C', 'C6H10', 82, '(2Z,4Z)-2,4-hexadiene, turned s-cis'),
 'nbma': ('COC(=O)C1CC2C=CC1C2', 'C9H12O2', 152, 'methyl 5-norbornene-2-carboxylate'), 'anth': ('c1ccc2cc3ccccc3cc2c1', 'C14H10', 178, 'anthracene'), 'anth1': ('O=C1OC(=O)C2C1C1C=CC2c2cc3ccccc3cc12', 'C18H12O3', 276, 'addition to an outer ring'), 'anth9': ('O=C1OC(=O)C2C1C1c3ccccc3C2c2ccccc21', 'C18H12O3', 276, 'the anthracene–maleic anhydride adduct'),
 'htri': ('C=C/C=C/C=C', 'C6H8', 80, '1,3,5-hexatriene'), 'octe': ('C=C/C=C/C=C/C=C', 'C8H10', 106, '1,3,5,7-octatetraene'), 'benz': ('c1ccccc1', 'C6H6', 78, 'benzene'), 'styr': ('C=Cc1ccccc1', 'C8H8', 104, 'styrene'), 'aspir': ('CC(=O)Oc1ccccc1C(=O)O', 'C9H8O4', 180, 'aspirin'), 'limo': ('CC1=CCC(CC1)C(C)=C', 'C10H16', 136, 'limonene'), 'cyhxn': ('O=C1CCCC=C1', 'C6H8O', 96, '2-cyclohexenone'),
 'bcar': ('CC1=C(C(C)(C)CCC1)/C=C/C(C)=C/C=C/C(C)=C/C=C/C=C(C)/C=C/C=C(C)/C=C/C1=C(C)CCCC1(C)C', 'C40H56', 536, 'β-carotene'), 'lyco': ('CC(C)=CCC/C(C)=C/C=C/C(C)=C/C=C/C(C)=C/C=C/C=C(C)/C=C/C=C(C)/C=C/C=C(C)/CCC=C(C)C', 'C40H56', 536, 'lycopene'), 'chol': ('C[C@H](CCCC(C)C)[C@H]1CC[C@@H]2[C@@]1(CC[C@H]3[C@H]2CC=C4[C@@]3(CC[C@@H](C4)O)C)C', 'C27H46O', 386, 'cholesterol'),
 'vita': (r'CC1=C(C(CCC1)(C)C)/C=C/C(=C/C=C/C(=C/CO)/C)/C', 'C20H30O', 286, 'vitamin A'), 'ret11': (r'CC1=C(C(CCC1)(C)C)/C=C/C(=C/C=C\C(=C\C=O)\C)/C', 'C20H28O', 284, '11-cis-retinal'), 'rett': (r'CC1=C(C(CCC1)(C)C)/C=C/C(=C/C=C/C(=C/C=O)/C)/C', 'C20H28O', 284, 'all-trans-retinal'),
 'lova': ('CC[C@H](C)C(=O)O[C@H]1C[C@@H](C)C=C2C=C[C@H](C)[C@H](CC[C@@H]3C[C@@H](O)CC(=O)O3)[C@@H]12', 'C24H36O5', 404, 'lovastatin'), 'sorb': ('C/C=C/C=C/C(=O)O', 'C6H8O2', 112, 'sorbic acid'),
 'cti4': ('CC=C(C)[CH2+]', 'C5H9+', 69, 'the same cation, charge at the other end'), 'br3n': ('CC(=C)C(C)Br', 'C5H9Br', 148, '3-bromo-2-methyl-1-butene'), 'br1n': ('CC=C(C)CBr', 'C5H9Br', 148, '1-bromo-2-methyl-2-butene'),
 'bumac': ('O=C1OC(=O)C2C=CCCC12', 'C8H8O3', 152, 'an anhydride with the C=C in the wrong place'), 'nbw': ('COC(=O)C1=CC2CCC1C2', 'C9H12O2', 152, 'a norbornene with the C=C next to the ester'), 'nbs': ('COC(=O)C1CC2CCC1C2', 'C9H14O2', 154, 'methyl norbornane-2-carboxylate'), 'anthx': ('O=C1CC(C(=O)O1)c1c2ccccc2cc2ccccc12', 'C18H12O3', 276, 'a substituted anthracene'),
 'rubz': (r'CC/C(C)=C\CC/C(C)=C\CC/C(C)=C\C', 'C16H28', 220, 'a piece of natural rubber'), 'rube': (r'CC/C(C)=C/CC/C(C)=C/CC/C(C)=C/C', 'C16H28', 220, 'a piece of gutta-percha'),
 'pyne': ('C#CCCC', 'C5H8', 68, '1-pentyne'), 'cype': ('C1=CCCC1', 'C5H8', 68, 'cyclopentene'), 'mcpd': ('CC1C=CC=C1', 'C6H8', 80, '5-methyl-1,3-cyclopentadiene'), 'bue2': ('C/C=C/C=O', 'C4H6O', 70, '2-butenal'), 'bue3': ('C=CCC=O', 'C4H6O', 70, '3-butenal'),
 'hd24': ('CC=CC=CC', 'C6H10', 82, '2,4-hexadiene'), 'oct24': ('C=C(C)CC=C', 'C6H10', 82, '2-methyl-1,4-pentadiene'), 'pdol': ('C=CC=CC', 'C5H8', 68, '1,3-pentadiene'), 'nitroe': ('C=C[N+](=O)[O-]', 'C2H3NO2', 73, 'nitroethylene'), 'cyxa': ('C1CCCCC1', 'C6H12', 84, 'cyclohexane'),
 'dmca': ('C[C+](C)C(C)=C', 'C6H11+', 83, 'tertiary allylic cation'), 'dmcb': ('CC(C)=C(C)[CH2+]', 'C6H11+', 83, 'the same cation, charge at the other end'), 'dmp12': ('CC(C)(Br)C(C)=C', 'C6H11Br', 162, '3-bromo-2,3-dimethyl-1-butene'), 'dmp14': ('CC(C)=C(C)CBr', 'C6H11Br', 162, '1-bromo-2,3-dimethyl-2-butene'), 'etpro': ('C=CC(=O)OCC', 'C5H8O2', 100, 'ethyl propenoate'), 'lockt': ('C=C1CCCC=C1', 'C7H10', 94, '3-methylenecyclohexene'),
}
PAR = Chem.SmilesParserParams(); PAR.removeHs = False  # hydrogens written as [H] are drawn
SCIS = ('butac', 'dmbc', 'eehdc', 'zzhdc')  # dienes drawn in the s-cis shape
T4 = Chem.MolFromSmiles('C=CC=C'); T4.AddConformer(Chem.Conformer(4)); [T4.GetConformer().SetAtomPosition(i, q) for i, q in enumerate([(1.299, 1.5, 0), (0, .75, 0), (0, -.75, 0), (1.299, -1.5, 0)])]
def bond(b, st):  # from, to, order, and 1 for a wedge or 2 for a dash that starts at the chirality center
    i, j, d = b.GetBeginAtomIdx(), b.GetEndAtomIdx(), {Chem.BondDir.BEGINWEDGE: 1, Chem.BondDir.BEGINDASH: 2}.get(b.GetBondDir(), 0)
    if d and i not in st: i, j = j, i
    return [i, j, int(b.GetBondTypeAsDouble())] + ([d] if d else [])
out = {}
for k, (smi, f, nom, name) in M.items():
    m = Chem.MolFromSmiles(smi, PAR); assert m, smi; sym = list(Chem.CanonicalRankAtoms(m, breakTies=False))
    assert rdMolDescriptors.CalcMolFormula(m) == f, (k, rdMolDescriptors.CalcMolFormula(m), f)
    mh = Chem.AddHs(m); assert sum(NOM[a.GetSymbol()] for a in mh.GetAtoms()) == nom, k
    st = {a.GetIdx() for a in m.GetAtoms() if a.GetChiralTag() != Chem.ChiralType.CHI_UNSPECIFIED}
    Chem.Kekulize(m, clearAromaticFlags=True)
    if k in SCIS: rdDepictor.GenerateDepictionMatching2DStructure(m, T4)
    else: rdDepictor.Compute2DCoords(m); rdDepictor.StraightenDepiction(m)
    if k == 'anth9':  # a bridged compound reads better as a view of its 3D shape
        q = Chem.AddHs(Chem.MolFromSmiles(smi)); AllChem.EmbedMolecule(q, randomSeed=7); AllChem.MMFFOptimizeMolecule(q, 'MMFF94s', maxIters=5000); X = q.GetConformer().GetPositions(); X -= X.mean(axis=0)
        V = np.linalg.svd(X)[2]; X = X @ V.T; X *= [1, 1, np.sign(np.linalg.det(V))]; a = np.radians(-30)
        for i in range(m.GetNumAtoms()): m.GetConformer().SetAtomPosition(i, (float(X[i][0]), float(X[i][1] * np.cos(a) - X[i][2] * np.sin(a)), 0.0))
    if st: Chem.WedgeMolBonds(m, m.GetConformer())
    p = m.GetConformer().GetPositions()
    if k in ('mebenz', 'anis', 'bzal'): p = p[:, [1, 0, 2]] * [-1, 1, 1]  # lay long molecules on their side
    if k in ('etolu', 'pmp', 'pba', 'prbz', 'epa', 'pxyl', 'tol', 'cinn', 'brph', 'cti4', 'br3n', 'br1n', 'dmad', 'mvk') and np.ptp(p[:, 1]) > np.ptp(p[:, 0]): p = p[:, [1, 0, 2]] * [-1, 1, 1]
    b0 = [((p[b.GetBeginAtomIdx()] - p[b.GetEndAtomIdx()]) ** 2).sum() ** .5 for b in m.GetBonds()]; s = sum(b0) / len(b0) if b0 else 1
    rings = [list(r) for r in m.GetRingInfo().AtomRings()]
    out[k] = {'n': name, 'f': f, 'M': nom,
      'a': [[a.GetSymbol(), round(p[a.GetIdx()][0] / s, 3), round(-p[a.GetIdx()][1] / s, 3), a.GetTotalNumHs(), a.GetFormalCharge(), a.GetNumRadicalElectrons()] for a in m.GetAtoms()],
      'b': [bond(b, st) for b in m.GetBonds()], 'r': rings, 'k': sym}
js = '/* Made by source/molecules.py. a: element, x, y, hydrogens, charge, unpaired electrons. b: from, to, order, 1 wedge or 2 dash. r: rings. k: atoms with the same number are equivalent by symmetry. */\n(function (g) { const D = ' + json.dumps(out, separators=(',', ':'), ensure_ascii=False) + ';\n  if (typeof module !== "undefined") module.exports = D; else g.MOLS = D;\n})(typeof window !== "undefined" ? window : globalThis);\n'
open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../assets/moldata.js'), 'w').write(js); print(len(out), 'structures', len(js))
