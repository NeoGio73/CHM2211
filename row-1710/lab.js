// Tape 5's place: the organic teaching lab, longer than it should be. Benches down both sides, fume hoods along the left wall,
// windows onto the parking lot along the right, and at the far end a demonstration bench and a chalkboard.

import * as THREE from 'three';
import * as S from './shaders.js';
import { TAPE1 } from './chem.js';
import { TAPE2 } from './chem2.js';
import { TAPE3 } from './chem3.js';
import { TAPE4 } from './chem4.js';

export function buildLab( C ) {

	const { T, U, scene, lit, glow, mat, add, box, inst, canvasTex, rowZ } = C, N = T.ROWS.length, X = 5.6, H = 3.2, BACK = 13, HEAD = - 172, ISL = 2.7;
	const quad = ( w, h, m, x, y, z, ry = 0, rx = 0 ) => { const o = add( new THREE.PlaneGeometry( w, h ), m, x, y, z ); o.rotation.set( rx, ry, 0 ); return o; };
	const put = ( parent, geo, m, x = 0, y = 0, z = 0, row ) => { const o = add( geo, m, x, y, z, row ); parent.add( o ); return o; };
	const lit_ = ( o, v ) => { o.geometry.setAttribute( 'aRow', new THREE.BufferAttribute( new Float32Array( o.geometry.attributes.position.count ).fill( v ), 1 ) ); return o; };
	const boxes = list => { const p = [], n = [], uv = [], ix = []; for ( const [ w, h, d, x, y, z ] of list ) { const b = box( w, h, d ).translate( x, y, z ), o = p.length / 3; p.push( ...b.attributes.position.array ); n.push( ...b.attributes.normal.array ); uv.push( ...b.attributes.uv.array ); ix.push( ...[ ...b.index.array ].map( i => i + o ) ); } const g = new THREE.BufferGeometry(); g.setAttribute( 'position', new THREE.Float32BufferAttribute( p, 3 ) ); g.setAttribute( 'normal', new THREE.Float32BufferAttribute( n, 3 ) ); g.setAttribute( 'uv', new THREE.Float32BufferAttribute( uv, 2 ) ); g.setIndex( ix ); return g; };
	let seed = 4.12; const rnd = () => { seed = Math.sin( seed * 127.1 + 3.3 ) * 43758.5453; seed -= Math.floor( seed ); return seed; }, span = ( a, b ) => a + rnd() * ( b - a );
	const epoxy = lit( [ 0.030, 0.031, 0.034 ], { gloss: 0.9, grain: 0.1 } ), cab = lit( [ 0.40, 0.34, 0.25 ], { grain: 0.4 } ), paint = lit( [ 0.52, 0.55, 0.50 ], { grain: 0.3 } ), hoodM = lit( [ 0.46, 0.49, 0.46 ], { grain: 0.35, gloss: 0.2 } ), dark = lit( [ 0.03, 0.03, 0.03 ] ), chrome = lit( [ 0.36, 0.36, 0.37 ], { gloss: 0.9, grain: 0.15 } ), black = lit( [ 0.010, 0.011, 0.012 ], { grain: 0 } );
	const glassy = lit( [ 0.050, 0.060, 0.058 ], { gloss: 1.5, grain: 0, side: THREE.DoubleSide } );

	// ---------------------------------------------------------------- walls and ceiling

	const L = BACK - HEAD, mz = ( BACK + HEAD ) / 2; quad( L, H, paint, - X, H / 2, mz, Math.PI / 2 ); quad( L, H, paint, X, H / 2, mz, - Math.PI / 2 ); quad( X * 2, H, paint, 0, H / 2, HEAD, 0 ); quad( X * 2, H, paint, 0, H / 2, BACK, Math.PI );
	const tile = canvasTex( 256, 256, ( g, w, h ) => { g.fillStyle = '#c9c9bd'; g.fillRect( 0, 0, w, h ); for ( let i = 0; i < 1100; i ++ ) { g.fillStyle = `rgba(60,62,54,${ 0.08 + ( i % 5 ) * 0.05 })`; g.fillRect( ( i * 89.3 ) % w, ( i * 53.7 ) % h, 2, 2 ); } g.fillStyle = 'rgba(120,86,44,.20)'; g.beginPath(); g.ellipse( 180, 70, 44, 30, 0.4, 0, 7 ); g.fill(); g.strokeStyle = '#8b8c82'; g.lineWidth = 7; g.strokeRect( 0, 0, w, h ); } ); tile.wrapS = tile.wrapT = THREE.RepeatWrapping;
	{ const g = new THREE.PlaneGeometry( X * 2, L ), uv = g.attributes.uv; for ( let i = 0; i < 4; i ++ ) uv.setXY( i, uv.getX( i ) * X * 2 / 0.61, uv.getY( i ) * L / 0.61 ); add( g, lit( [ 0.50, 0.52, 0.48 ], { map: tile, grain: 0.4 } ), 0, H, mz ).rotation.x = Math.PI / 2; }

	// ---------------------------------------------------------------- two long lights for each wavenumber, and a sign hung between them

	inst( box( 1.36, 0.09, 0.42 ), paint, N * 2, ( d, i ) => d.position.set( i & 1 ? 2.6 : - 2.6, H - 0.045, rowZ( i >> 1 ) ) );
	inst( new THREE.PlaneGeometry( 1.26, 0.32 ).rotateX( Math.PI / 2 ), glow( [ 1, 1, 1 ], 4.2 ), N * 2, ( d, i ) => d.position.set( i & 1 ? 2.6 : - 2.6, H - 0.095, rowZ( i >> 1 ) ), i => i >> 1 );
	{ const signs = canvasTex( 256, 128 * N, ( g, w ) => { T.ROWS.forEach( ( v, i ) => { g.fillStyle = '#e8e6d6'; g.fillRect( 0, 128 * i, w, 128 ); g.strokeStyle = '#1d3b2e'; g.lineWidth = 7; g.strokeRect( 7, 128 * i + 7, w - 14, 114 ); g.fillStyle = '#16241d'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 76px "Arial Narrow", Arial, sans-serif'; g.fillText( v, w / 2, 128 * i + 53 ); g.font = '600 26px Arial, sans-serif'; g.fillText( 'cm⁻¹', w / 2, 128 * i + 101 ); } ); } ), m = lit( [ 0.9, 0.9, 0.9 ], { map: signs, grain: 0.1, retro: true } );
		for ( let i = 0; i < N; i ++ ) for ( const s of [ - 1, 1 ] ) { const g = new THREE.PlaneGeometry( 0.66, 0.33 ), uv = g.attributes.uv; for ( let k = 0; k < 4; k ++ ) uv.setY( k, 1 - ( i + 1 - uv.getY( k ) ) / N ); add( g, m, s * 1.55, 2.46, rowZ( i ) + 0.02 ); add( boxes( [ [ 0.68, 0.35, 0.02, 0, 0, 0 ], [ 0.012, 0.56, 0.012, - 0.26, 0.45, 0 ], [ 0.012, 0.56, 0.012, 0.26, 0.45, 0 ] ] ), chrome, s * 1.55, 2.46, rowZ( i ) ); } }

	// ---------------------------------------------------------------- benches. The shelves are left off where you need to see a hood

	const hoodBays = [ 4, 6, 8, 10, 12 ], bays = []; for ( let r = - 1; r < N - 1; r ++ ) for ( const s of [ - 1, 1 ] ) bays.push( { s, r, z: rowZ( r ) - 4.5, shelf: ! ( s < 0 && hoodBays.includes( r ) ) } );
	const base = [], tops = [], shelves = [], drawers = []; for ( const b of bays ) { const x = b.s * ISL; base.push( [ 1.36, 0.84, 6.5, x, 0.46, b.z ] ); tops.push( [ 1.52, 0.045, 6.7, x, 0.925, b.z ] ); for ( let k = 0; k < 6; k ++ ) for ( const e of [ - 1, 1 ] ) { drawers.push( [ 0.02, 0.17, 0.96, x + e * 0.685, 0.76, b.z - 2.65 + k * 1.06 ] ); drawers.push( [ 0.02, 0.50, 0.96, x + e * 0.685, 0.38, b.z - 2.65 + k * 1.06 ] ); }
		if ( b.shelf ) { for ( const y of [ 1.27, 1.56 ] ) shelves.push( [ 0.30, 0.025, 5.8, x, y, b.z ] ); for ( const e of [ - 2.9, - 0.97, 0.97, 2.9 ] ) shelves.push( [ 0.30, 0.62, 0.03, x, 1.26, b.z + e ] ); } }
	add( boxes( base ), lit( [ 0.07, 0.065, 0.055 ] ) ); add( boxes( tops ), epoxy ); add( boxes( shelves ), cab ); add( boxes( drawers ), cab ); inst( new THREE.CylinderGeometry( 0.011, 0.011, 0.11, 6 ).rotateX( Math.PI / 2 ), chrome, drawers.length, ( d, i ) => { const q = drawers[ i ]; d.position.set( q[ 3 ] + Math.sign( q[ 3 ] - Math.sign( q[ 3 ] ) * ISL ) * 0.03, q[ 4 ] + ( q[ 1 ] > 0.3 ? 0.17 : 0 ), q[ 5 ] ); } );
	// bottles: amber, clear, white, each with a cap
	const shelfBays = bays.filter( b => b.shelf ), B = []; for ( const b of shelfBays ) for ( const y of [ 1.283, 1.573 ] ) for ( let k = 0; k < 11; k ++ ) if ( rnd() < 0.80 ) B.push( { x: b.s * ISL + span( - 0.05, 0.05 ), y, z: b.z - 2.65 + k * 0.53 + span( - 0.14, 0.14 ), r: span( 0.035, 0.062 ), h: span( 0.11, 0.21 ), c: [ [ 0.34, 0.115, 0.018 ], [ 0.12, 0.16, 0.15 ], [ 0.60, 0.60, 0.55 ], [ 0.26, 0.080, 0.012 ] ][ rnd() * 4 | 0 ] } );
	const colored = ( geo, m, list, place ) => { geo.setAttribute( 'aCol', new THREE.InstancedBufferAttribute( new Float32Array( list.flatMap( q => q.c ) ), 3 ) ); return inst( geo, m, list.length, place ); };
	colored( new THREE.CylinderGeometry( 1, 1, 1, 12 ).translate( 0, 0.5, 0 ), lit( [ 1, 1, 1 ], { gloss: 0.9, grain: 0.05, cols: true } ), B, ( d, i ) => { const q = B[ i ]; d.position.set( q.x, q.y, q.z ); d.scale.set( q.r, q.h, q.r ); } );
	inst( new THREE.CylinderGeometry( 1, 1, 1, 10 ).translate( 0, 0.5, 0 ), dark, B.length, ( d, i ) => { const q = B[ i ]; d.position.set( q.x, q.y + q.h, q.z ); d.scale.set( q.r * 0.55, 0.045, q.r * 0.55 ); } );
	inst( new THREE.CylinderGeometry( 1.02, 1.02, 0.30, 12, 1, true ).translate( 0, 0.40, 0 ), lit( [ 0.50, 0.49, 0.44 ], { grain: 0.3 } ), B.length, ( d, i ) => { const q = B[ i ]; d.position.set( q.x, q.y, q.z ); d.scale.set( q.r, q.h, q.r ); } );
	// glassware on the benches: flasks, beakers, ring stands with separatory funnels
	const lathe = pts => new THREE.LatheGeometry( pts.map( ( [ r, y ] ) => new THREE.Vector2( r, y ) ), 16 ), spots = []; for ( const b of bays ) for ( let k = 0; k < 6; k ++ ) spots.push( { x: b.s * ( ISL + ( rnd() < 0.6 ? - 0.52 : 0.52 ) ) , z: b.z - 2.7 + k * 1.05 + span( - 0.2, 0.2 ), k: rnd(), s: b.s } );
	const some = ( a, b ) => spots.filter( q => q.k >= a && q.k < b ), stand = ( geo, m, list, y = 0.948, j = 0 ) => list.length && inst( geo, m, list.length, ( d, i ) => { d.position.set( list[ i ].x + j * 0.13, y, list[ i ].z + j * 0.06 ); d.rotation.y = i * 2.4; } );
	stand( lathe( [ [ 0, 0 ], [ 0.075, 0 ], [ 0.078, 0.02 ], [ 0.026, 0.125 ], [ 0.026, 0.165 ], [ 0.034, 0.17 ] ] ), glassy, some( 0, 0.36 ) ); stand( lathe( [ [ 0, 0 ], [ 0.052, 0 ], [ 0.055, 0.015 ], [ 0.055, 0.135 ], [ 0.061, 0.14 ] ] ), glassy, some( 0.2, 0.55 ), 0.948, 1 );
	stand( boxes( [ [ 0.15, 0.015, 0.24, 0, 0.008, 0.06 ], [ 0.014, 0.62, 0.014, 0, 0.31, 0 ], [ 0.014, 0.014, 0.15, 0, 0.40, 0.07 ] ] ), dark, some( 0.55, 0.80 ) ); inst( lathe( [ [ 0.005, - 0.13 ], [ 0.007, 0 ], [ 0.012, 0.02 ], [ 0.050, 0.09 ], [ 0.055, 0.15 ], [ 0.040, 0.20 ], [ 0.014, 0.225 ], [ 0.018, 0.25 ] ] ), glassy, some( 0.55, 0.80 ).length, ( d, i ) => { const q = some( 0.55, 0.80 )[ i ], a = i * 2.4; d.position.set( q.x + Math.sin( a ) * 0.145, 1.29, q.z + Math.cos( a ) * 0.145 ); } );
	// gooseneck faucets at the aisle end of every bench
	inst( new THREE.TorusGeometry( 0.085, 0.011, 7, 16, Math.PI ).translate( 0, 0.20, 0 ), chrome, bays.length, ( d, i ) => d.position.set( bays[ i ].s * ISL, 0.95, bays[ i ].z + 3.12 ) ); inst( new THREE.CylinderGeometry( 0.013, 0.02, 0.20, 9 ).translate( - 0.085, 0.10, 0 ), chrome, bays.length, ( d, i ) => d.position.set( bays[ i ].s * ISL, 0.95, bays[ i ].z + 3.12 ) );

	// ---------------------------------------------------------------- stools. They can move

	const stools = []; for ( const b of bays ) for ( const k of [ - 1.7, 1.5 ] ) if ( b.r >= 0 ) stools.push( { x: b.s * 1.70, z: b.z + k + span( - 0.4, 0.4 ), a: rnd() * 6, y: 0, tilt: 0 } ); for ( const q of stools ) q.home = { ...q };
	const SG = boxes( [ [ 0.028, 0.60, 0.028, - 0.12, 0.30, - 0.12 ], [ 0.028, 0.60, 0.028, 0.12, 0.30, - 0.12 ], [ 0.028, 0.60, 0.028, - 0.12, 0.30, 0.12 ], [ 0.028, 0.60, 0.028, 0.12, 0.30, 0.12 ], [ 0.26, 0.02, 0.02, 0, 0.22, - 0.12 ], [ 0.26, 0.02, 0.02, 0, 0.22, 0.12 ], [ 0.02, 0.02, 0.26, - 0.12, 0.30, 0 ], [ 0.02, 0.02, 0.26, 0.12, 0.30, 0 ] ] ), stoolA = inst( SG, dark, stools.length, () => {} ), stoolB = inst( new THREE.CylinderGeometry( 0.17, 0.165, 0.045, 20 ).translate( 0, 0.62, 0 ), lit( [ 0.30, 0.19, 0.10 ], { gloss: 0.4, grain: 0.4 } ), stools.length, () => {} ), D = new THREE.Object3D();
	function setStools() { stools.forEach( ( q, i ) => { D.position.set( q.x, q.y, q.z ); D.rotation.set( q.tilt, q.a, 0 ); D.updateMatrix(); stoolA.setMatrixAt( i, D.matrix ); stoolB.setMatrixAt( i, D.matrix ); } ); stoolA.instanceMatrix.needsUpdate = stoolB.instanceMatrix.needsUpdate = true; } setStools();

	// ---------------------------------------------------------------- fume hoods

	const hz = []; for ( let r = - 1; r < N - 1; r ++ ) hz.push( rowZ( r ) - 4.5 ); const HX = - X + 0.44, body = [], inner = [];
	for ( const z of hz ) { body.push( [ 0.88, 0.92, 2.7, HX, 0.46, z ], [ 0.88, 1.12, 0.12, HX, 1.48, z - 1.29 ], [ 0.88, 1.12, 0.12, HX, 1.48, z + 1.29 ], [ 0.88, 0.78, 2.7, HX, 2.43, z ] ); inner.push( [ 0.04, 1.12, 2.46, - X + 0.05, 1.48, z ] ); }
	add( boxes( body ), hoodM ); add( boxes( inner ), lit( [ 0.30, 0.31, 0.29 ], { grain: 0.5 } ) );
	const sashY = hz.map( () => 1.48 ), sash = inst( new THREE.PlaneGeometry( 2.46, 1.10 ).rotateY( Math.PI / 2 ), mat( S.LIT_VERT, S.SASH_FRAG, {}, { transparent: true, depthWrite: false } ), hz.length, ( d, i ) => d.position.set( - X + 0.90, 1.48, hz[ i ] ) ), bar = inst( box( 0.05, 0.05, 2.46 ), chrome, hz.length, ( d, i ) => d.position.set( - X + 0.90, 0.955, hz[ i ] ) ); sash.renderOrder = 2;
	function setSash( i, open ) { sashY[ i ] = open; D.rotation.set( 0, 0, 0 ); D.position.set( - X + 0.90, 1.48 + open * 0.86, hz[ i ] ); D.updateMatrix(); sash.setMatrixAt( i, D.matrix ); D.position.y = 0.955 + open * 0.86; D.updateMatrix(); bar.setMatrixAt( i, D.matrix ); sash.instanceMatrix.needsUpdate = bar.instanceMatrix.needsUpdate = true; }
	const hoods = hoodBays.map( r => { const k = glow( [ 0.86, 1, 0.92 ], 0 ); lit_( quad( 0.20, 1.7, k, - X + 0.50, 2.035, rowZ( r ) - 4.5, 0, Math.PI / 2 ), - 2 ); return { k: k.uniforms.uK, z: rowZ( r ) - 4.5, i: r + 1, x: - X + 0.46 }; } );
	// the tag on the empty one
	const tagT = canvasTex( 320, 200, ( g, w, h ) => { g.fillStyle = '#e9d9a4'; g.fillRect( 0, 0, w, h ); g.fillStyle = '#8c1c10'; g.fillRect( 0, 0, w, 44 ); g.fillStyle = '#fff'; g.font = '700 34px "Arial Narrow", Arial, sans-serif'; g.textAlign = 'center'; g.fillText( 'UNKNOWN', w / 2, 34 ); g.fillStyle = '#20180c'; g.font = '700 78px "Arial Narrow", Arial, sans-serif'; g.fillText( 'C₉H₁₀O₂', w / 2, 132 ); g.font = '26px Arial, sans-serif'; g.fillText( 'Name:  ______________', w / 2, 178 ); } ), tag = quad( 0.44, 0.275, lit( [ 0.95, 0.95, 0.95 ], { map: tagT, grain: 0 } ), - X + 0.915, 2.24, hoods[ 4 ].z, Math.PI / 2 );

	// ---------------------------------------------------------------- what is in the other four

	const COL = { C: [ 0.10, 0.10, 0.11 ], H: [ 0.86, 0.86, 0.84 ], O: [ 0.80, 0.05, 0.04 ], N: [ 0.05, 0.13, 0.62 ], Br: [ 0.42, 0.07, 0.03 ] }, RAD = { C: 0.27, H: 0.17, O: 0.25, N: 0.26, Br: 0.40 }, Y = new THREE.Vector3( 0, 1, 0 );
	function statue( M, height, mirror = 1 ) {

		const P = M.xyz.map( p => new THREE.Vector3( p[ 0 ], p[ 1 ], p[ 2 ] * mirror ) ), lo = Math.min( ...P.map( ( p, i ) => p.y - RAD[ M.el[ i ] ] ) ), hi = Math.max( ...P.map( ( p, i ) => p.y + RAD[ M.el[ i ] ] ) ), k = height / ( hi - lo ), g = new THREE.Group(), reveal = { value: 0 }, m = mat( S.LIT_VERT, S.VISITOR_FRAG, { uReveal: reveal, uSil: { value: 0 } }, { defines: { STATUE: 1 } } ), paint = ( geo, list ) => { geo.setAttribute( 'aCol', new THREE.InstancedBufferAttribute( new Float32Array( list.flat() ), 3 ) ); return geo; };
		const balls = inst( paint( new THREE.SphereGeometry( 1, 18, 12 ), M.el.map( e => COL[ e ] ) ), m, P.length, ( d, i ) => { d.position.set( P[ i ].x * k, ( P[ i ].y - lo ) * k, P[ i ].z * k ); d.scale.setScalar( RAD[ M.el[ i ] ] * k ); } ), rods = [];
		for ( const [ a, b, n ] of M.bonds ) for ( const o of n === 2 ? [ - 1, 1 ] : [ 0 ] ) rods.push( [ a, b, o ] ); const dir = new THREE.Vector3(), q = new THREE.Vector3(), X_ = new THREE.Vector3( 1, 0, 0 );
		const sticks = inst( paint( new THREE.CylinderGeometry( 1, 1, 1, 8 ), rods.map( () => [ 0.30, 0.30, 0.32 ] ) ), m, rods.length, ( d, i ) => { const [ a, b, o ] = rods[ i ]; dir.subVectors( P[ b ], P[ a ] ); const L = dir.length(); dir.normalize(); d.position.addVectors( P[ a ], P[ b ] ).multiplyScalar( 0.5 ); if ( o ) d.position.add( q.crossVectors( dir, X_ ).normalize().multiplyScalar( 0.10 * o ) ); d.position.y -= lo; d.position.multiplyScalar( k ); d.quaternion.setFromUnitVectors( Y, dir ); d.scale.set( ( o ? 0.055 : 0.085 ) * k, L * k, ( o ? 0.055 : 0.085 ) * k ); } );
		g.add( balls, sticks ); scene.add( g ); return { group: g, reveal, h: height };

	}
	const old = [ statue( TAPE1.MOL, 1.02 ), statue( TAPE2.MOL, 1.0 ), statue( TAPE3.MOL, 0.95 ), statue( TAPE4.MOL, 0.98 ), statue( TAPE4.MOL, 0.98, - 1 ) ];
	const inHoods = () => { [ 0, 1, 2, 3, 3 ].forEach( ( h, i ) => { old[ i ].group.position.set( hoods[ h ].x, 0.93, hoods[ h ].z + ( i === 3 ? - 0.48 : i === 4 ? 0.48 : 0 ) ); old[ i ].group.rotation.y = 0; old[ i ].group.scale.setScalar( 1 ); old[ i ].reveal.value = 0; } ); }; inHoods();

	// ---------------------------------------------------------------- windows. You can see the lot from here

	const out = canvasTex( 512, 288, ( g, w, h ) => { const q = g.createLinearGradient( 0, 0, 0, h ); q.addColorStop( 0, '#040405' ); q.addColorStop( 0.55, '#1c0e07' ); q.addColorStop( 0.75, '#2a1509' ); q.addColorStop( 1, '#0b0604' ); g.fillStyle = q; g.fillRect( 0, 0, w, h );
		for ( let r = 5; r >= 0; r -- ) { const k = 1 / ( 1 + r * 0.62 ), x = 70 + ( 1 - k ) * 520, y = 176 - 132 * k, b = 196 + 58 * k, R = 62 * k, p = g.createRadialGradient( x, b, 1, x, b, R * 1.9 ); p.addColorStop( 0, `rgba(255,150,60,${ 0.40 * k + 0.1 })` ); p.addColorStop( 1, 'rgba(255,120,30,0)' ); g.save(); g.translate( 0, b * 0.72 ); g.scale( 1, 0.28 ); g.fillStyle = p; g.translate( 0, 0 ); g.fillRect( x - R * 2, b - R * 2, R * 4, R * 4 ); g.restore(); g.fillStyle = '#080505'; g.fillRect( x - 3 * k, y, 6 * k, b - y ); g.fillRect( x - 3 * k, y, 26 * k, 4 * k ); const lx = x + 22 * k, l = g.createRadialGradient( lx, y + 4, 1, lx, y + 4, R ); l.addColorStop( 0, 'rgba(255,214,140,1)' ); l.addColorStop( 0.10, 'rgba(255,150,50,.85)' ); l.addColorStop( 1, 'rgba(255,110,20,0)' ); g.fillStyle = l; g.fillRect( lx - R, y - R, R * 2, R * 2 ); }
		g.fillStyle = 'rgba(9,8,8,.96)'; for ( let i = 1; i < 3; i ++ ) g.fillRect( i * w / 3 - 5, 0, 10, h ); g.fillRect( 0, h * 0.46 - 4, w, 8 ); } ), outK = glow( [ 1, 1, 1 ], 0.8, out );
	for ( const r of [ 1, 3, 5, 7, 9, 11, 13 ] ) { lit_( quad( 2.6, 1.45, outK, X - 0.02, 1.95, rowZ( r ) - 4.5, - Math.PI / 2 ), - 2 ); add( boxes( [ [ 0.10, 0.08, 2.8, 0, 0.76, 0 ], [ 0.16, 0.06, 2.8, 0, - 0.76, 0 ], [ 0.10, 1.5, 0.08, 0, 0, 1.36 ], [ 0.10, 1.5, 0.08, 0, 0, - 1.36 ] ] ), paint, X - 0.05, 1.95, rowZ( r ) - 4.5 ); }

	// ---------------------------------------------------------------- the doors you came in by

	add( boxes( [ [ 0.92, 2.1, 0.05, - 0.48, 1.05, 0 ], [ 0.92, 2.1, 0.05, 0.48, 1.05, 0 ] ] ), cab, 0, 0, BACK - 0.03 ); { const e = canvasTex( 256, 128, ( g, w, h ) => { g.fillStyle = '#160202'; g.fillRect( 0, 0, w, h ); g.fillStyle = '#fff'; g.font = '700 104px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText( 'EXIT', w / 2, h / 2 + 6 ); } ); lit_( quad( 0.62, 0.31, glow( [ 1, 0.055, 0.03 ], 26, e ), 0, 2.46, BACK - 0.13, Math.PI ), - 2 ); add( box( 0.68, 0.36, 0.09 ), dark, 0, 2.46, BACK - 0.07 ); }

	// ---------------------------------------------------------------- the demonstration bench: a ruler in ppm, and three gas burners

	const GL = T.glass, BZ = - 168, BY = 0.97, BX = 0.55; add( box( 3.9, 0.92, 0.80 ), cab, BX, 0.46, BZ ); const parts = {}; add( box( 4.05, 0.05, 0.95 ), epoxy, BX, 0.945, BZ );
	{ const t = canvasTex( 2048, 96, ( g, w, h ) => { g.fillStyle = '#d8c37a'; g.fillRect( 0, 0, w, h ); g.fillStyle = '#1b1408'; g.font = '700 60px "Arial Narrow", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; for ( let p = 0; p <= 80; p ++ ) { const x = THREE.MathUtils.clamp( ( 80 - p ) / 80 * w, 3, w - 3 ); g.fillRect( x - 2, 0, p % 10 ? 2 : 5, p % 10 ? ( p % 5 ? 14 : 22 ) : 32 ); if ( p % 10 === 0 ) g.fillText( p / 10, THREE.MathUtils.clamp( x, 26, w - 26 ), 64 ); } } ), r = quad( GL.w, 0.165, lit( [ 0.95, 0.95, 0.95 ], { map: t, grain: 0.1 } ), BX, BY + 0.05, BZ + 0.44, 0, - 0.75 ); r.renderOrder = 1; parts.ruler = r; }
	const bx = ppm => BX + ( GL.max / 2 - ppm ) * GL.w / GL.max, digit = k => canvasTex( 128, 96, ( g, w, h ) => { g.fillStyle = '#efeadb'; g.fillRect( 0, 0, w, h ); g.strokeStyle = '#8c1c10'; g.lineWidth = 6; g.strokeRect( 3, 3, w - 6, h - 6 ); g.fillStyle = '#1b1408'; g.font = '700 66px "Arial Narrow", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText( `${ k } H`, w / 2, h / 2 + 4 ); } );
	const burners = [ 5, 2, 3 ].map( ( n, i ) => { const g = new THREE.Group(); scene.add( g ); g.position.set( bx( [ 7.35, 5.11, 2.11 ][ i ] ), BY, BZ + 0.10 ); put( g, new THREE.CylinderGeometry( 0.045, 0.052, 0.022, 18 ), dark, 0, 0.011, 0 ); put( g, new THREE.CylinderGeometry( 0.013, 0.015, 0.125, 12 ), chrome, 0, 0.08, 0 ); put( g, new THREE.CylinderGeometry( 0.020, 0.020, 0.022, 12 ), dark, 0, 0.045, 0 );
		const k = { value: 0 }, f = put( g, new THREE.PlaneGeometry( 0.17, 1 ), mat( S.FLAME_VERT, S.FLAME_FRAG, { uK: k }, { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending } ), 0, 0.142, 0 ); f.frustumCulled = false; f.renderOrder = 3; const c = put( g, new THREE.PlaneGeometry( 0.115, 0.086 ), lit( [ 0.95, 0.95, 0.95 ], { map: digit( n ), grain: 0 } ), 0, 0.045, 0.085 ); c.rotation.x = - 0.25; return { group: g, k, H: n, card: c, tall: 0.09 * n }; } );

	// ---------------------------------------------------------------- the chalkboard, and a clock that stopped

	const BW = 5.0, BH = 1.36, CX = - 0.1, CY = 1.76, chalk = canvasTex( 2048, 557, ( g, w, h ) => { g.fillStyle = '#14231c'; g.fillRect( 0, 0, w, h ); } ), cg = chalk.userData.g; quad( BW, BH, lit( [ 0.95, 0.95, 0.95 ], { map: chalk, grain: 0.05 } ), CX, CY, HEAD + 0.05 ); add( boxes( [ [ BW + 0.14, 0.07, 0.05, 0, BH / 2 + 0.03, 0 ], [ BW + 0.14, 0.05, 0.12, 0, - BH / 2 - 0.02, 0.03 ], [ 0.07, BH, 0.05, - BW / 2 - 0.03, 0, 0 ], [ 0.07, BH, 0.05, BW / 2 + 0.03, 0, 0 ] ] ), cab, CX, CY, HEAD + 0.04 );
	const stick = add( new THREE.CylinderGeometry( 0.010, 0.010, 0.07, 8 ).rotateX( 0.9 ), lit( [ 0.9, 0.9, 0.86 ], { grain: 0 } ), - 1.2, CY - BH / 2 + 0.03, HEAD + 0.12 ), pen = ( x, y ) => stick.position.set( CX + ( x / 2048 - 0.5 ) * BW, CY + ( 0.5 - y / 557 ) * BH, HEAD + 0.09 );
	const dust = ( x, y, r ) => { for ( let i = 0; i < 4; i ++ ) { cg.fillStyle = `rgba(20,35,28,${ 0.25 + 0.3 * rnd() })`; cg.fillRect( x + span( - r, r ), y + span( - r, r ), 1.6, 1.6 ); } };
	const board = {
		tex: chalk, wipe( x0 = 0, x1 = 2048 ) { cg.fillStyle = '#14231c'; cg.fillRect( x0, 0, x1 - x0, 557 ); for ( let i = 0; i < 40; i ++ ) { cg.strokeStyle = `rgba(150,170,158,${ 0.012 + 0.02 * rnd() })`; cg.lineWidth = span( 20, 60 ); cg.beginPath(); const y = span( 0, 557 ); cg.moveTo( x0 + span( 0, 200 ), y ); cg.lineTo( x1 - span( 0, 200 ), y + span( - 60, 60 ) ); cg.stroke(); } chalk.needsUpdate = true; },
		line( x0, y0, x1, y1, w = 9 ) { cg.strokeStyle = 'rgba(236,240,232,.90)'; cg.lineCap = 'round'; const n = Math.max( 2, Math.hypot( x1 - x0, y1 - y0 ) / 7 | 0 ); for ( let i = 0; i < n; i ++ ) { const a = i / n, b = ( i + 1 ) / n; cg.lineWidth = w * span( 0.75, 1.1 ); cg.beginPath(); cg.moveTo( x0 + ( x1 - x0 ) * a + span( - 1, 1 ), y0 + ( y1 - y0 ) * a + span( - 1, 1 ) ); cg.lineTo( x0 + ( x1 - x0 ) * b + span( - 1, 1 ), y0 + ( y1 - y0 ) * b + span( - 1, 1 ) ); cg.stroke(); dust( x0 + ( x1 - x0 ) * b, y0 + ( y1 - y0 ) * b, w * 0.6 ); } pen( x1, y1 ); chalk.needsUpdate = true; },
		text( t, x, y, px = 60, align = 'center' ) { cg.save(); cg.translate( x, y ); cg.rotate( span( - 0.02, 0.02 ) ); cg.font = `${ px }px "Permanent Marker", "Comic Sans MS", cursive`; cg.textAlign = align; cg.fillStyle = 'rgba(236,240,232,.92)'; cg.fillText( t, 0, 0 ); const w = cg.measureText( t ).width; cg.restore(); for ( let i = 0; i < w / 3; i ++ ) dust( x + ( align === 'center' ? - w / 2 : 0 ) + rnd() * w, y - px * 0.35, px * 0.35 ); pen( x + ( align === 'center' ? w / 2 : w ), y ); chalk.needsUpdate = true; },
		// one mass spectrum on each half
		x: ( side, mz ) => 90 + side * 1024 + ( mz - 25 ) / 140 * 850, base: 455, top: 120
	}; board.wipe();
	{ const t = canvasTex( 128, 128, ( g, w ) => { g.fillStyle = '#e8e6d8'; g.beginPath(); g.arc( 64, 64, 62, 0, 7 ); g.fill(); g.strokeStyle = '#15151a'; g.lineWidth = 4; for ( let i = 0; i < 12; i ++ ) { const a = i / 12 * 6.283; g.beginPath(); g.moveTo( 64 + Math.sin( a ) * 48, 64 - Math.cos( a ) * 48 ); g.lineTo( 64 + Math.sin( a ) * 57, 64 - Math.cos( a ) * 57 ); g.stroke(); } const hand = ( a, l, w ) => { g.lineWidth = w; g.beginPath(); g.moveTo( 64, 64 ); g.lineTo( 64 + Math.sin( a ) * l, 64 - Math.cos( a ) * l ); g.stroke(); }; hand( ( 4 + 12 / 60 ) / 12 * 6.283, 30, 7 ); hand( 12 / 60 * 6.283, 46, 4 ); } ); const o = add( new THREE.CircleGeometry( 0.19, 28 ), lit( [ 0.95, 0.95, 0.95 ], { map: t, grain: 0 } ), 2.9, 2.55, HEAD + 0.06 ); add( new THREE.TorusGeometry( 0.195, 0.018, 8, 28 ), dark, 2.9, 2.55, HEAD + 0.06 ); }
	// a periodic table, too far off to read
	quad( 1.7, 0.98, lit( [ 0.9, 0.9, 0.9 ], { map: canvasTex( 512, 296, ( g, w, h ) => { g.fillStyle = '#e9e7da'; g.fillRect( 0, 0, w, h ); const rows = [ [ 0, 17 ], [ 0, 1, 12, 13, 14, 15, 16, 17 ], [ 0, 1, 12, 13, 14, 15, 16, 17 ], ...Array( 4 ).fill( [ ...Array( 18 ).keys() ] ) ]; rows.forEach( ( r, y ) => r.forEach( x => { g.fillStyle = x < 2 ? '#c8765a' : x < 12 ? '#b8a35c' : x === 17 ? '#8d7fb0' : '#6f9e8c'; g.fillRect( 26 + x * 25.6, 22 + y * 28, 23, 25 ); } ) ); for ( let y = 0; y < 2; y ++ ) for ( let x = 0; x < 15; x ++ ) { g.fillStyle = '#9aa7b8'; g.fillRect( 80 + x * 25.6, 228 + y * 28, 23, 25 ); } } ), grain: 0.1 } ), 4.1, 1.75, HEAD + 0.05 );
	// a lamp over the bench, with no number
	const spareM = glow( [ 0.86, 1, 0.92 ], 0 ); add( box( 1.36, 0.09, 0.42 ), paint, 0, H - 0.045, - 169.7 ); lit_( quad( 1.26, 0.32, spareM, 0, H - 0.095, - 169.7, 0, Math.PI / 2 ), - 2 );

	// ---------------------------------------------------------------- name cards, for the end

	const names = [ '2-Bromopropanoic acid', '4′-Methylacetophenone', '3-Methyl-3-pentanol', '1-Phenylethylamine', '1-Phenylethylamine', 'Benzyl acetate', 'Methyl phenylacetate' ].map( t => { const o = quad( 0.40, 0.10, lit( [ 0.95, 0.95, 0.95 ], { map: canvasTex( 512, 128, ( g, w, h ) => { g.fillStyle = '#f0ecdf'; g.fillRect( 0, 0, w, h ); g.fillStyle = '#1b1408'; let px = 58; do { g.font = `700 ${ px }px "Arial Narrow", Arial, sans-serif`; px -= 2; } while ( g.measureText( t ).width > w - 24 ); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText( t, w / 2, h / 2 + 3 ); } ), grain: 0 } ), 0, - 5, 0 ); o.rotation.x = - 0.35; o.visible = false; return o; } );

	function live( dt, t ) { for ( const b of burners ) b.group.children[ 3 ].visible = b.k.value > 0.004; }

	return { cars: [], stool: new THREE.Group(), form: new THREE.Object3D(), wallM: null, silRT: null, live, stools, setStools, hoods, setSash, tag, old, inHoods, burners, bx, board, stick, spare: spareM.uniforms.uK, names, ruler: parts.ruler, head: HEAD, bench: { x: BX, y: BY, z: BZ }, window: outK.uniforms.uK };

}
