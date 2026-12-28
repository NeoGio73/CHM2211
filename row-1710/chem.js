// The chemistry of Tape 1, and the two helpers both tapes use. Tape 2 is in chem2.js.
// Unknown for this tape: 2-bromopropanoic acid, C3H5BrO2.
//
// Mass spectrum (EI, 75 eV): m/z 152 (5.5% of base peak) and 154 (5.3%). SDBS MS-NW-8494, as listed by ChemicalBook.
// 1H NMR (90 MHz, CDCl3): 11.50 (1H), 4.407 (q, 1H), 1.855 (d, 3H), J = 6.9 Hz. SDBS, as listed by ChemicalBook.
// IR: drawn from typical band positions for a neat (hydrogen-bonded) alpha-halo acid. NOT a recorded spectrum.

// one row of lamps per wavenumber, in cm^-1, in the order you walk past them
const ROWS = [ 3800, 3500, 3300, 3100, 2900, 2700, 2500, 2300, 2100, 1900, 1800, 1710, 1600, 1450, 1200, 1000, 800 ];

// [ center cm^-1, width at half height cm^-1, absorbance ]
const BANDS = [
	[ 3000, 620, 0.95 ], [ 2600, 200, 0.28 ], [ 2985, 28, 0.15 ], [ 2938, 28, 0.1 ],
	[ 1718, 48, 1.7 ], [ 1449, 34, 0.42 ], [ 1420, 44, 0.3 ], [ 1380, 24, 0.3 ],
	[ 1285, 60, 0.45 ], [ 1225, 60, 0.42 ], [ 1185, 40, 0.28 ], [ 1075, 34, 0.24 ], [ 990, 30, 0.26 ], [ 925, 80, 0.32 ], [ 668, 50, 0.45 ]
];

// percent transmittance as a fraction, 0 to 1
export const spectrum = bands => v => {

	let a = 0.02;
	for ( const [ c, w, h ] of bands ) { const x = ( v - c ) / ( w / 2.3548 ); a += h * Math.exp( - x * x / 2 ); }
	return 10 ** ( - a );

};
const transmittance = spectrum( BANDS );

const MASS = [ { mz: 152, rel: 5.5 }, { mz: 154, rel: 5.3 } ];

// knocks on the lobby glass. lines: relative heights inside the signal. H: number of protons.
const PROTONS = [
	{ id: 'acid', ppm: 11.50, H: 1, lines: [ 1 ], broad: true, says: '1 slow knock, dull and wide' },
	{ id: 'quartet', ppm: 4.41, H: 1, lines: [ 1, 3, 3, 1 ], says: '4 knocks: soft, loud, loud, soft' },
	{ id: 'doublet', ppm: 1.86, H: 3, lines: [ 1, 1 ], says: '2 knocks, equal and much harder' }
];

const QUESTIONS = {
	oh: {
		reading: 'Infrared, 4000 to 2300 cm⁻¹',
		q: 'Five rows went dark together, from 3300 down to 2500 cm⁻¹, and the row at 3500 dimmed halfway. No edges, just one wide, slow dark. Which bond absorbs like that?',
		options: [
			{ t: 'O–H of an alcohol', no: 'Also broad, but an alcohol’s O–H is centered near 3350 cm⁻¹ and is over by about 3200 cm⁻¹. This dark runs all the way to 2500 cm⁻¹.' },
			{ t: 'C–H of an alkane', no: 'C–H stretches sit between 2850 and 2960 cm⁻¹ and they are narrow. They would dim one row, not five.' },
			{ t: 'O–H of a carboxylic acid', ok: 'Acid molecules pair up by hydrogen bonding, and that smears the O–H stretch from 3300 to 2500 cm⁻¹. The C–H stretches are buried inside it.' },
			{ t: 'N–H of an amine', no: 'N–H absorbs from 3300 to 3500 cm⁻¹, and it is narrower. The rows from 2900 to 2500 cm⁻¹ would have stayed lit.' }
		],
		clue: 'Acid O–H: broad, 3300 to 2500 cm⁻¹'
	},
	co: {
		reading: 'Infrared, 1900 to 1600 cm⁻¹',
		q: 'One row went all the way out: 1710 cm⁻¹. The rows on both sides are still burning. Which bond is it?',
		options: [
			{ t: 'C=O', ok: 'A carbonyl is strong and sharp, near 1710 cm⁻¹ for an acid. With the broad O–H, that makes a carboxylic acid: –CO₂H.' },
			{ t: 'C=C', no: 'An alkene C=C is weaker and lower, 1640 to 1680 cm⁻¹. It would dim a lamp, not put it out.' },
			{ t: 'C≡N', no: 'A nitrile shows near 2250 cm⁻¹. You walked past rows 2300 and 2100, and both were lit.' },
			{ t: 'C–O', no: 'C–O single bonds absorb from 1050 to 1300 cm⁻¹. Those rows are still ahead of you.' }
		],
		clue: 'C=O: strong and sharp, near 1710 cm⁻¹'
	},
	br: {
		reading: 'Mass spectrum, molecular ion',
		q: 'One of it, two shadows, at m/z 152 and 154. They are the same height. What is it carrying?',
		options: [
			{ t: 'One chlorine', no: 'Chlorine also gives M and M+2, but ³⁵Cl and ³⁷Cl are about 3 to 1. The second shadow would be a third as tall.' },
			{ t: 'One bromine', ok: '⁷⁹Br and ⁸¹Br are almost equally common, so M and M+2 come out the same height. Now subtract: 152 u − 79 u (⁷⁹Br) − 45 u (CO₂H) = 28 u, which is C₂H₄.' },
			{ t: 'One sulfur', no: 'Sulfur’s M+2 is only about 4% of M. You would never have seen the second shadow.' },
			{ t: 'Two chlorines', no: 'Two chlorines throw three shadows, M, M+2 and M+4, at about 9 to 6 to 1.' }
		],
		clue: 'M and M+2 equal: one Br. 28 u left: C₂H₄'
	},
	nmr: {
		reading: '¹H NMR, δ in ppm',
		q: 'The broad signal at 11.50 ppm is the acid H you already found. That leaves two: 4 lines at 4.41 ppm and 2 lines at 1.86 ppm. How are the hydrogens in the C₂H₄ piece arranged?',
		hint: 'Each knock is one line. Lines = n + 1, where n is the number of H on the next carbon. The area tells you how many H make the signal itself.',
		options: [
			{ t: '–CH₂–CH₂–', no: 'Each CH₂ would be split by the 2 H next door. That is 3 lines and 3 lines, with areas of 2 H and 2 H.' },
			{ t: 'CH₃–CH₂–', no: 'An ethyl group gives 4 lines (2 H) and 3 lines (3 H). It is also 29 u, and you have only 28 u left.' },
			{ t: 'CH₃–CH–', ok: 'Lines = n + 1. The CH (area 1 H) sits next to 3 H, so it has 3 + 1 = 4 lines. The CH₃ (area 3 H) sits next to 1 H, so it has 1 + 1 = 2 lines.' },
			{ t: 'Two CH₃ groups with no neighbors', no: 'With no H next door there is no splitting. Each CH₃ would be 1 line.' }
		],
		clue: 'Quartet (1 H) and doublet (3 H): CH₃–CH'
	}
};

// skeletal drawings: points in a small grid, bonds [i, j, order], labels by atom
const Z = 24;
export const pt = ( ...a ) => a.map( ( [ x, y ] ) => [ 14 + x * Z * 0.87, 40 + y * Z * 0.5 ] );
const NAMES = [
	{ id: 'b', name: '3-Bromopropanoic acid', p: pt( [ 0, 0 ], [ 1, 1 ], [ 2, 0 ], [ 3, 1 ], [ 4, 0 ], [ 3, 3 ] ), b: [ [ 0, 1 ], [ 1, 2 ], [ 2, 3 ], [ 3, 4 ], [ 3, 5, 2 ] ], l: { 0: 'Br', 4: 'OH', 5: 'O' },
		no: 'Right formula, right IR, right two shadows. But its two CH₂ groups give two triplets, and you heard four knocks and two.' },
	{ id: 'c', name: 'Methyl bromoacetate', p: pt( [ 0, 0 ], [ 1, 1 ], [ 2, 0 ], [ 3, 1 ], [ 4, 0 ], [ 2, - 2 ] ), b: [ [ 0, 1 ], [ 1, 2 ], [ 2, 3 ], [ 3, 4 ], [ 2, 5, 2 ] ], l: { 0: 'Br', 3: 'O', 5: 'O' },
		no: 'Same formula, C₃H₅BrO₂, but it is an ester with no O–H. Rows 3300 to 2500 cm⁻¹ would have stayed lit.' },
	{ id: 'a', name: '2-Bromopropanoic acid', p: pt( [ 0.5, 1 ], [ 1.5, 0 ], [ 2.5, 1 ], [ 3.5, 0 ], [ 2.5, 3 ], [ 1.5, - 2 ] ), b: [ [ 0, 1 ], [ 1, 2 ], [ 2, 3 ], [ 2, 4, 2 ], [ 1, 5 ] ], l: { 3: 'OH', 4: 'O', 5: 'Br' }, ok: true },
	{ id: 'd', name: '2-Chloropropanoic acid', p: pt( [ 0.5, 1 ], [ 1.5, 0 ], [ 2.5, 1 ], [ 3.5, 0 ], [ 2.5, 3 ], [ 1.5, - 2 ] ), b: [ [ 0, 1 ], [ 1, 2 ], [ 2, 3 ], [ 2, 4, 2 ], [ 1, 5 ] ], l: { 3: 'OH', 4: 'O', 5: 'Cl' },
		no: 'It would knock the same way. But chlorine’s shadows are 3 to 1, at m/z 108 and 110. Yours were equal, at 152 and 154.' }
];

// bond orders: 1, 2 (two even lines), or 'r' (a double bond inside a ring: the second line is on the ring's side)
export function structureSVG( m ) {

	const r = i => m.l[ i ] ? ( m.l[ i ].length > 1 ? 11 : 9 ) : 0, x = m.p.map( p => p[ 0 ] ), y = m.p.map( p => p[ 1 ] ), lo = Math.min( ...x ) - 14, w = Math.max( 112, Math.max( ...x ) + 18 - lo ), top = Math.min( 0, Math.min( ...y ) - 14 ), h = Math.max( 88, Math.max( ...y ) + 14 - top );
	const mid = m.ring ? [ 0, 1 ].map( k => m.ring.reduce( ( s, i ) => s + m.p[ i ][ k ], 0 ) / m.ring.length ) : [ 0, 0 ];
	let s = '';
	for ( const [ i, j, n = 1 ] of m.b ) {

		const [ x0, y0 ] = m.p[ i ], [ x1, y1 ] = m.p[ j ], d = Math.hypot( x1 - x0, y1 - y0 ), ux = ( x1 - x0 ) / d, uy = ( y1 - y0 ) / d, side = Math.sign( ( mid[ 0 ] - x0 ) * - uy + ( mid[ 1 ] - y0 ) * ux );
		for ( const [ o, cut ] of n === 2 ? [ [ - 2.6, 0 ], [ 2.6, 0 ] ] : n === 'r' ? [ [ 0, 0 ], [ 4.6 * side, 3.4 ] ] : [ [ 0, 0 ] ] )
			s += `<path d="M${ ( x0 + ux * ( r( i ) + cut ) - uy * o ).toFixed( 1 ) } ${ ( y0 + uy * ( r( i ) + cut ) + ux * o ).toFixed( 1 ) }L${ ( x1 - ux * ( r( j ) + cut ) - uy * o ).toFixed( 1 ) } ${ ( y1 - uy * ( r( j ) + cut ) + ux * o ).toFixed( 1 ) }"/>`;

	}

	let t = '';
	for ( const i in m.l ) t += `<text x="${ m.p[ i ][ 0 ].toFixed( 1 ) }" y="${ ( m.p[ i ][ 1 ] + 5 ).toFixed( 1 ) }" text-anchor="${ m.l[ i ] === 'OH' ? 'start' : 'middle' }" ${ m.l[ i ] === 'OH' ? 'dx="-6"' : '' }>${ m.l[ i ] }</text>`;
	return `<svg viewBox="${ lo.toFixed( 1 ) } ${ top.toFixed( 1 ) } ${ w.toFixed( 1 ) } ${ h.toFixed( 1 ) }" width="${ w.toFixed( 0 ) }" height="${ h.toFixed( 0 ) }" style="max-width:100%" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">${ s }</g><g fill="currentColor" font-size="14" font-weight="700">${ t }</g></svg>`;

}

// 3D shape of 2-bromopropanoic acid (MMFF94 geometry, in angstroms, long axis vertical)
const MOL = {
	scale: 1.16, ref: { 3: 5 }, // ref: which neighbor sets the plane of a double bond
	el: [ 'C', 'C', 'Br', 'C', 'O', 'O', 'H', 'H', 'H', 'H', 'H' ],
	xyz: [ [ - 0.54, - 1.242, 0.195 ], [ 0.473, - 0.29, - 0.407 ], [ 2.277, - 0.914, 0.01 ], [ 0.303, 1.11, 0.135 ], [ 0.92, 1.666, 1.027 ], [ - 0.709, 1.765, - 0.48 ],
		[ - 0.465, - 1.272, 1.289 ], [ - 0.4, - 2.262, - 0.179 ], [ - 1.56, - 0.93, - 0.052 ], [ 0.422, - 0.273, - 1.499 ], [ - 0.72, 2.642, - 0.039 ] ],
	bonds: [ [ 0, 1, 1 ], [ 1, 2, 1 ], [ 1, 3, 1 ], [ 3, 4, 2 ], [ 3, 5, 1 ], [ 0, 6, 1 ], [ 0, 7, 1 ], [ 0, 8, 1 ], [ 1, 9, 1 ], [ 5, 10, 1 ] ],
	// it moves only the way a molecule can: by turning about its single bonds
	rotors: [ { a: 1, b: 0, moves: [ 6, 7, 8 ] }, { a: 1, b: 3, moves: [ 4, 5, 10 ] }, { a: 3, b: 5, moves: [ 10 ] } ]
};

export const TAPE1 = {
	id: 1, ROWS, transmittance, ROW_T: ROWS.map( transmittance ), MASS, PROTONS, QUESTIONS, NAMES, MOL,
	glass: { max: 12, w: 25.2, h: 3.3, y: 1.7 }, // the lobby front: 12 ppm on the left, 0 on the right
	ends: - 158 // where the things in the distance stop
};
