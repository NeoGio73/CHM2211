// The chemistry of Tape 5.
// Two unknowns, both C9H10O2 (150 u), made of the same five pieces: a phenyl ring, CH2, C=O, O and CH3.
//
// Sample A, benzyl acetate. Mass spectrum (EI, 70 eV), main peaks: MassBank record MSBNK-Fac_Eng_Univ_Tokyo-JP006899 (Hitachi M-80B, CC BY-NC-SA).
//   1H NMR (500 MHz, CDCl3): 7.38 to 7.32 (5 H), 5.11 (s, 2 H), 2.11 (s, 3 H). Park et al., Molecules 2016, 21, 1126, compound 10.
// Sample B, methyl phenylacetate. Mass spectrum (EI, 75 eV): SDBS MS-NW-0013, as listed by ChemicalBook for CAS 101-41-7.
//   1H NMR (89.56 MHz, CDCl3): 7.36 to 7.17 (5 H), 3.653 (3 H), 3.600 (2 H). SDBS, as listed by ChemicalBook.
// IR: drawn from typical band positions for a benzyl ester of a simple acid. NOT a recorded spectrum.

import { spectrum, pt } from './chem.js';

const ROWS = [ 3800, 3500, 3200, 3030, 2955, 2700, 2500, 2250, 1900, 1740, 1650, 1497, 1380, 1230, 1030, 750, 698 ];

// [ center cm^-1, width at half height cm^-1, absorbance ]
const BANDS = [
	[ 3066, 20, 0.22 ], [ 3034, 26, 0.50 ], [ 2955, 32, 0.52 ], [ 2895, 26, 0.15 ], [ 1742, 26, 1.75 ], [ 1608, 16, 0.08 ], [ 1497, 18, 0.48 ], [ 1455, 24, 0.52 ],
	[ 1380, 26, 0.72 ], [ 1363, 22, 0.50 ], [ 1229, 48, 1.80 ], [ 1081, 22, 0.25 ], [ 1027, 34, 1.15 ], [ 966, 26, 0.35 ], [ 836, 26, 0.18 ], [ 750, 24, 0.95 ], [ 698, 22, 1.15 ], [ 607, 26, 0.45 ]
];
const transmittance = spectrum( BANDS );

const list = a => a.map( ( [ mz, rel ] ) => ( { mz, rel } ) );
const A = {
	mass: list( [ [ 39, 12.5 ], [ 43, 56.4 ], [ 51, 18.2 ], [ 65, 17.1 ], [ 77, 22.4 ], [ 79, 25.1 ], [ 89, 12.9 ], [ 90, 42.2 ], [ 91, 71.0 ], [ 107, 17.9 ], [ 108, 100 ], [ 109, 7.6 ], [ 150, 32.7 ] ] ), order: [ 43, 91, 108, 150 ],
	protons: [ { ppm: 7.35, H: 5 }, { ppm: 5.11, H: 2 }, { ppm: 2.11, H: 3 } ]
};
const B = {
	mass: list( [ [ 39, 5.8 ], [ 51, 2.9 ], [ 59, 6.5 ], [ 63, 3.7 ], [ 65, 12.2 ], [ 89, 3.7 ], [ 90, 2.7 ], [ 91, 100 ], [ 92, 8.0 ], [ 119, 2.7 ], [ 150, 33.1 ], [ 151, 3.3 ] ] ), order: [ 59, 91, 150 ],
	protons: [ { ppm: 7.27, H: 5 }, { ppm: 3.65, H: 3 }, { ppm: 3.60, H: 2 } ]
};

const QUESTIONS = {
	dbe: {
		reading: 'The tag on the empty hood',
		q: 'The tag says C₉H₁₀O₂. How many degrees of unsaturation is that?',
		hint: 'Each ring or π bond takes away two H. For C, H and O only: (2 × C + 2 − H) ÷ 2. The oxygens don’t count.',
		options: [
			{ t: '4', no: '(2 × 9 + 2 − 10) ÷ 2. Work it again: 20 − 10 is 10, and half of that isn’t 4.' },
			{ t: '5', ok: '(20 − 10) ÷ 2 = 5. A benzene ring uses 4: one ring and three C=C. That would leave 1 more, which could be a C=O or another ring.' },
			{ t: '6', no: 'You may have counted the oxygens. They make two bonds, so they don’t change how many H a molecule can hold.' },
			{ t: '10', no: '10 is how many H are missing. Each ring or π bond takes away two, so divide by 2.' }
		],
		clue: 'C₉H₁₀O₂: 5 degrees of unsaturation'
	},
	ester: {
		reading: 'Infrared, the whole room',
		q: '1740 went all the way out. So did 1230, and 1030 nearly did. 3500 and 3200 never dimmed. What is it?',
		options: [
			{ t: 'A ketone', no: 'A plain ketone’s C=O is a little lower, near 1715 cm⁻¹, and it has no strong C–O band. Something put 1230 out.' },
			{ t: 'A carboxylic acid', no: 'An acid would have dimmed everything from 3300 down to 2500 cm⁻¹. You have seen that, in the lot. Those rows are lit.' },
			{ t: 'An ester', ok: 'C=O near 1740 cm⁻¹, and two strong C–O bands between 1300 and 1000 cm⁻¹: the C–O next to the C=O, and the one on the other side. No O–H anywhere.' },
			{ t: 'An alcohol', no: 'An alcohol has a C–O band, but it also has a wide O–H near 3350 cm⁻¹, and no C=O.' }
		],
		clue: 'Ester: C=O at 1740, C–O at 1230 and 1030 cm⁻¹'
	},
	frag: {
		reading: 'Mass spectrum, on the board',
		q: 'The whole thing is 150 u. The chalk drew tall lines at 43 and 108. A piece that comes off whole tells you what was joined to what. What is 43 u?',
		hint: 'Weigh the pieces: CH₃ is 15 u, CH₂ is 14 u, C=O is 28 u, O is 16 u, and a ring with one open bond (C₆H₅) is 77 u.',
		options: [
			{ t: 'CH₃ and C=O, still joined', ok: '15 u + 28 u = 43 u, CH₃C≡O⁺. So the CH₃ is on the C=O. The other line, 108 u, is the rest: ring + CH₂ + O is 77 + 14 + 16 = 107 u, plus one H that jumped across as it broke.' },
			{ t: 'CH₃ and O, still joined', no: '15 u + 16 u = 31 u. The board has nothing at 31.' },
			{ t: 'CH₃ and CH₂, still joined', no: '15 u + 14 u = 29 u. The board has nothing at 29.' },
			{ t: 'CH₂ and C=O, still joined', no: '14 u + 28 u = 42 u. Close, but one short.' }
		],
		clue: '43 u: CH₃–C=O. 108 u: ring–CH₂–O, plus an H'
	},
	shift: {
		reading: '¹H NMR, the second one',
		q: 'Same formula, same rows, same three flames. But the 2 H moved from 5.11 to 3.60 ppm, and the 3 H moved from 2.11 to 3.65 ppm. What changed?',
		hint: 'H on a carbon next to O: about 3.3 to 4.5 ppm. H on a carbon next to C=O: about 2 to 2.6 ppm. A benzene ring next door adds about 1 to 1.5 ppm more.',
		options: [
			{ t: 'The ring lost an H', no: 'The ring still shows 5 H in the same place. Nothing happened to it.' },
			{ t: 'It isn’t an ester any more', no: 'The room looks the same as before: 1740 and the two C–O rows are still out.' },
			{ t: 'The CH₂ and the CH₃ have neighbors now', no: 'Then they would split into more lines. Each one is still a single flame.' },
			{ t: 'The O moved to the other side of the C=O', ok: 'The carbon next to an O shows up farther over. Before, that was the CH₂. Now the CH₃ is the one next to O, near 3.7 ppm, and the CH₂ sits between the ring and the C=O.' }
		],
		clue: 'The CH₃ is on the O this time'
	}
};

// ---------- the pieces, and what each order of them makes ----------

const PIECES = [ { id: 'R', t: 'C₆H₅', name: 'ring', ends: 1 }, { id: 'C', t: 'CH₂', name: 'CH₂', ends: 2 }, { id: 'K', t: 'C=O', name: 'C double bond O', ends: 2 }, { id: 'O', t: 'O', name: 'O', ends: 2 }, { id: 'M', t: 'CH₃', name: 'CH₃', ends: 1 } ];
// the skeletal drawing of any order, ring on the left
function skeletal( mid ) {

	const p = [ [ 1, 0 ], [ 2, 1 ], [ 2, 3 ], [ 1, 4 ], [ 0, 3 ], [ 0, 1 ] ], b = [ [ 0, 1, 'r' ], [ 1, 2 ], [ 2, 3, 'r' ], [ 3, 4 ], [ 4, 5, 'r' ], [ 5, 0 ] ], l = {}; let last = 1;
	[ ...mid, 'M' ].forEach( ( c, i ) => { const y = i % 2; p.push( [ 3 + i, y ] ); const me = p.length - 1; b.push( [ last, me ] ); if ( c === 'O' ) l[ me ] = 'O'; last = me; if ( c === 'K' ) { p.push( [ 3 + i, y ? 3 : - 2 ] ); b.push( [ me, p.length - 1, 2 ] ); l[ p.length - 1 ] = 'O'; } } );
	return { ring: [ 0, 1, 2, 3, 4, 5 ], p: pt( ...p ), b, l };

}
const split = 'In this one the CH₂ is next to the CH₃, so they would split each other: four lines and three. You saw one flame for each.';
const ORDERS = {
	COK: { name: 'Benzyl acetate', B: 'You have already named this one. Its 2 H were at 5.11 ppm, because the CH₂ was on the O. This time they are at 3.60 ppm.' },
	CKO: { name: 'Methyl phenylacetate', A: 'Very close. It is an ester, and it would show 91 u. But its CH₃ is on the O, so 43 u (CH₃ + C=O) couldn’t come off whole, and its 3 H would be near 3.7 ppm, not 2.11.' },
	KOC: { name: 'Ethyl benzoate', A: split + ' And with the C=O on the ring, the CH₂ could never come off with it.', B: split + ' And 91 u is the ring with a CH₂ on it. Here the C=O is in between.' },
	OKC: { name: 'Phenyl propanoate', A: split + ' And 108 u needs the CH₂ next to the O.', B: split + ' And 91 u is the ring with a CH₂ on it. Here the O is in between.' },
	KCO: { name: '2-Methoxyacetophenone', A: 'This isn’t an ester. The C=O and the O aren’t next to each other, so it is a ketone and an ether. And 43 u needs the CH₃ on the C=O.', B: 'This isn’t an ester: the C=O and the O aren’t next to each other. And 91 u is the ring with a CH₂ on it. Here the C=O is in between.' },
	OCK: { name: 'Phenoxyacetone', A: 'It would give 43 u. But this isn’t an ester: the C=O and the O aren’t next to each other. And 91 u is the ring with a CH₂ on it, and here the O is in between.', B: 'This isn’t an ester: the C=O and the O aren’t next to each other. And 91 u is the ring with a CH₂ on it. Here the O is in between.' }
};
for ( const k in ORDERS ) Object.assign( ORDERS[ k ], skeletal( k ) );
const BUILDS = {
	A: { want: 'COK', reading: 'Put it together', q: 'It is made of these five pieces, end to end. What order are they in? Tap a piece to add it. Tap it again to take it out.', clues: [ 'Ester: the O is next to the C=O', '43 u: CH₃ and C=O are joined', '108 u: ring, CH₂ and O are joined', '2 H at 5.11 ppm. 3 H at 2.11 ppm', 'One flame each: CH₂ and CH₃ aren’t neighbors' ],
		ok: 'Benzyl acetate. Name the group on the single-bonded O first: benzyl, the ring and its CH₂. Then the half with the C=O: acetate.' },
	B: { want: 'CKO', reading: 'Put it back together', q: 'The same five pieces, in a different order.', clues: [ 'Ester: the O is next to the C=O', '91 u: ring and CH₂ are joined', '59 u: C=O, O and CH₃ are joined', '2 H at 3.60 ppm. 3 H at 3.65 ppm', 'One flame each: CH₂ and CH₃ aren’t neighbors' ],
		ok: 'Methyl phenylacetate. The methyl is on the O, so it comes first. The other half is phenylacetate: an acetate with a phenyl ring on its CH₂.' }
};

// 3D shapes (RDKit, MMFF94), chain stretched out by turning single bonds. x points out of the plane, y up toward the ring.
// Atoms 0-5 ring C, 6-10 ring H, 11 CH2 carbon, 12-13 its H, 14 C=O carbon, 15 its O, 16 the other O, 17 CH3 carbon, 18-20 its H
const FORMS = [
	{ key: 'COK', joints: [ [ 0, 11 ], [ 11, 16 ], [ 16, 14 ], [ 14, 17 ] ], xyz: [ [ 0.006, -1.217, -0.707 ], [ -0.004, 0.005, -1.394 ], [ -0.001, 1.212, -0.692 ], [ 0.003, 1.209, 0.702 ], [ -0.001, -0.0, 1.395 ], [ -0.004, -1.208, 0.695 ], [ -0.016, 0.023, -2.481 ], [ -0.005, 2.154, -1.233 ], [ 0.004, 2.148, 1.247 ], [ -0.005, -0.003, 2.482 ], [ -0.016, -2.144, 1.25 ], [ -0.016, -2.52, -1.463 ], [ -0.921, -2.578, -2.082 ], [ 0.86, -2.586, -2.12 ], [ -0.018, -4.82, -1.069 ], [ -0.045, -5.056, -2.269 ], [ -0.001, -3.583, -0.508 ], [ -0.0, -5.869, -0.0 ], [ -0.014, -6.86, -0.464 ], [ 0.912, -5.776, 0.595 ], [ -0.885, -5.768, 0.633 ] ] },
	{ key: 'CKO', joints: [ [ 0, 11 ], [ 11, 14 ], [ 14, 16 ], [ 16, 17 ] ], xyz: [ [ -0.005, -1.285, 0.573 ], [ 0.002, -1.127, -0.82 ], [ 0.001, 0.148, -1.387 ], [ -0.002, 1.276, -0.569 ], [ 0.001, 1.131, 0.817 ], [ 0.002, -0.143, 1.387 ], [ 0.014, -1.996, -1.474 ], [ 0.008, 0.261, -2.468 ], [ 0.002, 2.269, -1.012 ], [ 0.008, 2.011, 1.454 ], [ 0.014, -0.237, 2.47 ], [ 0.006, -2.664, 1.188 ], [ -0.87, -2.774, 1.839 ], [ 0.898, -2.77, 1.818 ], [ -0.003, -3.795, 0.182 ], [ -0.018, -3.688, -1.036 ], [ 0.007, -4.987, 0.853 ], [ -0.0, -6.132, -0.0 ], [ 0.009, -7.052, 0.593 ], [ 0.907, -6.106, -0.611 ], [ -0.867, -6.108, -0.667 ] ] },
	{ key: 'KOC', joints: [ [ 0, 14 ], [ 14, 16 ], [ 16, 11 ], [ 11, 17 ] ], xyz: [ [ 0.0, -1.253, 0.634 ], [ -0.0, -1.169, -0.766 ], [ 0.0, 0.08, -1.393 ], [ -0.0, 1.247, -0.63 ], [ -0.0, 1.171, 0.762 ], [ 0.0, -0.075, 1.393 ], [ -0.0, -2.065, -1.38 ], [ 0.0, 0.141, -2.479 ], [ -0.0, 2.217, -1.121 ], [ -0.0, 2.08, 1.358 ], [ 0.0, -0.124, 2.481 ], [ 0.0, -4.882, 1.096 ], [ -0.896, -4.996, 1.717 ], [ 0.896, -4.996, 1.717 ], [ 0.0, -2.555, 1.356 ], [ 0.0, -2.652, 2.573 ], [ 0.0, -3.589, 0.479 ], [ 0.0, -5.929, -0.0 ], [ 0.0, -6.938, 0.423 ], [ 0.88, -5.815, -0.642 ], [ -0.88, -5.815, -0.642 ] ] },
	{ key: 'OKC', joints: [ [ 0, 16 ], [ 16, 14 ], [ 14, 11 ], [ 11, 17 ] ], xyz: [ [ -0.026, -1.261, 0.569 ], [ -0.01, -1.136, -0.819 ], [ 0.003, 0.136, -1.39 ], [ 0.013, 1.268, -0.572 ], [ 0.016, 1.132, 0.818 ], [ 0.004, -0.138, 1.395 ], [ -0.009, -2.019, -1.451 ], [ 0.006, 0.246, -2.471 ], [ 0.02, 2.259, -1.019 ], [ 0.026, 2.015, 1.45 ], [ 0.01, -0.243, 2.475 ], [ 0.035, -4.897, 0.931 ], [ -0.822, -4.941, 1.611 ], [ 0.96, -4.92, 1.517 ], [ -0.02, -3.589, 0.175 ], [ -0.083, -3.477, -1.042 ], [ 0.017, -2.552, 1.106 ], [ 0.0, -6.096, -0.0 ], [ 0.041, -7.026, 0.575 ], [ -0.918, -6.103, -0.598 ], [ 0.849, -6.082, -0.691 ] ] },
	{ key: 'KCO', joints: [ [ 0, 14 ], [ 14, 11 ], [ 11, 16 ], [ 16, 17 ] ], xyz: [ [ 0.003, -1.304, -0.527 ], [ 0.001, -0.19, -1.38 ], [ -0.003, 1.104, -0.856 ], [ -0.004, 1.296, 0.524 ], [ -0.0, 0.196, 1.38 ], [ 0.003, -1.102, 0.859 ], [ 0.002, -0.326, -2.46 ], [ -0.004, 1.96, -1.526 ], [ -0.005, 2.303, 0.933 ], [ 0.004, 0.347, 2.457 ], [ 0.014, -1.934, 1.557 ], [ 0.001, -3.897, -0.236 ], [ 0.893, -3.849, 0.399 ], [ -0.856, -3.836, 0.446 ], [ -0.0, -2.666, -1.141 ], [ -0.016, -2.783, -2.367 ], [ -0.002, -5.147, -0.907 ], [ 0.0, -6.244, 0.0 ], [ -0.002, -7.195, -0.54 ], [ 0.913, -6.189, 0.599 ], [ -0.861, -6.188, 0.673 ] ] },
	{ key: 'OCK', joints: [ [ 0, 16 ], [ 16, 11 ], [ 11, 14 ], [ 14, 17 ] ], xyz: [ [ 0.0, -1.341, -0.414 ], [ 0.001, -0.308, -1.355 ], [ -0.001, 1.027, -0.946 ], [ -0.002, 1.336, 0.412 ], [ 0.0, 0.311, 1.356 ], [ 0.001, -1.026, 0.946 ], [ 0.004, -0.543, -2.416 ], [ 0.0, 1.822, -1.687 ], [ -0.002, 2.374, 0.734 ], [ 0.003, 0.553, 2.416 ], [ 0.008, -1.791, 1.715 ], [ -0.0, -3.687, -0.034 ], [ 0.904, -3.662, 0.584 ], [ -0.901, -3.676, 0.59 ], [ 0.001, -4.997, -0.803 ], [ 0.065, -5.021, -2.034 ], [ 0.001, -2.6, -0.949 ], [ 0.0, -6.272, 0.0 ], [ 0.001, -7.131, -0.675 ], [ 0.876, -6.301, 0.653 ], [ -0.901, -6.315, 0.619 ] ] }
];
const MOL = {
	scale: 1, wet: true, ref: { 14: 0 }, rotors: [], forms: FORMS, parts: [ [ 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 ], [ 11, 12, 13 ], [ 14, 15 ], [ 16 ], [ 17, 18, 19, 20 ] ],
	el: [ 'C', 'C', 'C', 'C', 'C', 'C', 'H', 'H', 'H', 'H', 'H', 'C', 'H', 'H', 'C', 'O', 'O', 'C', 'H', 'H', 'H' ], xyz: FORMS[ 0 ].xyz,
	// the last four are the joints between pieces, and they change
	bonds: [ [ 0, 1, 2 ], [ 1, 2, 1 ], [ 2, 3, 2 ], [ 3, 4, 1 ], [ 4, 5, 2 ], [ 5, 0, 1 ], [ 1, 6, 1 ], [ 2, 7, 1 ], [ 3, 8, 1 ], [ 4, 9, 1 ], [ 5, 10, 1 ], [ 11, 12, 1 ], [ 11, 13, 1 ], [ 14, 15, 2 ], [ 17, 18, 1 ], [ 17, 19, 1 ], [ 17, 20, 1 ], [ 0, 11, 1 ], [ 11, 16, 1 ], [ 16, 14, 1 ], [ 14, 17, 1 ] ]
};

export const TAPE5 = {
	id: 5, ROWS, transmittance, ROW_T: ROWS.map( transmittance ), A, B, MASS: A.mass, PROTONS: A.protons.map( p => ( { ...p, lines: [ 1 ] } ) ), QUESTIONS, NAMES: [], PIECES, ORDERS, BUILDS, MOL,
	// 8 ppm on the left of the demonstration bench, 0 on the right
	glass: { max: 8, w: 3.5, h: 0.1, y: - 3, z: - 168, px: [ 64, 8 ] },
	scan: { lo: 20, hi: 160, ticks: [ 40, 60, 80, 100, 120, 140 ], order: A.order, ion: 150 },
	clock: { hour: 4, minute: 12, date: 'FEB.  9 1993' }, ends: - 146, fit: 0.27, sway: 0.25, haze: 1.12, mist: 1.3
};
