// Tape 4's place: a motel hallway with fog in it, real mirrors, a room with the television on, and an elevator.

import * as THREE from 'three';
import * as S from './shaders.js';

export function buildHall( C ) {

	const { T, U, scene, lit, glow, mat, add, box, inst, canvasTex, rowZ, numbers } = C, N = T.ROWS.length, X = 1.75, H = 2.62, BACK = 13, HEAD = - 164, CAR = - 166.97, GL = T.glass;
	const quad = ( w, h, m, x, y, z, ry = 0, rx = 0 ) => { const o = add( new THREE.PlaneGeometry( w, h ), m, x, y, z ); o.rotation.set( rx, ry, 0 ); return o; };
	const put = ( parent, geo, m, x = 0, y = 0, z = 0, row ) => { const o = add( geo, m, x, y, z, row ); parent.add( o ); return o; };
	const boxes = list => { const p = [], n = [], uv = [], ix = []; for ( const [ w, h, d, x, y, z ] of list ) { const b = box( w, h, d ).translate( x, y, z ), o = p.length / 3; p.push( ...b.attributes.position.array ); n.push( ...b.attributes.normal.array ); uv.push( ...b.attributes.uv.array ); ix.push( ...[ ...b.index.array ].map( i => i + o ) ); } const g = new THREE.BufferGeometry(); g.setAttribute( 'position', new THREE.Float32BufferAttribute( p, 3 ) ); g.setAttribute( 'normal', new THREE.Float32BufferAttribute( n, 3 ) ); g.setAttribute( 'uv', new THREE.Float32BufferAttribute( uv, 2 ) ); g.setIndex( ix ); return g; };
	const brass = lit( [ 0.46, 0.31, 0.12 ], { gloss: 0.8, grain: 0.25 } ), dark = lit( [ 0.03, 0.03, 0.03 ] ), steel = lit( [ 0.30, 0.30, 0.31 ], { gloss: 0.7, grain: 0.25 } ), trim = lit( [ 0.13, 0.075, 0.045 ], { grain: 0.5, gloss: 0.25 } ), void_ = lit( [ 0.004, 0.004, 0.005 ], { grain: 0 } ), linen = lit( [ 0.50, 0.47, 0.42 ], { grain: 0.4 } );

	// ---------------------------------------------------------------- carpet, walls, ceiling

	add( new THREE.PlaneGeometry( X * 2, BACK - CAR ).rotateX( - Math.PI / 2 ), mat( S.LIT_VERT, S.CARPET_FRAG, { tNum: { value: numbers } } ), 0, 0, ( BACK + CAR ) / 2 );
	const paper = canvasTex( 512, 1024, ( g, w, h ) => {

		const Y = m => h * ( 1 - m / H ); g.fillStyle = '#b39a62'; g.fillRect( 0, 0, w, h ); for ( let i = 0; i < 8; i ++ ) { g.fillStyle = i % 2 ? '#a88c54' : '#b8a06a'; g.fillRect( i * 64, 0, 64, h ); g.fillStyle = 'rgba(96,58,26,.55)'; g.fillRect( i * 64 + 1, 0, 3, h ); }
		// an old damask: a pointed frame with a seed head in it, half a step down in every other column
		for ( let c = 0; c < 8; c ++ ) for ( let r = - 1; r < 16; r ++ ) { const x = c * 64 + 34, y = r * 66 + ( c % 2 ) * 33; g.strokeStyle = 'rgba(98,60,28,.50)'; g.lineWidth = 2.2; g.beginPath(); g.moveTo( x, y - 31 ); g.bezierCurveTo( x + 25, y - 12, x + 22, y + 14, x, y + 31 ); g.bezierCurveTo( x - 22, y + 14, x - 25, y - 12, x, y - 31 ); g.stroke(); g.fillStyle = 'rgba(98,56,28,.55)'; for ( const [ dx, dy, a, b, q ] of [ [ 0, - 5, 5, 13, 0 ], [ 7, 3, 3.4, 10, 0.6 ], [ - 7, 3, 3.4, 10, - 0.6 ], [ 0, 15, 2, 8, 0 ] ] ) { g.beginPath(); g.ellipse( x + dx, y + dy, a, b, q, 0, 7 ); g.fill(); } }
		g.fillStyle = '#4a2c18'; g.fillRect( 0, Y( 0.92 ), w, h ); g.fillStyle = '#6a4226'; g.fillRect( 0, Y( 0.95 ), w, 20 ); g.fillStyle = '#2b180c'; g.fillRect( 0, Y( 0.95 ) + 20, w, 5 ); for ( let i = 0; i < 2; i ++ ) { g.fillStyle = '#2f1b0e'; g.fillRect( i * 256 + 22, Y( 0.80 ), 212, Y( 0.22 ) - Y( 0.80 ) ); g.fillStyle = '#523219'; g.fillRect( i * 256 + 30, Y( 0.78 ), 200, Y( 0.24 ) - Y( 0.78 ) ); } g.fillStyle = '#2b180c'; g.fillRect( 0, Y( 0.14 ), w, h );
		for ( let i = 0; i < 26; i ++ ) { const x = ( i * 197 ) % w, y = ( i * 71 ) % ( Y( 0.95 ) ); g.fillStyle = 'rgba(60,40,18,.05)'; g.fillRect( x, y, 6 + i % 9, 130 + i * 9 % 160 ); } g.fillStyle = 'rgba(50,34,18,.30)'; g.fillRect( 0, 0, w, 12 );

	} ); paper.wrapS = THREE.RepeatWrapping;
	const wall = lit( [ 0.62, 0.60, 0.56 ], { map: paper, grain: 0.35 } ), rep = ( g, m0, m1 ) => { const uv = g.attributes.uv; for ( let i = 0; i < 4; i ++ ) uv.setX( i, ( m0 + uv.getX( i ) * ( m1 - m0 ) ) / 1.31 ); return g; };
	const TVZ = - 88, holes = { '-1': [ [ TVZ - 0.45, TVZ + 0.45 ] ], '1': [] };
	for ( const s of [ - 1, 1 ] ) { let a = BACK; for ( const [ lo, hi ] of [ ...holes[ s ], [ HEAD, HEAD ] ] ) { const L = a - hi; const o = add( rep( new THREE.PlaneGeometry( L, H ), 0, L ), wall, s * X, H / 2, ( a + hi ) / 2 ); o.rotation.y = - s * Math.PI / 2; if ( hi !== lo ) { const h = H - 2.03, g = rep( new THREE.PlaneGeometry( hi - lo, h ), 0, hi - lo ), uv = g.attributes.uv; for ( let i = 0; i < 4; i ++ ) uv.setY( i, 1 - ( 1 - uv.getY( i ) ) * h / H ); add( g, wall, s * X, H - h / 2, ( hi + lo ) / 2 ).rotation.y = - s * Math.PI / 2; } a = lo; } }
	const tiles = canvasTex( 256, 256, ( g, w, h ) => { g.fillStyle = '#b9b29f'; g.fillRect( 0, 0, w, h ); for ( let i = 0; i < 900; i ++ ) { g.fillStyle = `rgba(70,60,44,${ 0.10 + ( i % 5 ) * 0.05 })`; g.fillRect( ( i * 89.3 ) % w, ( i * 53.7 ) % h, 2, 2 ); } g.strokeStyle = '#6d6553'; g.lineWidth = 5; g.strokeRect( 0, 0, w, h ); } ); tiles.wrapS = tiles.wrapT = THREE.RepeatWrapping;
	{ const g = new THREE.PlaneGeometry( X * 2, BACK - HEAD ), uv = g.attributes.uv; for ( let i = 0; i < 4; i ++ ) uv.setXY( i, uv.getX( i ) * 6, uv.getY( i ) * ( BACK - HEAD ) / 0.6 ); add( g, lit( [ 0.52, 0.50, 0.46 ], { map: tiles, grain: 0.5 } ), 0, H, ( BACK + HEAD ) / 2 ).rotation.x = Math.PI / 2; }
	for ( const s of [ - 1, 1 ] ) add( box( 0.05, 0.07, BACK - HEAD ), trim, s * ( X - 0.02 ), H - 0.035, ( BACK + HEAD ) / 2 );

	// ---------------------------------------------------------------- one ceiling light for each wavenumber, and a sign that sticks out from each wall

	inst( new THREE.CylinderGeometry( 0.20, 0.23, 0.07, 20 ), brass, N, ( d, i ) => d.position.set( 0, H - 0.035, rowZ( i ) ) );
	inst( new THREE.SphereGeometry( 0.17, 20, 12 ).scale( 1, 0.62, 1 ), glow( [ 1, 1, 1 ], 7 ), N, ( d, i ) => d.position.set( 0, H - 0.11, rowZ( i ) ), i => i );
	// two more lights, one at each end of the hall. Neither has a number
	const spare = [ - 0.5, - 160.6 ].map( z => { const m = glow( [ 1, 0.72, 0.36 ], 0 ); add( new THREE.CylinderGeometry( 0.20, 0.23, 0.07, 20 ), brass, 0, H - 0.035, z ); add( new THREE.SphereGeometry( 0.17, 20, 12 ).scale( 1, 0.62, 1 ), m, 0, H - 0.11, z, - 2 ); return { k: m.uniforms.uK, z }; } );
	{ const signs = canvasTex( 256, 128 * N, ( g, w ) => { T.ROWS.forEach( ( v, i ) => { g.fillStyle = '#221208'; g.fillRect( 0, 128 * i, w, 128 ); g.strokeStyle = '#c9a65a'; g.lineWidth = 6; g.strokeRect( 8, 128 * i + 8, w - 16, 112 ); g.fillStyle = '#ecd9a6'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 74px Georgia, "Times New Roman", serif'; g.fillText( v, w / 2, 128 * i + 54 ); g.font = '600 25px Arial, sans-serif'; g.fillText( 'cm⁻¹', w / 2, 128 * i + 100 ); } ); } ), m = lit( [ 0.95, 0.95, 0.95 ], { map: signs, grain: 0.1, retro: true } );
		for ( let i = 0; i < N; i ++ ) for ( const s of [ - 1, 1 ] ) { const g = new THREE.PlaneGeometry( 0.54, 0.27 ), uv = g.attributes.uv; for ( let k = 0; k < 4; k ++ ) uv.setY( k, 1 - ( i + 1 - uv.getY( k ) ) / N ); add( g, m, s * ( X - 0.29 ), 2.12, rowZ( i ) + 0.02 ); add( box( 0.58, 0.31, 0.03 ), brass, s * ( X - 0.29 ), 2.12, rowZ( i ) ); } }

	// ---------------------------------------------------------------- doors. A door that opens turns away on its hinge, and there is nothing behind it but dark

	const mirrorsAt = [ [ - 1, - 26.4, 4.2 ], [ 1, - 70.6, 3.4 ], [ - 1, - 106.4, 3.4 ] ], blocked = ( s, z ) => mirrorsAt.some( ( [ a, c, w ] ) => a === s && Math.abs( z - c ) < w / 2 + 0.75 ) || ( s < 0 && Math.abs( z - TVZ ) < 1.4 ) || ( s > 0 && z < - 94.4 && z > - 98.6 );
	const doors = []; for ( let r = 0; r < N; r ++ ) for ( const s of [ - 1, 1 ] ) for ( const dz of [ 2.35, - 2.35 ] ) { const z = rowZ( r ) + dz + ( s > 0 ? 0.35 : 0 ); if ( ! blocked( s, z ) && z > HEAD + 1.2 ) doors.push( { s, z, a: 0, to: 0, rate: 3 } ); }
	const D = doors.length, dm = new THREE.Object3D(), DW = 0.88, DH = 2.03;
	inst( new THREE.PlaneGeometry( DW, DH ), void_, D, ( d, i ) => { d.position.set( doors[ i ].s * ( X - 0.006 ), DH / 2, doors[ i ].z ); d.rotation.y = - doors[ i ].s * Math.PI / 2; } );
	inst( boxes( [ [ 0.05, DH + 0.08, 0.09, 0, DH / 2 + 0.04, DW / 2 + 0.045 ], [ 0.05, DH + 0.08, 0.09, 0, DH / 2 + 0.04, - DW / 2 - 0.045 ], [ 0.05, 0.10, DW + 0.18, 0, DH + 0.05, 0 ] ] ), trim, D, ( d, i ) => d.position.set( doors[ i ].s * ( X - 0.022 ), 0, doors[ i ].z ) );
	const face = canvasTex( 256, 512, ( g, w, h ) => { g.fillStyle = '#6b4a2c'; g.fillRect( 0, 0, w, h ); for ( let i = 0; i < 60; i ++ ) { g.fillStyle = `rgba(${ i % 2 ? '40,22,10' : '130,92,56' },.13)`; g.fillRect( ( i * 53 ) % w, 0, 2 + i % 5, h ); } for ( const [ x, y, a, b ] of [ [ 34, 36, 188, 190 ], [ 34, 268, 188, 206 ] ] ) { g.strokeStyle = 'rgba(28,14,6,.85)'; g.lineWidth = 7; g.strokeRect( x, y, a, b ); g.strokeStyle = 'rgba(150,108,66,.5)'; g.lineWidth = 2; g.strokeRect( x + 7, y + 7, a - 14, b - 14 ); } } );
	const slab = inst( box( 0.035, DH - 0.02, 1 ).translate( 0, 0, 0.5 ), lit( [ 0.62, 0.60, 0.58 ], { map: face, grain: 0.35, gloss: 0.25 } ), D, () => {} ), knob = inst( new THREE.SphereGeometry( 0.032, 10, 8 ), brass, D, () => {} );
	const setDoor = i => { const d = doors[ i ], w = DW * Math.cos( d.a * 1.45 ); dm.rotation.set( 0, 0, 0 ); dm.position.set( d.s * ( X - 0.020 ), DH / 2, d.z - DW / 2 ); dm.scale.set( 1, 1, Math.max( w, 0.04 ) ); dm.updateMatrix(); slab.setMatrixAt( i, dm.matrix ); dm.scale.setScalar( d.a > 0.5 ? 0.0001 : 1 ); dm.position.set( d.s * ( X - 0.065 ), 0.98, d.z - DW / 2 + Math.max( 0.05, w - 0.09 ) ); dm.updateMatrix(); knob.setMatrixAt( i, dm.matrix ); slab.instanceMatrix.needsUpdate = knob.instanceMatrix.needsUpdate = true; };
	doors.forEach( ( _, i ) => setDoor( i ) );

	// ---------------------------------------------------------------- the way you came in: a fire door and a red EXIT sign

	quad( X * 2, H, lit( [ 0.30, 0.27, 0.22 ] ), 0, H / 2, BACK, Math.PI ); add( box( 1.0, 2.05, 0.05 ), lit( [ 0.16, 0.17, 0.17 ], { gloss: 0.3 } ), 0, 1.02, BACK - 0.03 ); add( box( 0.86, 0.06, 0.05 ), steel, 0, 1.0, BACK - 0.09 );
	const exitTex = canvasTex( 256, 128, ( g, w, h ) => { g.fillStyle = '#160202'; g.fillRect( 0, 0, w, h ); g.fillStyle = '#fff'; g.font = '700 104px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText( 'EXIT', w / 2, h / 2 + 6 ); } ), exitM = glow( [ 1, 0.055, 0.03 ], 26, exitTex ); { const e = quad( 0.62, 0.31, exitM, 0, 2.36, BACK - 0.13, Math.PI ); e.geometry.setAttribute( 'aRow', new THREE.BufferAttribute( new Float32Array( 4 ).fill( - 2 ), 1 ) ); add( box( 0.68, 0.36, 0.09 ), dark, 0, 2.36, BACK - 0.07 ); }

	// ---------------------------------------------------------------- mirrors: a list of planes, and the renderer keeps the nearest one you can see alive

	const mirrors = []; const looking = ( w, h, x, y, z, ry, { steel: st = 0, tint = [ 0.80, 0.84, 0.80 ] } = {} ) => { const on = { value: 0 }, m = mat( S.MIRROR_VERT, S.MIRROR_SURF, { tMir: C.mir.t, uMirM: C.mir.m, uOn: on, uSteel: { value: st }, uTint: { value: new THREE.Color( ...tint ) } } ), o = quad( w, h, m, x, y, z, ry ), n = new THREE.Vector3( Math.sin( ry ), 0, Math.cos( ry ) ); const q = { mesh: o, n, d: n.x * x + n.z * z, c: new THREE.Vector3( x, y, z ), w, h, on, live: true }; mirrors.push( q ); return q; };
	for ( const [ s, z, w ] of mirrorsAt ) { looking( w, 2.0, s * ( X - 0.012 ), 1.24, z, - s * Math.PI / 2 ); add( boxes( [ [ 0.05, 0.09, w + 0.18, 0, 2.285, 0 ], [ 0.05, 0.09, w + 0.18, 0, 0.195, 0 ], [ 0.05, 2.18, 0.09, 0, 1.24, w / 2 + 0.045 ], [ 0.05, 2.18, 0.09, 0, 1.24, - w / 2 - 0.045 ] ] ), brass, s * ( X - 0.02 ), 0, z ); }

	// a brass light over the first mirror, and one over the second
	const pics = mirrorsAt.slice( 0, 2 ).map( ( [ s, z ] ) => { const m = glow( [ 1, 0.74, 0.40 ], 0 ), x = s * ( X - 0.20 ); add( new THREE.CylinderGeometry( 0.035, 0.035, 1.5, 10 ).rotateX( Math.PI / 2 ), brass, x, 2.40, z ); add( new THREE.CylinderGeometry( 0.026, 0.026, 1.42, 10 ).rotateX( Math.PI / 2 ), m, x, 2.378, z, - 2 ); add( box( 0.20, 0.03, 0.04 ), brass, s * ( X - 0.10 ), 2.42, z ); return { k: m.uniforms.uK, x: s * ( X - 0.47 ), z }; } );

	// ---------------------------------------------------------------- the room with the television on

	{ const wl = lit( [ 0.34, 0.33, 0.36 ], { grain: 0.5 } ), x0 = - 5.0, x1 = - X - 0.06, z0 = TVZ - 2.0, z1 = TVZ + 1.6, cx = ( x0 + x1 ) / 2, cz = ( z0 + z1 ) / 2;
		quad( z1 - z0, 2.5, wl, x0, 1.25, cz, Math.PI / 2 ); quad( x1 - x0, 2.5, wl, cx, 1.25, z0, 0 ); quad( x1 - x0, 2.5, wl, cx, 1.25, z1, Math.PI ); quad( x1 - x0, z1 - z0, wl, cx, 2.5, cz, 0, Math.PI / 2 ); quad( x1 - x0, z1 - z0, lit( [ 0.10, 0.06, 0.05 ] ), cx, 0.001, cz, 0, - Math.PI / 2 );
		for ( const [ lo, hi ] of [ [ z0, TVZ - 0.45 ], [ TVZ + 0.45, z1 ] ] ) quad( hi - lo, 2.5, wl, x1, 1.25, ( lo + hi ) / 2, - Math.PI / 2 );
		add( boxes( [ [ 0.05, DH + 0.08, 0.09, 0, DH / 2 + 0.04, 0.495 ], [ 0.05, DH + 0.08, 0.09, 0, DH / 2 + 0.04, - 0.495 ], [ 0.05, 0.10, 1.08, 0, DH + 0.05, 0 ] ] ), trim, - X + 0.022, 0, TVZ ); add( box( 0.04, DH - 0.02, 0.86 ), trim, - X - 0.50, DH / 2, TVZ - 0.52 ).rotation.y = 1.35;
		add( box( 0.55, 0.62, 1.5 ), trim, - 4.0, 0.31, TVZ ); add( box( 0.55, 0.84, 1.06 ), dark, - 4.02, 1.04, TVZ ); }
	const tv = { value: 0 }, tvM = mat( S.LIT_VERT, S.TV_FRAG, { tMir: C.mir.t, uTv: tv } ); quad( 0.88, 0.66, tvM, - 3.735, 1.07, TVZ, Math.PI / 2 );

	// ---------------------------------------------------------------- a drink machine and an ice machine

	const cola = canvasTex( 256, 512, ( g, w, h ) => { const q = g.createLinearGradient( 0, 0, 0, h ); q.addColorStop( 0, '#1d5f7e' ); q.addColorStop( 0.55, '#2f9ab0' ); q.addColorStop( 1, '#123a52' ); g.fillStyle = q; g.fillRect( 0, 0, w, h ); g.fillStyle = '#eef7f4'; g.save(); g.translate( w * 0.40, h * 0.42 ); g.rotate( - Math.PI / 2 ); g.font = 'italic 700 92px Georgia, serif'; g.textAlign = 'center'; g.fillText( 'Frostie', 0, 26 ); g.restore(); g.fillStyle = '#d8efe9'; for ( let i = 0; i < 6; i ++ ) g.fillRect( w * 0.72, 60 + i * 44, 52, 28 ); g.fillStyle = '#0a1c26'; g.fillRect( w * 0.10, h * 0.82, w * 0.8, h * 0.12 ); } ), colaK = glow( [ 0.75, 1, 1 ], 0.85, cola );
	add( box( 0.72, 1.86, 0.96 ), lit( [ 0.10, 0.16, 0.20 ] ), X - 0.37, 0.93, - 95.6 ); { const e = quad( 0.92, 1.78, colaK, X - 0.735, 0.95, - 95.6, - Math.PI / 2 ); e.geometry.setAttribute( 'aRow', new THREE.BufferAttribute( new Float32Array( 4 ).fill( - 2 ), 1 ) ); }
	{ const ice = canvasTex( 256, 128, ( g, w, h ) => { g.fillStyle = '#2d4e8c'; g.fillRect( 0, 0, w, h ); g.fillStyle = '#eef3fa'; g.font = '700 112px "Arial Black", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText( 'ICE', w / 2, h / 2 + 6 ); } ); add( box( 0.70, 1.62, 0.98 ), steel, X - 0.36, 0.81, - 97.2 ); quad( 0.66, 0.33, lit( [ 0.9, 0.9, 0.9 ], { map: ice } ), X - 0.72, 1.34, - 97.2, - Math.PI / 2 ); add( box( 0.02, 0.40, 0.52 ), dark, X - 0.72, 0.78, - 97.2 ); }

	// ---------------------------------------------------------------- a luggage cart that doesn't stay where it was

	const cart = new THREE.Group(); scene.add( cart ); cart.position.set( - 0.85, 0, - 58 ); { put( cart, box( 0.60, 0.05, 1.05 ), lit( [ 0.14, 0.02, 0.02 ] ), 0, 0.24, 0 ); for ( const x of [ - 0.27, 0.27 ] ) for ( const z of [ - 0.49, 0.49 ] ) { put( cart, new THREE.CylinderGeometry( 0.018, 0.018, 1.30, 8 ), brass, x, 0.90, z ); put( cart, new THREE.CylinderGeometry( 0.09, 0.09, 0.035, 14 ).rotateZ( Math.PI / 2 ), dark, x, 0.10, z * 0.85 ); }
		for ( const x of [ - 0.27, 0.27 ] ) put( cart, new THREE.TorusGeometry( 0.49, 0.018, 7, 22, Math.PI ).rotateY( Math.PI / 2 ), brass, x, 1.55, 0 ); put( cart, new THREE.CylinderGeometry( 0.018, 0.018, 0.54, 8 ).rotateZ( Math.PI / 2 ), brass, 0, 2.04, 0 ); put( cart, box( 0.42, 0.52, 0.62 ), lit( [ 0.13, 0.10, 0.07 ], { grain: 0.6 } ), 0, 0.53, 0.12 ); put( cart, box( 0.05, 0.04, 0.18 ), dark, 0, 0.81, 0.12 ); }
	// a tray somebody left
	{ const g = new THREE.Group(); g.position.set( 1.38, 0, - 33.4 ); scene.add( g ); put( g, box( 0.34, 0.02, 0.48 ), steel, 0, 0.02, 0 ); put( g, new THREE.CylinderGeometry( 0.12, 0.09, 0.02, 18 ), linen, 0, 0.045, - 0.06 ); put( g, new THREE.SphereGeometry( 0.11, 16, 8, 0, 7, 0, 1.57 ), steel, 0, 0.05, - 0.06 ); put( g, new THREE.CylinderGeometry( 0.03, 0.025, 0.12, 12 ), linen, 0.08, 0.09, 0.17 ); }

	// ---------------------------------------------------------------- the elevator: a steel door you can see yourself in, and a display that isn't counting floors

	const headM = wall; for ( const s of [ - 1, 1 ] ) add( rep( new THREE.PlaneGeometry( X - 0.80, H ), 0, X - 0.80 ), headM, s * ( X + 0.80 ) / 2, H / 2, HEAD );
	quad( 1.60, H - 2.08, lit( [ 0.14, 0.10, 0.07 ], { grain: 0.4 } ), 0, ( H + 2.08 ) / 2, HEAD ); add( boxes( [ [ 0.10, 2.12, 0.10, - 0.80, 1.06, 0 ], [ 0.10, 2.12, 0.10, 0.80, 1.06, 0 ], [ 1.70, 0.09, 0.10, 0, 2.12, 0 ] ] ), steel, 0, 0, HEAD + 0.02 );
	const leaf = [ - 1, 1 ].map( s => { const g = new THREE.Group(); g.position.set( s * 0.375, 0, 0 ); scene.add( g ); const q = looking( 0.748, 2.07, s * 0.375, 1.035, HEAD - 0.02, 0, { steel: 1 } ); q.s = s; const back = quad( 0.75, 2.07, lit( [ 0.26, 0.26, 0.27 ], { gloss: 0.4 } ), s * 0.375, 1.035, HEAD - 0.05, Math.PI ); q.also = back; return { q, back, s }; } );
	const LED = canvasTex( 512, 192, () => {} ), ledM = glow( [ 1, 1, 1 ], 1.5, LED ), SEG = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abfgcd' };
	function led( text = '', k = 1 ) { const { g, c } = LED.userData; g.fillStyle = '#090303'; g.fillRect( 0, 0, c.width, c.height ); [ ...String( text ).padStart( 3, ' ' ) ].forEach( ( ch, i ) => { const x = 34 + i * 112, y = 22, w = 74, h = 148, t = 17, seg = { a: [ x + 6, y, w - 12, t ], g: [ x + 6, y + h / 2 - t / 2, w - 12, t ], d: [ x + 6, y + h - t, w - 12, t ], f: [ x, y + 6, t, h / 2 - 10 ], b: [ x + w - t, y + 6, t, h / 2 - 10 ], e: [ x, y + h / 2 + 4, t, h / 2 - 10 ], c: [ x + w - t, y + h / 2 + 4, t, h / 2 - 10 ] }; for ( const s in seg ) { const on = SEG[ ch ]?.includes( s ); g.fillStyle = on ? `rgba(255,${ 40 + 30 * k },16,${ 0.22 + 0.78 * k })` : 'rgba(120,20,10,.13)'; g.fillRect( ...seg[ s ] ); } } ); g.fillStyle = 'rgba(255,190,120,.8)'; g.font = '700 46px Arial, sans-serif'; g.textAlign = 'left'; g.fillText( 'm/z', 392, 112 ); LED.needsUpdate = true; }
	led(); { const e = quad( 1.02, 0.382, ledM, 0, 2.375, HEAD + 0.045 ); e.geometry.setAttribute( 'aRow', new THREE.BufferAttribute( new Float32Array( 4 ).fill( - 2 ), 1 ) ); add( box( 1.10, 0.45, 0.04 ), dark, 0, 2.375, HEAD + 0.02 ); } add( box( 0.13, 0.24, 0.03 ), steel, 1.12, 1.12, HEAD + 0.02 ); const call = glow( [ 1, 0.75, 0.35 ], 0.2 ); add( new THREE.CylinderGeometry( 0.03, 0.03, 0.02, 14 ).rotateX( Math.PI / 2 ), call, 1.12, 1.16, HEAD + 0.04, - 2 );

	// the car: paneling, a rail, and a mirror across the back
	const panel = canvasTex( 256, 256, ( g, w, h ) => { g.fillStyle = '#7a5c3a'; g.fillRect( 0, 0, w, h ); for ( let i = 0; i < 40; i ++ ) { g.fillStyle = `rgba(${ i % 2 ? '50,30,14' : '150,116,74' },.16)`; g.fillRect( 0, ( i * 37 ) % h, w, 2 + i % 6 ); } g.fillStyle = 'rgba(20,12,6,.8)'; g.fillRect( 0, 0, 4, h ); } ); panel.wrapS = THREE.RepeatWrapping; const inside = lit( [ 0.42, 0.40, 0.38 ], { map: panel, grain: 0.3, gloss: 0.15 } ), CX = 1.5, CH = 2.42, F0 = HEAD - 0.10, mz = ( F0 + CAR ) / 2, dz = F0 - CAR;
	for ( const s of [ - 1, 1 ] ) { const g = new THREE.PlaneGeometry( dz, CH ), uv = g.attributes.uv; for ( let i = 0; i < 4; i ++ ) uv.setX( i, uv.getX( i ) * 4 ); add( g, inside, s * CX, CH / 2, mz ).rotation.y = - s * Math.PI / 2; quad( CX - 0.75, CH, inside, s * ( CX + 0.75 ) / 2, CH / 2, F0, Math.PI ); } quad( 1.5, CH - 2.07, inside, 0, ( CH + 2.07 ) / 2, F0, Math.PI ); { const g = new THREE.PlaneGeometry( CX * 2, CH ), uv = g.attributes.uv; for ( let i = 0; i < 4; i ++ ) uv.setX( i, uv.getX( i ) * 5 ); add( g, inside, 0, CH / 2, CAR ); }
	quad( CX * 2, dz, lit( [ 0.30, 0.30, 0.30 ] ), 0, CH, mz, 0, Math.PI / 2 ); const carK = glow( [ 1, 0.96, 0.84 ], 0 ); { const e = quad( 1.5, 0.5, carK, 0, CH - 0.015, mz, 0, Math.PI / 2 ); e.geometry.setAttribute( 'aRow', new THREE.BufferAttribute( new Float32Array( 4 ).fill( - 2 ), 1 ) ); }
	looking( GL.w, GL.h, 0, GL.y, CAR + 0.018, 0, { tint: [ 0.86, 0.90, 0.88 ] } ); add( boxes( [ [ GL.w + 0.10, 0.05, 0.03, 0, GL.y + GL.h / 2 + 0.025, 0 ], [ GL.w + 0.10, 0.05, 0.03, 0, GL.y - GL.h / 2 - 0.025, 0 ], [ 0.05, GL.h, 0.03, - GL.w / 2 - 0.025, GL.y, 0 ], [ 0.05, GL.h, 0.03, GL.w / 2 + 0.025, GL.y, 0 ] ] ), steel, 0, 0, CAR + 0.02 );
	{ const scale = canvasTex( 2048, 96, ( g, w, h ) => { g.fillStyle = '#15110c'; g.fillRect( 0, 0, w, h ); g.fillStyle = '#e8d8ae'; g.font = '700 64px "Arial Narrow", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; for ( let p = 0; p <= 8; p ++ ) { const x = THREE.MathUtils.clamp( ( 8 - p ) / 8 * w, 26, w - 26 ); g.fillRect( x - 2, 0, 4, 16 ); g.fillText( p, x, 58 ); } } ); quad( GL.w, 0.115, lit( [ 0.95, 0.95, 0.95 ], { map: scale, grain: 0.05 } ), 0, GL.y - GL.h / 2 - 0.115, CAR + 0.02 ); }
	add( new THREE.CylinderGeometry( 0.022, 0.022, 2.7, 10 ).rotateZ( Math.PI / 2 ), steel, 0, 0.60, CAR + 0.08 );

	// ---------------------------------------------------------------- the registration card, on the wall by a door

	const card = canvasTex( 256, 340, ( g, w, h ) => { g.fillStyle = '#ece4cf'; g.fillRect( 0, 0, w, h ); g.fillStyle = '#3a1712'; g.font = '700 30px Georgia, serif'; g.textAlign = 'center'; g.fillText( 'REGISTRATION', w / 2, 46 ); g.fillStyle = '#29241d'; g.textAlign = 'left'; g.font = '700 38px Georgia, serif'; [ 'Guests:  2', 'Rooms:  1', 'Name:' ].forEach( ( t, i ) => g.fillText( t, 22, 114 + i * 62 ) ); g.fillRect( 22, 306, w - 44, 4 ); } );
	const form = quad( 0.38, 0.505, lit( [ 0.95, 0.95, 0.95 ], { map: card, grain: 0 } ), - X + 0.012, 1.40, - 42.35, Math.PI / 2 ); form.scale.x = - 1; form.visible = false; // it reads the right way round in the hall where nothing else does

	// two bars of light, for the end
	const bars = [ 0, 1 ].map( () => { const k = { value: 0 }, o = quad( 0.075, 0.42, mat( S.LIT_VERT, S.BAR_FRAG, { uK: k }, { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending } ), 0, 1.88, - 45 ); o.visible = false; o.renderOrder = 3; return { mesh: o, k }; } );

	spare[ 0 ].k.value = 7; U.uFloodP.value.set( 0, 2.36, spare[ 0 ].z ); U.uFloodC.value.setRGB( 1, 0.60, 0.235 ); U.uFlood.value = 15; // the light by the door is on when the tape starts
	const st = { open: 0, to: 0, rate: 1.5, squeak: 0 };
	function live( dt ) {

		doors.forEach( ( d, i ) => { if ( Math.abs( d.a - d.to ) > 0.002 ) { d.a += THREE.MathUtils.clamp( d.to - d.a, - dt * d.rate, dt * d.rate ); setDoor( i ); } } );
		st.open += THREE.MathUtils.clamp( st.to - st.open, - dt / st.rate, dt / st.rate ); const e = st.open * st.open * ( 3 - 2 * st.open ); for ( const l of leaf ) { const x = l.s * ( 0.375 + 0.73 * e ); l.q.mesh.position.x = l.back.position.x = l.q.c.x = x; l.q.mesh.visible = l.back.visible = e < 0.995; l.q.live = e < 0.5; } U.uOpen.value = e;

	}

	return { cars: [], stool: new THREE.Group(), form, wallM: null, silRT: null, live, mirrors, doors, cart, tv, led, spare, pics, lift: st, call: call.uniforms.uK, car: carK.uniforms.uK, cola: colaK.uniforms.uK, exit: exitM.uniforms.uK, bars, head: HEAD, wallX: X, tvAt: new THREE.Vector3( - 3.735, 1.07, TVZ ), view: null, you: true };

}
