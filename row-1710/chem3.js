// The chemistry of Tape 3.
// Unknown for this tape: 3-methyl-3-pentanol, C6H14O, a tertiary alcohol whose molecular ion does not appear.
//
// Mass spectrum (EI, 75 eV): SDBS MS-NW-1022, as listed by ChemicalBook for CAS 77-74-7. There is no m/z 102 in the list.
// 1H NMR (89.56 MHz, CDCl3): 1.53, 1.49, 1.131, 0.90 ppm. SDBS, as listed by ChemicalBook. The O-H falls on top of the CH2 quartet there;
//   where an O-H shows depends on concentration, so it has been moved to 1.80 ppm here to be seen by itself.
// 13C NMR: ROUNDED, TYPICAL VALUES (73, 34, 26, 8 ppm). Not taken from a published list; check before relying on them.
// IR: drawn from typical band positions for a neat tertiary alcohol. NOT a recorded spectrum.

import { spectrum, pt } from './chem.js';

const ROWS = [ 3800, 3600, 3450, 3350, 3200, 2970, 2700, 2500, 2250, 1900, 1710, 1650, 1460, 1375, 1165, 1000, 900 ];

// [ center cm^-1, width at half height cm^-1, absorbance ]
const BANDS = [
	[ 3365, 270, 0.92 ], [ 2969, 34, 1.15 ], [ 2938, 34, 0.7 ], [ 2882, 30, 0.6 ],
	[ 1462, 34, 0.62 ], [ 1376, 24, 0.5 ], [ 1300, 40, 0.18 ], [ 1165, 46, 0.95 ], [ 1060, 26, 0.2 ], [ 1002, 26, 0.36 ], [ 903, 30, 0.62 ], [ 780, 24, 0.2 ]
];
const transmittance = spectrum( BANDS );

const MASS = [ [ 15, 1.7 ], [ 18, 6.3 ], [ 27, 10.1 ], [ 28, 2.2 ], [ 29, 10.9 ], [ 31, 6.1 ], [ 39, 6.2 ], [ 41, 20.3 ], [ 42, 2.7 ], [ 43, 17.2 ], [ 45, 23.9 ], [ 53, 2.6 ], [ 55, 44.5 ], [ 56, 5.3 ], [ 57, 2.8 ], [ 69, 16.9 ], [ 73, 100 ], [ 74, 4.4 ], [ 84, 6.7 ], [ 85, 2.4 ], [ 87, 11.9 ] ].map( ( [ mz, rel ] ) => ( { mz, rel } ) );

// wet prints on the deck. show: how long each print is drawn
const PROTONS = [
	{ id: 'oh', ppm: 1.80, H: 1, lines: [ 1 ], show: [ 0.50 ], says: '[one wet footstep]' },
	{ id: 'quartet', ppm: 1.49, H: 4, lines: [ 1, 3, 3, 1 ], show: [ 0.36, 0.72, 0.72, 0.36 ], says: '[four footsteps: soft, loud, loud, soft]' },
	{ id: 'singlet', ppm: 1.13, H: 3, lines: [ 1 ], show: [ 0.95 ], says: '[one heavy footstep]' },
	{ id: 'triplet', ppm: 0.90, H: 6, lines: [ 1, 2, 1 ], show: [ 0.62, 1, 0.62 ], says: '[three footsteps: loud, louder, loud]' }
];

// dept: 1 points up (CH, CH3), -1 points down (CH2), 0 is missing (no H)
const CARBONS = [ [ 73, 0.45, 0 ], [ 34, 0.92, - 1 ], [ 26, 0.62, 1 ], [ 8, 0.90, 1 ] ].map( ( [ ppm, h, dept ] ) => ( { ppm, h, dept } ) );

const QUESTIONS = {
	oh: {
		reading: 'Infrared, 3800 to 2500 cm⁻¹',
		q: 'Rows 3450, 3350 and 3200 dimmed together, wide and slow. Rows 2700 and 2500 are still lit. What absorbs there?',
		options: [
			{ t: 'O–H of a carboxylic acid', no: 'An acid’s O–H keeps going, all the way down to 2500 cm⁻¹. Those rows never dimmed.' },
			{ t: 'O–H of an alcohol', ok: 'Hydrogen bonding spreads an alcohol’s O–H over roughly 3200 to 3550 cm⁻¹. It ends well before 2500 cm⁻¹, so this isn’t an acid.' },
			{ t: '≡C–H of an alkyne', no: 'An alkyne’s C–H is near 3300 cm⁻¹, but it is sharp. One row would have gone, not three.' },
			{ t: 'N–H of an amine', no: 'N–H is in the same place, but it is weaker and narrower: one or two thin bands, not one wide one.' }
		],
		clue: 'Alcohol O–H: broad, near 3350 cm⁻¹'
	},
	ms: {
		reading: 'Mass spectrum, m/z',
		q: 'The highest marks are 73, 84 and 87. There is nothing above them. An alcohol often loses a C₂H₅ (29 u), water (18 u) or a CH₃ (15 u). How heavy is the whole thing?',
		options: [
			{ t: '73 u', no: 'That is the biggest mark, so it is the piece that forms most often. Something heavier had to break to make it.' },
			{ t: '87 u', no: 'That is the highest mark, but a molecule with no nitrogen has an even mass. 87 is only a piece.' },
			{ t: '102 u', ok: '73 u + 29 u, 84 u + 18 u and 87 u + 15 u all give 102 u. Nothing marks 102 because an alcohol breaks so easily: at a bond next to the C–O (α cleavage), or by losing water.' },
			{ t: '160 u', no: 'You added two pieces together. Each mark is a different way the same molecule broke, so add back only what that piece lost.' }
		],
		clue: 'M is missing: 102 u, from 73, 84 and 87'
	},
	nmr: {
		reading: '¹H NMR, δ in ppm',
		q: 'Four prints for 4 H at 1.49 ppm, and three prints for 6 H at 0.90 ppm. What makes that pattern?',
		hint: 'Each print is one line. Lines = n + 1, where n is the number of H on the next carbon. The area tells you how many H make the signal.',
		options: [
			{ t: 'One CH₃CH₂– group', no: 'Right pattern, but one ethyl group is only 2 H and 3 H. You have twice that.' },
			{ t: 'Two matching CH₃CH₂– groups', ok: 'CH₂ next to a CH₃: 3 + 1 = 4 lines. CH₃ next to a CH₂: 2 + 1 = 3 lines. One ethyl group is 2 H and 3 H. You have 4 H and 6 H, so there are two, and they match.' },
			{ t: 'CH₃CH₂CH₂–', no: 'A propyl group has three kinds of H, so it would leave three signals, not two.' },
			{ t: '(CH₃)₂CH–', no: 'An isopropyl group gives two lines for its 6 H, and seven lines for its 1 H.' }
		],
		clue: '¹H: two matching CH₃CH₂– groups'
	},
	d2o: {
		reading: '¹H NMR, after D₂O',
		q: 'You poured D₂O, and one print washed away: 1.80 ppm, 1 H. The 3 H at 1.13 ppm stayed. What was the one that left?',
		options: [
			{ t: 'An H on the carbon next to O', no: 'An H on carbon doesn’t trade with D₂O. It would still be there.' },
			{ t: 'One of the CH₃ groups', no: 'A CH₃ is 3 H, and they are on carbon, so they don’t trade.' },
			{ t: 'Nothing. D₂O only covers it', no: 'The H really has left the molecule. It is in the water now, as HOD.' },
			{ t: 'The O–H', ok: 'An O–H keeps trading its H for a D from the water. O–D doesn’t show in a ¹H spectrum, so the signal goes. The 3 H that stayed is a CH₃ with no neighbors.' }
		],
		clue: 'D₂O took the O–H. CH₃ (3 H) has no neighbors'
	},
	dept: {
		reading: '¹³C NMR and DEPT-135',
		q: 'Four signals. In the DEPT-135, 34 ppm was pulled under, 26 and 8 ppm stayed up, and 73 ppm went dark. What is the carbon at 73 ppm?',
		hint: 'In a DEPT-135 spectrum, CH and CH₃ carbons point up, CH₂ carbons point down, and a carbon with no H doesn’t show at all.',
		options: [
			{ t: 'A CH with the O–H on it', no: 'A CH points up, so it would still be lit. That would be a secondary alcohol.' },
			{ t: 'A CH₂', no: 'A CH₂ points down. That is the one that was pulled under, at 34 ppm.' },
			{ t: 'A carbon with no H, bonded to O', ok: 'Near 73 ppm, so it is bonded to O. No H, so its other three bonds go to carbon. That makes a tertiary alcohol: the two CH₃CH₂– groups, the CH₃ and the O–H all share this carbon.' },
			{ t: 'A CH₃', no: 'A CH₃ points up, so it would still be lit. It also wouldn’t be as far over as 73 ppm.' }
		],
		clue: 'DEPT: the C at 73 ppm has no H'
	}
};

const NAMES = [
	{ name: '2-Methyl-2-pentanol', p: pt( [ 0, 1 ], [ 1, 0 ], [ 2, 1 ], [ 3, 0 ], [ 4, 1 ], [ 0.42, - 1.75 ], [ 1.6, - 1.75 ] ), b: [ [ 0, 1 ], [ 1, 2 ], [ 2, 3 ], [ 3, 4 ], [ 1, 5 ], [ 1, 6 ] ], l: { 6: 'OH' },
		no: 'Also a tertiary alcohol, and close. But it would lose C₃H₇ (43 u) and leave its biggest mark at 59, and it has only one CH₃CH₂– end, inside a propyl group.' },
	{ name: '3-Methyl-3-pentanol', p: pt( [ 0, 1 ], [ 1, 0 ], [ 2, 1 ], [ 3, 0 ], [ 4, 1 ], [ 1.4, 2.75 ], [ 2.6, 2.75 ] ), b: [ [ 0, 1 ], [ 1, 2 ], [ 2, 3 ], [ 3, 4 ], [ 2, 5 ], [ 2, 6 ] ], l: { 6: 'OH' }, ok: true },
	{ name: '3-Hexanol', p: pt( [ 0, 1 ], [ 1, 0 ], [ 2, 1 ], [ 3, 0 ], [ 4, 1 ], [ 5, 0 ], [ 2, 3 ] ), b: [ [ 0, 1 ], [ 1, 2 ], [ 2, 3 ], [ 3, 4 ], [ 4, 5 ], [ 2, 6 ] ], l: { 6: 'OH' },
		no: 'Same formula. But the carbon with its O–H also has an H, so it would have stayed lit in the DEPT-135. And it has six different carbons, not four.' },
	{ name: 'Dipropyl ether', p: pt( [ 0, 1 ], [ 1, 0 ], [ 2, 1 ], [ 3, 0 ], [ 4, 1 ], [ 5, 0 ], [ 6, 1 ] ), b: [ [ 0, 1 ], [ 1, 2 ], [ 2, 3 ], [ 3, 4 ], [ 4, 5 ], [ 5, 6 ] ], l: { 3: 'O' },
		no: 'Same formula, C₆H₁₄O, but an ether has no O–H. Rows 3450 to 3200 would have stayed lit, and D₂O would have washed nothing away.' }
];

// 3D shape (MMFF94, lowest of 40 conformers, in angstroms), standing on its two ethyl groups
const MOL = {
	scale: 1.0, wet: true, ref: {},
	el: [ 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'H', 'H', 'H', 'H', 'H', 'H', 'H', 'H', 'H', 'H', 'H', 'H', 'H', 'H' ],
	xyz: [ [ 0, - 1.798, - 1.85 ], [ 0.823, - 0.825, - 1.012 ], [ 0, 0, 0 ], [ 0.922, 0.98, 0.737 ], [ - 0.956, 0.787, - 0.726 ], [ - 0.812, - 0.853, 0.996 ], [ 0, - 1.815, 1.85 ], [ 0.641, - 2.284, - 2.593 ], [ - 0.442, - 2.585, - 1.233 ], [ - 0.803, - 1.284, - 2.386 ],
		[ 1.319, - 0.139, - 1.711 ], [ 1.618, - 1.379, - 0.499 ], [ 1.392, 1.677, 0.033 ], [ 0.353, 1.596, 1.442 ], [ 1.717, 0.465, 1.285 ], [ - 0.471, 1.338, - 1.363 ], [ - 1.584, - 1.417, 0.457 ], [ - 1.376, - 0.184, 1.661 ], [ 0.524, - 2.554, 1.237 ], [ - 0.665, - 2.362, 2.527 ], [ 0.735, - 1.288, 2.465 ] ],
	bonds: [ [ 0, 1, 1 ], [ 1, 2, 1 ], [ 2, 3, 1 ], [ 2, 4, 1 ], [ 2, 5, 1 ], [ 5, 6, 1 ], [ 0, 7, 1 ], [ 0, 8, 1 ], [ 0, 9, 1 ], [ 1, 10, 1 ], [ 1, 11, 1 ], [ 3, 12, 1 ], [ 3, 13, 1 ], [ 3, 14, 1 ], [ 4, 15, 1 ], [ 5, 16, 1 ], [ 5, 17, 1 ], [ 6, 18, 1 ], [ 6, 19, 1 ], [ 6, 20, 1 ] ],
	rotors: [ { a: 1, b: 0, moves: [ 7, 8, 9 ] }, { a: 2, b: 3, moves: [ 12, 13, 14 ] }, { a: 2, b: 4, moves: [ 15 ] } ]
};

export const TAPE3 = {
	id: 3, ROWS, transmittance, ROW_T: ROWS.map( transmittance ), MASS, PROTONS, CARBONS, QUESTIONS, NAMES, MOL,
	// where the prints fall: flat on the deck, 2 ppm on the left, 0 on the right
	glass: { max: 2, w: 9.6, h: 4.4, flat: true, z: - 186.2, px: [ 2048, 940 ] },
	scan: { lo: 12, hi: 110, ticks: [ 20, 40, 60, 80, 100 ], order: [ 45, 55, 73, 84, 87 ], nudge: { 84: - 9, 87: 9 }, missing: 102 },
	c13: { max: 80, step: 20, digits: 0 },
	clock: { hour: 5, minute: 5, date: 'FEB.  7 1993' }, form: 'Catch report: name of compound', ends: - 146
};
