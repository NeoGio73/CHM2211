// Parked cars from the late 1980s, built in code: a rounded body lofted from cross-sections, a separate
// cabin with real windows and pillars, bumpers, lamps, seams, mirrors and wheels. The front points along -x.

import * as THREE from 'three';

// a smooth skin through cross-sections. rows: arrays of [x, y, z], all the same length, closed around x
function skin( rows, capped = true ) {

	const n = rows[ 0 ].length, pos = rows.flat( 2 ), idx = [];
	for ( let i = 0; i < rows.length - 1; i ++ ) for ( let j = 0; j < n; j ++ ) { const a = i * n + j, b = i * n + ( j + 1 ) % n, c = a + n, d = b + n; idx.push( a, b, c, b, d, c ); }
	if ( capped ) for ( const [ r, flip ] of [ [ 0, false ], [ rows.length - 1, true ] ] ) { const base = pos.length / 3, c = [ 0, 1, 2 ].map( k => rows[ r ].reduce( ( s, p ) => s + p[ k ], 0 ) / n ); pos.push( ...rows[ r ].flat(), ...c ); for ( let j = 0; j < n; j ++ ) flip ? idx.push( base + j, base + ( j + 1 ) % n, base + n ) : idx.push( base + ( j + 1 ) % n, base + j, base + n ); }
	const g = new THREE.BufferGeometry(); g.setAttribute( 'position', new THREE.Float32BufferAttribute( pos, 3 ) ); g.setAttribute( 'uv', new THREE.Float32BufferAttribute( new Float32Array( pos.length / 3 * 2 ), 2 ) ); g.setIndex( idx ); g.computeVertexNormals(); return g;

}
// rounded box section: half width w at the bottom, wt at the top
function section( x, w, wt, y0, y1, r, k = 5 ) {

	const out = [], corner = ( cy, cz, a0 ) => { for ( let i = 0; i <= k; i ++ ) { const a = a0 + i / k * Math.PI / 2; out.push( [ x, cy + Math.sin( a ) * r, cz + Math.cos( a ) * r ] ); } };
	corner( y1 - r, wt - r, 0 ); corner( y1 - r, - ( wt - r ), Math.PI / 2 ); corner( y0 + r, - ( w - r ), Math.PI ); corner( y0 + r, w - r, Math.PI * 1.5 ); return out;

}

const BODY = {
	sedan: [ [ - 2.34, 0.74, 0.44, 0.66 ], [ - 2.28, 0.81, 0.36, 0.74 ], [ - 2.05, 0.855, 0.27, 0.82 ], [ - 1.25, 0.875, 0.22, 0.90 ], [ - 0.80, 0.88, 0.21, 0.945 ], [ 0.4, 0.885, 0.21, 0.965 ], [ 1.55, 0.88, 0.22, 0.97 ], [ 2.05, 0.855, 0.27, 0.955 ], [ 2.26, 0.81, 0.36, 0.91 ], [ 2.32, 0.75, 0.44, 0.82 ] ],
	wagon: [ [ - 2.36, 0.74, 0.44, 0.66 ], [ - 2.30, 0.81, 0.36, 0.75 ], [ - 2.05, 0.855, 0.27, 0.84 ], [ - 1.25, 0.875, 0.22, 0.91 ], [ - 0.80, 0.88, 0.21, 0.955 ], [ 0.4, 0.885, 0.21, 0.97 ], [ 1.75, 0.88, 0.22, 0.98 ], [ 2.25, 0.86, 0.28, 0.98 ], [ 2.42, 0.83, 0.38, 0.95 ] ],
	pickup: [ [ - 2.42, 0.80, 0.48, 0.74 ], [ - 2.36, 0.86, 0.40, 0.86 ], [ - 2.1, 0.90, 0.33, 0.95 ], [ - 1.2, 0.91, 0.30, 1.02 ], [ - 0.80, 0.915, 0.30, 1.05 ], [ 0.62, 0.915, 0.30, 1.06 ], [ 2.3, 0.915, 0.32, 1.05 ], [ 2.46, 0.90, 0.40, 1.03 ] ]
};
// cabin: [ x, height of the roof line ]. belt = where the glass starts
const CAB = {
	sedan: { belt: 0.94, top: 1.40, w0: 0.80, w1: 0.60, line: [ [ - 0.98, 0.95 ], [ - 0.12, 1.35 ], [ 0.12, 1.39 ], [ 0.72, 1.40 ], [ 0.98, 1.37 ], [ 1.72, 0.97 ] ], win: [ [ [ - 0.72, 1.0 ], [ - 0.14, 1.315 ], [ 0.28, 1.34 ], [ 0.28, 1.0 ] ], [ [ 0.37, 1.0 ], [ 0.37, 1.34 ], [ 0.86, 1.335 ], [ 1.34, 1.0 ] ] ], front: [ - 0.90, 0.985, - 0.16, 1.33 ], back: [ 1.60, 1.03, 1.03, 1.345 ] },
	wagon: { belt: 0.95, top: 1.42, w0: 0.80, w1: 0.62, line: [ [ - 0.98, 0.96 ], [ - 0.12, 1.36 ], [ 0.12, 1.40 ], [ 0.9, 1.42 ], [ 1.95, 1.40 ], [ 2.36, 0.98 ] ], win: [ [ [ - 0.72, 1.01 ], [ - 0.14, 1.32 ], [ 0.26, 1.35 ], [ 0.26, 1.01 ] ], [ [ 0.35, 1.01 ], [ 0.35, 1.35 ], [ 1.10, 1.355 ], [ 1.10, 1.01 ] ], [ [ 1.20, 1.01 ], [ 1.20, 1.355 ], [ 1.86, 1.345 ], [ 2.12, 1.01 ] ] ], front: [ - 0.90, 0.995, - 0.16, 1.34 ], back: [ 2.29, 1.05, 2.02, 1.35 ] },
	pickup: { belt: 1.03, top: 1.58, w0: 0.82, w1: 0.66, line: [ [ - 0.90, 1.04 ], [ - 0.12, 1.52 ], [ 0.10, 1.57 ], [ 0.52, 1.58 ], [ 0.66, 1.54 ], [ 0.78, 1.06 ] ], win: [ [ [ - 0.64, 1.10 ], [ - 0.13, 1.48 ], [ 0.42, 1.51 ], [ 0.50, 1.10 ] ] ], front: [ - 0.82, 1.08, - 0.16, 1.50 ], back: [ 0.755, 1.12, 0.675, 1.48 ] }
};

export function makeCar( { lit, glow }, kind, color ) {

	const g = new THREE.Group(), C = CAB[ kind ], B = BODY[ kind ], half = y => THREE.MathUtils.lerp( C.w0, C.w1, ( y - C.belt ) / ( C.top - C.belt ) );
	const paint = lit( color, { gloss: 0.9, grain: 0.12 } ), dark = lit( [ 0.018, 0.018, 0.02 ], { grain: 0 } ), rubber = lit( [ 0.03, 0.03, 0.031 ], { grain: 0.2 } ), chrome = lit( [ 0.36, 0.36, 0.37 ], { gloss: 1.5, grain: 0.1 } ), glass = lit( [ 0.012, 0.014, 0.016 ], { gloss: 1.6, grain: 0, side: THREE.DoubleSide } );
	const head = glow( [ 1, 0.95, 0.82 ], 0.25 ), tail = glow( [ 1, 0.07, 0.03 ], 0.10 );
	const mesh = ( geo, m, x = 0, y = 0, z = 0 ) => { const o = new THREE.Mesh( geo, m ); o.position.set( x, y, z ); g.add( o ); return o; };
	const box = ( w, h, d, m, x, y, z, row ) => { const b = new THREE.BoxGeometry( w, h, d ); if ( row !== undefined ) b.setAttribute( 'aRow', new THREE.BufferAttribute( new Float32Array( 24 ).fill( row ), 1 ) ); return mesh( b, m, x, y, z ); };
	const both = f => { f( 1 ); f( - 1 ); };

	mesh( skin( B.map( ( [ x, w, y0, y1 ] ) => section( x, w * 0.97, w * 0.985, y0, y1, Math.min( 0.10, ( y1 - y0 ) * 0.3 ) ) ) ), paint );
	mesh( skin( C.line.map( ( [ x, y ] ) => section( x, C.w0, half( y ), C.belt - 0.06, Math.max( y, C.belt + 0.005 ), 0.05 ) ) ), paint );

	// glass: flat panels lying just outside the cabin skin
	const panel = pts => { const p = []; for ( let i = 1; i < pts.length - 1; i ++ ) p.push( ...pts[ 0 ], ...pts[ i ], ...pts[ i + 1 ] ); const b = new THREE.BufferGeometry(); b.setAttribute( 'position', new THREE.Float32BufferAttribute( p, 3 ) ); b.setAttribute( 'uv', new THREE.Float32BufferAttribute( new Float32Array( p.length / 3 * 2 ), 2 ) ); b.computeVertexNormals(); return mesh( b, glass ); };
	both( s => C.win.forEach( w => panel( ( s > 0 ? w : [ ...w ].reverse() ).map( ( [ x, y ] ) => [ x, y, s * ( half( y ) + 0.014 ) ] ) ) ) );
	const [ fx0, fy0, fx1, fy1 ] = C.front, [ bx0, by0, bx1, by1 ] = C.back;
	panel( [ [ fx0 - 0.02, fy0 + 0.02, half( fy0 ) - 0.07 ], [ fx1 - 0.02, fy1 + 0.02, half( fy1 ) - 0.05 ], [ fx1 - 0.02, fy1 + 0.02, 0.05 - half( fy1 ) ], [ fx0 - 0.02, fy0 + 0.02, 0.07 - half( fy0 ) ] ] );
	panel( [ [ bx0 + 0.02, by0 + 0.02, half( by0 ) - 0.09 ], [ bx0 + 0.02, by0 + 0.02, 0.09 - half( by0 ) ], [ bx1 + 0.02, by1 + 0.02, 0.06 - half( by1 ) ], [ bx1 + 0.02, by1 + 0.02, half( by1 ) - 0.06 ] ] );

	const f = B[ 0 ], r = B[ B.length - 1 ], fy = ( f[ 2 ] + f[ 3 ] ) / 2, W = B[ 5 ][ 1 ], wr = kind === 'pickup' ? 0.36 : 0.315, ax = kind === 'pickup' ? [ - 1.52, 1.50 ] : [ - 1.42, 1.38 ];
	// front: grille, two lamps, turn signals, bumper, plate
	box( 0.03, 0.15, 0.80, dark, f[ 0 ] + 0.005, fy + 0.03, 0 ); for ( let i = - 3; i <= 3; i ++ ) box( 0.012, 0.012, 0.78, chrome, f[ 0 ] - 0.014, fy + 0.03 + i * 0.02, 0 );
	both( s => { box( 0.05, 0.14, 0.28, chrome, f[ 0 ] + 0.02, fy + 0.03, s * 0.58 ); box( 0.05, 0.105, 0.24, head, f[ 0 ] + 0.008, fy + 0.03, s * 0.58, - 2 ); } );
	box( 0.16, 0.13, W * 1.94, chrome, f[ 0 ] - 0.03, f[ 2 ] - 0.02, 0 ); box( 0.02, 0.11, 0.30, lit( [ 0.62, 0.62, 0.58 ] ), f[ 0 ] - 0.12, f[ 2 ] - 0.02, 0 );
	// back
	both( s => { box( 0.05, 0.15, 0.34, tail, r[ 0 ] + 0.006, ( r[ 2 ] + r[ 3 ] ) / 2 + 0.06, s * 0.56, - 2 ); } ); box( 0.16, 0.13, W * 1.94, chrome, r[ 0 ] + 0.03, r[ 2 ] - 0.02, 0 ); box( 0.02, 0.11, 0.30, lit( [ 0.62, 0.62, 0.58 ] ), r[ 0 ] + 0.03, r[ 2 ] + 0.22, 0 );
	// sides: molding, seams, handles, mirrors, wheel wells and wheels
	both( s => {

		box( ax[ 1 ] - ax[ 0 ] - 0.86, 0.045, 0.02, chrome, ( ax[ 0 ] + ax[ 1 ] ) / 2, 0.56, s * ( W * 0.985 ) );
		for ( const x of kind === 'pickup' ? [ - 0.84, 0.60 ] : [ - 0.84, 0.32, 1.02 ] ) box( 0.012, C.belt - 0.36, 0.012, dark, x, ( C.belt + 0.32 ) / 2, s * W * 0.985 );
		for ( const x of kind === 'pickup' ? [ 0.44 ] : [ 0.16, 0.86 ] ) box( 0.15, 0.026, 0.03, chrome, x, C.belt - 0.13, s * W * 0.99 );
		box( 0.09, 0.11, 0.17, dark, - 0.70, C.belt + 0.10, s * ( C.w0 + 0.09 ) );
		for ( const x of ax ) {

			const well = new THREE.CylinderGeometry( wr + 0.075, wr + 0.075, 0.20, 26 ).rotateX( Math.PI / 2 ); mesh( well, dark, x, wr + 0.015, s * ( W - 0.095 ) );
			mesh( new THREE.CylinderGeometry( wr, wr, 0.21, 26 ).rotateX( Math.PI / 2 ), rubber, x, wr, s * ( W - 0.088 ) );
			mesh( new THREE.CylinderGeometry( wr * 0.60, wr * 0.66, 0.02, 22 ).rotateX( s * Math.PI / 2 ), chrome, x, wr, s * ( W + 0.022 ) ); mesh( new THREE.CylinderGeometry( wr * 0.20, wr * 0.24, 0.03, 12 ).rotateX( s * Math.PI / 2 ), dark, x, wr, s * ( W + 0.034 ) );

		}

	} );
	if ( kind === 'pickup' ) box( 1.62, 0.02, 1.56, dark, 1.62, 1.056, 0 );
	if ( kind === 'wagon' ) both( s => box( 1.5, 0.03, 0.035, chrome, 0.95, 1.47, s * 0.50 ) );
	const wire = mesh( new THREE.CylinderGeometry( 0.005, 0.007, 0.85, 4 ), dark, - 1.0, C.belt + 0.40, W * 0.82 ); wire.rotation.z = 0.18;

	return { group: g, kind, head: head.uniforms.uK, tail: tail.uniforms.uK, dome: glass.uniforms.uEmit, front: B[ 0 ][ 0 ] };

}
