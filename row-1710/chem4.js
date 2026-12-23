// The chemistry of Tape 4.
// Unknown for this tape: 1-phenylethylamine, C8H11N, a primary amine with one stereocenter. There are two of it.
//
// Mass spectra (EI, 75 eV): the two enantiomers, measured separately. SDBS MS-NW-1486 for the S form (CAS 2627-86-3) and
//   MS-NW-1235 for the R form (CAS 3886-69-9), as listed by ChemicalBook. m/z 28 is left out of both: most of it is nitrogen from the air.
// 1H NMR (89.56 MHz, CDCl3): 7.48 to 7.04 (5 H; tallest line 7.29), 4.06, 1.56, 1.356 ppm. SDBS, for the S form, as listed by ChemicalBook. J = 6.6 Hz.
// Optical rotation: +38.0 to +41.0 degrees for the neat R form (Sigma-Aldrich, product 807031).
// IR: drawn from typical band positions for a primary amine on a benzylic carbon. NOT a recorded spectrum. In a real liquid film the two N-H bands
//   overlap a little, so the row between them would not stay quite this bright.

import { spectrum, pt } from './chem.js';

const ROWS = [ 3800, 3500, 3370, 3330, 3290, 3150, 3030, 2965, 2700, 2250, 1900, 1710, 1600, 1490, 1370, 760, 700 ];

// [ center cm^-1, width at half height cm^-1, absorbance ]
const BANDS = [
	[ 3370, 34, 0.62 ], [ 3289, 34, 0.56 ], [ 3084, 18, 0.20 ], [ 3061, 18, 0.32 ], [ 3028, 24, 0.55 ], [ 2963, 32, 0.80 ], [ 2925, 26, 0.45 ], [ 2868, 26, 0.35 ],
	[ 1603, 34, 0.62 ], [ 1493, 20, 0.66 ], [ 1451, 26, 0.72 ], [ 1370, 24, 0.50 ], [ 1280, 30, 0.18 ], [ 1175, 26, 0.15 ], [ 1085, 34, 0.26 ], [ 1025, 26, 0.30 ], [ 905, 60, 0.42 ], [ 850, 60, 0.40 ], [ 762, 26, 1.05 ], [ 699, 24, 1.55 ]
];
const transmittance = spectrum( BANDS );

const list = a => a.map( ( [ mz, rel ] ) => ( { mz, rel } ) );
const MASS = list( [ [ 15, 1.3 ], [ 18, 2.2 ], [ 27, 2.2 ], [ 39, 3.3 ], [ 41, 1.1 ], [ 42, 12.2 ], [ 43, 6.9 ], [ 44, 16.7 ], [ 50, 3.6 ], [ 51, 8.5 ], [ 52, 2.8 ], [ 53, 6.2 ], [ 63, 1.6 ], [ 65, 1.3 ], [ 77, 14.0 ], [ 78, 5.3 ], [ 79, 24.3 ], [ 80, 1.8 ], [ 91, 1.3 ], [ 103, 3.0 ], [ 104, 5.8 ], [ 105, 3.8 ], [ 106, 100 ], [ 107, 7.9 ], [ 120, 6.1 ], [ 121, 1.1 ] ] );
// the other hand
const MASS2 = list( [ [ 15, 1.6 ], [ 18, 2.5 ], [ 27, 2.1 ], [ 39, 3.1 ], [ 41, 1.0 ], [ 42, 12.2 ], [ 43, 6.5 ], [ 44, 15.7 ], [ 50, 2.9 ], [ 51, 7.4 ], [ 52, 2.6 ], [ 53, 5.5 ], [ 63, 1.3 ], [ 65, 1.2 ], [ 77, 12.3 ], [ 78, 4.5 ], [ 79, 22.6 ], [ 80, 1.8 ], [ 91, 1.0 ], [ 103, 2.4 ], [ 104, 4.6 ], [ 105, 3.4 ], [ 106, 100 ], [ 107, 8.1 ], [ 120, 6.2 ], [ 121, 1.3 ] ] );

// lines drawn in the steam on the mirror, from the other side. m: lines that overlap too much to count
const PROTONS = [
	{ id: 'ring', ppm: 7.29, H: 5, lines: [ 1, 2, 6, 3, 1.5 ], m: true, show: [ 0.16, 0.34, 0.92, 0.46, 0.24 ], says: '[a finger, drawing on the mirror: a crowd of lines]' },
	{ id: 'quartet', ppm: 4.06, H: 1, lines: [ 1, 3, 3, 1 ], show: [ 0.20, 0.50, 0.50, 0.20 ], says: '[four lines: short, long, long, short]' },
	{ id: 'amine', ppm: 1.56, H: 2, lines: [ 1 ], show: [ 0.40 ], says: '[one line]' },
	{ id: 'doublet', ppm: 1.36, H: 3, lines: [ 1, 1 ], show: [ 0.96, 0.96 ], says: '[two lines, equal]' }
];

const QUESTIONS = {
	nh: {
		reading: 'Infrared, 3800 to 3150 cm⁻¹',
		q: 'Two rows dimmed: 3370 and 3290. Each one is narrow, and the row between them is still lit. What absorbs there?',
		options: [
			{ t: 'O–H of an alcohol', no: 'An alcohol’s O–H is one wide band. It would have taken 3330 with it.' },
			{ t: 'N–H of a secondary amine, R₂NH', no: 'Right kind of bond, but a secondary amine has one H on its nitrogen, so it gives one band. You have two.' },
			{ t: 'N–H of a primary amine, RNH₂', ok: 'Two H on one nitrogen can stretch together or against each other. That makes two bands, near 3370 and 3290 cm⁻¹. One N–H would make one.' },
			{ t: '≡C–H of an alkyne', no: 'That is one sharp band near 3300 cm⁻¹, not two. Keep an eye on 2250 as you go: a C≡C would be close to there.' }
		],
		clue: 'Two N–H bands: a primary amine, –NH₂'
	},
	odd: {
		reading: 'Mass spectrum, highest m/z',
		q: 'The last number is 121. It barely lit, but it is the whole molecule. 121 is odd. What does an odd molecular mass tell you?',
		options: [
			{ t: 'It has one nitrogen', ok: 'The nitrogen rule. Nitrogen has an even mass (14 u) but makes three bonds, an odd number. So one N, or three, makes the whole mass odd. With no N, it is even.' },
			{ t: 'It has one bromine', no: 'Bromine shows as two peaks of about the same height, 2 u apart. There is only one here.' },
			{ t: 'It has an odd number of carbons', no: 'Each C is 12 u, which is even, so you can’t count carbons this way.' },
			{ t: 'It has no nitrogen', no: 'The other way round. Compounds of C, H and O with no nitrogen have even masses, like 102 u at the pier.' }
		],
		clue: 'M = 121 u, an odd mass: one nitrogen'
	},
	alpha: {
		reading: 'Mass spectrum, base peak',
		q: 'The number it stayed on longest was 106. The whole molecule is 121 u. What broke off?',
		hint: 'Subtract. Then ask which bond breaks most easily: in an amine, it is a bond on the carbon next to the nitrogen (α cleavage).',
		options: [
			{ t: 'NH₃, 17 u', no: '121 u − 17 u = 104 u. That number did come up, but only for a moment.' },
			{ t: 'One H, 1 u', no: '121 u − 1 u = 120 u. That was the short stop just before the last one.' },
			{ t: 'CH₃CH₂, 29 u', no: '121 u − 29 u = 92 u. The elevator went straight past it.' },
			{ t: 'A CH₃ on the carbon next to N', ok: '121 u − 106 u = 15 u, a CH₃. In an amine, a bond on the carbon next to N breaks easily, because the N can share its lone pair with the C⁺ left behind. So that carbon holds the N and a CH₃.' }
		],
		clue: 'Base peak 106: it lost CH₃ from the carbon next to N'
	},
	nmr: {
		reading: '¹H NMR, δ in ppm',
		q: 'Two lines at 1.36 ppm for 3 H, and four lines at 4.06 ppm for 1 H. What makes that pattern?',
		hint: 'Lines = n + 1, where n is the number of H on the next carbon. The area tells you how many H make the signal.',
		options: [
			{ t: 'CH₃–CH₂–', no: 'An ethyl CH₃ has two neighbors, so it would be three lines. And its partner would be 2 H, not 1 H.' },
			{ t: 'CH₃–CH–', ok: 'The CH₃ sees one H: 1 + 1 = 2 lines. The CH sees three H: 3 + 1 = 4 lines. The CH is far over, at 4.06 ppm, because it sits between the nitrogen and the ring. The 5 H near 7.3 ppm are a ring with one thing attached.' },
			{ t: '(CH₃)₂CH–', no: 'Then the two lines would be for 6 H, and the CH would be split into seven.' },
			{ t: 'CH₃ and CH, far apart', no: 'If they weren’t on neighboring carbons, neither would be split. Each would be one line.' }
		],
		clue: '¹H: CH₃–CH, five H on a ring, two H on N'
	},
	hand: {
		reading: 'Two samples, one set of spectra',
		q: 'One of it is in the hall, and one is in the mirror. The infrared, mass and NMR spectra are the same for both. What are the two?',
		hint: 'Look at the feet. One foot has three toes (CH₃) and one has two (NH₂). Which side is each one on?',
		options: [
			{ t: 'The same molecule, twice', no: 'Turn one round any way you like. Its three-toed foot never lines up with the other’s while the rest matches.' },
			{ t: 'Constitutional isomers', no: 'Those have their atoms joined in a different order, so their spectra would be different. These match.' },
			{ t: 'Diastereomers', no: 'Diastereomers aren’t mirror images, and their spectra are different. It also takes at least two stereocenters, or a double bond, to have them.' },
			{ t: 'Enantiomers', ok: 'Mirror images that can’t be lined up. The carbon in the middle holds four different things: NH₂, CH₃, H and the ring. IR, MS and ordinary NMR can’t tell enantiomers apart. Polarized light can.' }
		],
		clue: 'Two mirror images: it has a stereocenter'
	}
};

const ar = [ [ 0, 1, 'r' ], [ 1, 2 ], [ 2, 3, 'r' ], [ 3, 4 ], [ 4, 5, 'r' ], [ 5, 0 ] ], R = [ 0, 1, 2, 3, 4, 5 ], ring = [ [ 1, 0 ], [ 2, 1 ], [ 2, 3 ], [ 1, 4 ], [ 0, 3 ], [ 0, 1 ] ];
const NAMES = [
	{ name: '2-Phenylethylamine', ring: R, p: pt( ...ring, [ 3, 0 ], [ 4, 1 ], [ 5, 0 ] ), b: [ ...ar, [ 1, 6 ], [ 6, 7 ], [ 7, 8 ] ], l: { 8: 'NH₂' },
		no: 'Also a primary amine, and 121 u. But it has no CH₃ to lose, so 106 wouldn’t be its biggest number. It has no stereocenter either, so there couldn’t be two of it.' },
	{ name: 'N-Methylbenzylamine', ring: R, p: pt( ...ring, [ 3, 0 ], [ 4, 1 ], [ 5, 0 ] ), b: [ ...ar, [ 1, 6 ], [ 6, 7 ], [ 7, 8 ] ], l: { 7: 'NH' },
		no: 'Same formula, but its nitrogen has only one H, so only one row would have dimmed. Its CH₃ is on the N, not on a CH, so it wouldn’t be split into two lines.' },
	{ name: '1-Phenylethylamine', ring: R, p: pt( ...ring, [ 3, 0 ], [ 4, 1 ], [ 3, - 2 ] ), b: [ ...ar, [ 1, 6 ], [ 6, 7 ], [ 6, 8 ] ], l: { 8: 'NH₂' }, ok: true },
	{ name: '4-Ethylaniline', ring: R, p: pt( ...ring, [ 3, 0 ], [ 4, 1 ], [ - 1, 4 ] ), b: [ ...ar, [ 1, 6 ], [ 6, 7 ], [ 4, 8 ] ], l: { 8: 'H₂N' },
		no: 'This one loses a CH₃ and stops at 106, too. But its ring has something at both ends, which leaves 4 ring H, not 5. And it has no stereocenter.' }
];

// 3D shape (RDKit, MMFF94), S form, standing on CH3 and NH2, ring up. +x is its front, the side away from the H on the stereocenter.
// The ring has been turned about the C–C single bond so that it faces front; nothing else was moved.
const MOL = {
	scale: 1, wet: true, tall: true, ref: {},
	el: [ 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'H', 'H', 'H', 'H', 'H', 'H', 'H', 'H', 'H', 'H', 'H' ],
	xyz: [ [ 0.652, - 0.532, - 1.199 ], [ 0, 0, 0 ], [ 0.647, - 0.599, 1.25 ], [ 0.014, 1.517, - 0.016 ], [ 0.001, 2.224, 1.198 ], [ - 0.005, 3.62, 1.213 ], [ - 0.007, 4.331, 0.016 ], [ - 0.005, 3.647, - 1.197 ], [ 0.001, 2.25, - 1.214 ],
		[ 1.621, - 0.22, - 1.215 ], [ 0.215, - 0.108, - 2.016 ], [ - 1.042, - 0.343, - 0.013 ], [ 1.721, - 0.388, 1.308 ], [ 0.181, - 0.2, 2.158 ], [ 0.526, - 1.688, 1.264 ], [ - 0.003, 1.688, 2.145 ], [ - 0.01, 4.152, 2.161 ], [ - 0.012, 5.417, 0.028 ], [ - 0.011, 4.2, - 2.133 ], [ - 0.007, 1.74, - 2.174 ] ],
	bonds: [ [ 0, 1, 1 ], [ 1, 2, 1 ], [ 1, 3, 1 ], [ 3, 4, 2 ], [ 4, 5, 1 ], [ 5, 6, 2 ], [ 6, 7, 1 ], [ 7, 8, 2 ], [ 8, 3, 1 ], [ 0, 9, 1 ], [ 0, 10, 1 ], [ 1, 11, 1 ], [ 2, 12, 1 ], [ 2, 13, 1 ], [ 2, 14, 1 ], [ 4, 15, 1 ], [ 5, 16, 1 ], [ 6, 17, 1 ], [ 7, 18, 1 ], [ 8, 19, 1 ] ],
	ring: [ 3, 4, 5, 6, 7, 8 ], rotors: []
};

export const TAPE4 = {
	id: 4, ROWS, transmittance, ROW_T: ROWS.map( transmittance ), MASS, MASS2, PROTONS, QUESTIONS, NAMES, MOL,
	// the elevator's mirror: 8 ppm on the left, 0 on the right
	glass: { max: 8, w: 2.72, h: 1.36, y: 1.50, z: - 166.93, px: [ 2048, 1024 ] }, spread: 0.115,
	scan: { lo: 10, hi: 130, ticks: [ 20, 40, 60, 80, 100, 120 ], order: [ 44, 77, 79, 106, 120, 121 ], nudge: { 77: - 9, 79: 9, 120: - 14, 121: 9 }, lift: { 121: 13 }, ion: 121 },
	clock: { hour: 2, minute: 51, date: 'FEB.  8 1993' }, form: 'Registration card: name of guest', ends: - 150,
	fit: 0.30, sway: 0.18, haze: 1.35, mist: 0.35 // how big the figure is, and how much the path wanders
};
