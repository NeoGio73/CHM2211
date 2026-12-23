// The chemistry of Tape 2.
// Unknown for this tape: 4'-methylacetophenone, C9H10O.
//
// Mass spectrum (EI, 75 eV): SDBS MS-NW-0053, as listed by ChemicalBook for CAS 122-00-9.
// 1H NMR (399.65 MHz, CDCl3): 7.838, 7.228, 2.544, 2.381 ppm. SDBS, as listed by ChemicalBook. J = 8.2 Hz, from the line list there.
// 13C NMR (126 MHz, CDCl3): 198.0, 144.0, 134.83, 129.4, 128.6, 26.7, 21.8 ppm. US patent 10,538,509, Example 25.
// IR: drawn from typical band positions for an aryl methyl ketone. NOT a recorded spectrum.
// 13C heights are illustrative: ring CH tall, carbons with no H short, as they usually come out.

import { spectrum, pt } from './chem.js';

const ROWS = [ 3800, 3500, 3300, 3050, 2950, 2700, 2500, 2250, 1900, 1770, 1710, 1685, 1605, 1450, 1265, 1100, 815 ];

// [ center cm^-1, width at half height cm^-1, absorbance ]
const BANDS = [
	[ 3055, 60, 0.13 ], [ 3004, 40, 0.08 ], [ 2945, 70, 0.14 ],
	[ 1683, 23, 1.75 ], [ 1606, 18, 0.72 ], [ 1573, 16, 0.18 ], [ 1450, 60, 0.12 ], [ 1429, 24, 0.22 ], [ 1406, 18, 0.2 ], [ 1358, 22, 0.6 ],
	[ 1267, 26, 1.05 ], [ 1181, 20, 0.45 ], [ 1112, 26, 0.12 ], [ 1019, 22, 0.15 ], [ 955, 20, 0.35 ], [ 815, 20, 0.95 ], [ 600, 30, 0.6 ]
];
const transmittance = spectrum( BANDS );

const MASS = [ [ 39, 9.7 ], [ 43, 8.0 ], [ 50, 3.4 ], [ 51, 5.4 ], [ 62, 3.0 ], [ 63, 7.9 ], [ 65, 18.2 ], [ 77, 2.5 ], [ 89, 6.3 ], [ 90, 3.3 ], [ 91, 65.6 ], [ 92, 5.7 ], [ 119, 100 ], [ 120, 8.8 ], [ 134, 32.2 ], [ 135, 3.3 ] ].map( ( [ mz, rel ] ) => ( { mz, rel } ) );

const PROTONS = [
	{ id: 'ring', ppm: 7.84, H: 2, lines: [ 1, 1 ], says: '[two knocks]' },
	{ id: 'ring', ppm: 7.23, H: 2, lines: [ 1, 1 ], says: '[two knocks, just the same]' },
	{ id: 'methyl', ppm: 2.54, H: 3, lines: [ 1 ], says: '[one knock, much harder]' },
	{ id: 'methyl', ppm: 2.38, H: 3, lines: [ 1 ], says: '[one more]' }
];

const CARBONS = [ [ 198.0, 0.38 ], [ 144.0, 0.36 ], [ 134.8, 0.34 ], [ 129.4, 1 ], [ 128.6, 0.97 ], [ 26.7, 0.52 ], [ 21.8, 0.50 ] ].map( ( [ ppm, h ] ) => ( { ppm, h } ) );

const QUESTIONS = {
	co: {
		reading: 'Infrared, 1900 to 1650 cm⁻¹',
		q: 'Row 1710 is still burning. The next one, 1685 cm⁻¹, went all the way out. What absorbs there?',
		options: [
			{ t: 'C=O of an ester', no: 'An ester’s C=O is higher, 1735 cm⁻¹ or above. This band is lower than 1710 cm⁻¹, not higher.' },
			{ t: 'C=O next to a C=C or a ring', ok: 'A plain ketone absorbs near 1715 cm⁻¹. When its C=O is conjugated, it shares electrons with the C=C or the ring. That weakens the C=O bond a little, and the band drops 20 to 30 cm⁻¹.' },
			{ t: 'C=O of a carboxylic acid', no: 'An acid’s C=O is near 1710 cm⁻¹, and its O–H would have darkened every row from 3300 to 2500 cm⁻¹. Those rows stayed lit.' },
			{ t: 'C=C of an alkene', no: 'An alkene C=C is weaker and lower, 1640 to 1680 cm⁻¹. It would dim a lamp, not put it out.' }
		],
		clue: 'C=O at 1685 cm⁻¹: conjugated'
	},
	ring: {
		reading: 'Infrared, the whole road',
		q: 'Think back over the rows. 3050 dimmed a little, 1605 a lot, and 815 almost went out. What is it built around?',
		options: [
			{ t: 'A long alkane chain', no: 'Alkane C–H absorbs below 3000 cm⁻¹. That would explain row 2950, but an alkane has nothing near 1600 cm⁻¹.' },
			{ t: 'A C≡C triple bond', no: 'C≡C absorbs from 2100 to 2260 cm⁻¹. Row 2250 never dimmed.' },
			{ t: 'A benzene ring', ok: 'Ring C–H absorbs just above 3000 cm⁻¹, and the ring’s own bonds near 1600 cm⁻¹. A strong band near 815 cm⁻¹ hints at two groups across the ring from each other. The NMR can settle that.' },
			{ t: 'An O–H group', no: 'An alcohol’s O–H is broad and centered near 3350 cm⁻¹. Rows 3500 and 3300 both stayed lit.' }
		],
		clue: 'Benzene ring: 3050, 1605 and 815 cm⁻¹'
	},
	ms: {
		reading: 'Mass spectrum, m/z',
		q: 'The scale read 134. A piece fell off, and it read 119. Another piece, and it read 91. What did it drop, in order?',
		options: [
			{ t: 'CO, then CH₃', no: 'Right pieces, wrong order. CO is 28 u, so losing it first would read 134 − 28 = 106.' },
			{ t: 'C₂H₅, then CO', no: 'C₂H₅ is 29 u. The scale would have read 105, then 77.' },
			{ t: 'OH, then CO', no: 'OH is 17 u, so the first drop would have read 117. And the infrared showed no O–H.' },
			{ t: 'CH₃, then CO', ok: '134 u − 119 u = 15 u, a CH₃. Then 119 u − 91 u = 28 u, a CO. So the C=O had a CH₃ on it. The 91 u left behind is C₆H₄ (76 u) with one more CH₃ (15 u).' }
		],
		clue: 'Lost 15 u, then 28 u: CH₃ and CO'
	},
	nmr: {
		reading: '¹H NMR, δ in ppm',
		q: 'The two hard single knocks are CH₃ groups with no neighbors. The other two signals, 7.84 and 7.23 ppm, are the ring. They are 2 lines each and 2 H each. Where are the two groups on the ring?',
		hint: 'Each knock is one line. Lines = n + 1, where n is the number of H on the next carbon. Hydrogens on a benzene ring show up at about 6.5 to 8 ppm. The area tells you how many H make the signal.',
		options: [
			{ t: 'Across from each other', ok: 'Only two kinds of ring H, 2 H of each kind. Each one has a single neighbor of the other kind, so 1 + 1 = 2 lines.' },
			{ t: 'Side by side', no: 'Then all four ring H would be different. You would hear four sets of knocks from the ring, 1 H each.' },
			{ t: 'One carbon apart', no: 'Then all four ring H would be different, and the one between the two groups would have no neighbor: a single knock.' },
			{ t: 'There is only one group', no: 'One group leaves 5 H on the ring. You counted 2 H + 2 H = 4 H.' }
		],
		clue: '¹H: ring H in two pairs, and two CH₃'
	},
	c13: {
		reading: '¹³C NMR, δ in ppm',
		q: 'A C₆H₄ ring, a C=O and two CH₃ groups make nine carbons. Seven phones rang. Where are the other two?',
		hint: 'Each different kind of carbon gives one signal. Carbons that match by symmetry give the same signal, so they ring the same phone.',
		options: [
			{ t: 'They have no H, so they are silent', no: 'Carbons with no H do show, though they are usually shorter. Three of your seven have none: 198.0, 144.0 and 134.8 ppm.' },
			{ t: 'They match two others by symmetry', ok: 'Fold the ring along the line through its two groups. Two CH carbons land on the other two, so those four carbons give only two signals. 9 − 2 = 7.' },
			{ t: 'They fell off on the scale', no: 'That was the mass spectrometer. NMR doesn’t break the molecule, so all nine carbons are still there.' },
			{ t: 'They are ¹²C', no: 'Any one carbon is almost always ¹²C, but the 1% of ¹³C is spread over all nine positions. Every kind of carbon shows up.' }
		],
		clue: '¹³C: 7 signals for 9 carbons'
	}
};

// skeletal drawings. The ring is atoms 0 to 5, pointing left and right.
const ring = [ [ 1, 0 ], [ 2, 1 ], [ 2, 3 ], [ 1, 4 ], [ 0, 3 ], [ 0, 1 ] ], rb = [ [ 0, 1, 'r' ], [ 1, 2 ], [ 2, 3, 'r' ], [ 3, 4 ], [ 4, 5, 'r' ], [ 5, 0 ] ], R = [ 0, 1, 2, 3, 4, 5 ];
const NAMES = [
	{ name: 'Propiophenone', ring: R, p: pt( ...ring, [ 3, 0 ], [ 3, - 2 ], [ 4, 1 ], [ 5, 0 ] ), b: [ ...rb, [ 1, 6 ], [ 6, 7, 2 ], [ 6, 8 ], [ 8, 9 ] ], l: { 7: 'O' },
		no: 'Same formula, and the same C=O row. But it would drop C₂H₅ (29 u) and read 105 on the scale, and an ethyl group knocks four lines and three.' },
	{ name: '3′-Methylacetophenone', ring: R, p: pt( ...ring, [ 3, 0 ], [ 3, - 2 ], [ 4, 1 ], [ 1, 6 ] ), b: [ ...rb, [ 1, 6 ], [ 6, 7, 2 ], [ 6, 8 ], [ 3, 9 ] ], l: { 7: 'O' },
		no: 'So close. It would drop the same pieces. But with its groups one carbon apart it has no symmetry: nine different carbons, nine phones.' },
	{ name: '3-Phenylpropanal', ring: R, p: pt( ...ring, [ 3, 0 ], [ 4, 1 ], [ 5, 0 ], [ 5, - 2 ] ), b: [ ...rb, [ 1, 6 ], [ 6, 7 ], [ 7, 8 ], [ 8, 9, 2 ] ], l: { 9: 'O' },
		no: 'Same formula, C₉H₁₀O. But its C=O isn’t next to the ring, so it absorbs near 1725 cm⁻¹, not 1685. And the H on that C=O would knock near 9.8 ppm.' },
	{ name: '4′-Methylacetophenone', ring: R, p: pt( ...ring, [ 3, 0 ], [ 3, - 2 ], [ 4, 1 ], [ - 1, 4 ] ), b: [ ...rb, [ 1, 6 ], [ 6, 7, 2 ], [ 6, 8 ], [ 4, 9 ] ], l: { 7: 'O' }, ok: true }
];

// 3D shape (MMFF94 geometry, in angstroms). The flat face points along x, and the acetyl group is at the bottom, so it stands on it.
const MOL = {
	scale: 0.84, flat: true, ref: { 1: 3 }, ring: [ 3, 4, 5, 6, 8, 9 ],
	el: [ 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'H', 'H', 'H', 'H', 'H', 'H', 'H', 'H', 'H', 'H' ],
	xyz: [ [ 0.021, - 2.949, - 1.261 ], [ 0.007, - 2.186, 0.037 ], [ - 0.001, - 2.773, 1.118 ], [ 0.004, - 0.693, - 0.001 ], [ 0, 0.007, 1.212 ], [ - 0.004, 1.404, 1.225 ], [ 0.007, 2.122, 0.024 ], [ - 0.03, 3.622, 0.037 ], [ - 0.004, 1.423, - 1.188 ], [ 0, 0.024, - 1.203 ],
		[ 0.921, - 2.708, - 1.833 ], [ - 0.881, - 2.73, - 1.839 ], [ 0.034, - 4.023, - 1.047 ], [ - 0.003, - 0.534, 2.157 ], [ - 0.014, 1.925, 2.18 ], [ 0.479, 4.033, - 0.84 ], [ - 1.068, 3.97, 0.04 ], [ 0.478, 4.018, 0.923 ], [ - 0.014, 1.965, - 2.131 ], [ - 0.004, - 0.478, - 2.166 ] ],
	bonds: [ [ 0, 1, 1 ], [ 1, 2, 2 ], [ 1, 3, 1 ], [ 3, 4, 1 ], [ 4, 5, 2 ], [ 5, 6, 1 ], [ 6, 7, 1 ], [ 6, 8, 2 ], [ 8, 9, 1 ], [ 9, 3, 2 ], [ 0, 10, 1 ], [ 0, 11, 1 ], [ 0, 12, 1 ], [ 4, 13, 1 ], [ 5, 14, 1 ], [ 7, 15, 1 ], [ 7, 16, 1 ], [ 7, 17, 1 ], [ 8, 18, 1 ], [ 9, 19, 1 ] ],
	// only the two CH3 groups turn. The C=O and the ring share electrons, and that holds the rest flat.
	rotors: [ { a: 1, b: 0, moves: [ 10, 11, 12 ] }, { a: 6, b: 7, moves: [ 15, 16, 17 ] } ],
	// what it drops on the scale: CH3 (15 u), then CO (28 u)
	pieces: [ [ 0, 10, 11, 12 ], [ 1, 2 ] ]
};

export const TAPE2 = {
	id: 2, ROWS, transmittance, ROW_T: ROWS.map( transmittance ), MASS, PROTONS, CARBONS, QUESTIONS, NAMES, MOL,
	glass: { max: 9, w: 16, h: 2.8, y: 2.66 }, // the side of the trailer: 9 ppm on the left, 0 on the right
	scan: { lo: 28, hi: 146, ticks: [ 40, 60, 80, 100, 120, 140 ], order: [ 134, 119, 91 ], ion: 134 },
	ends: - 140
};
