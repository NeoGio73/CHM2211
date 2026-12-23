// Tape 2's place: a two-lane road through Florida pine woods, a weigh station, and a trailer parked across the road.

import * as THREE from 'three';
import * as S from './shaders.js';
import { makeCar } from './cars.js';

export function buildRoad( C ) {

	const { T, scene, lit, glow, add, box, inst, canvasTex, rowZ, addSigns, steel, conc } = C, F = S.FRONT_Z, N = T.ROWS.length, GL = T.glass;
	let seed = 20.17; const rnd = () => { seed = Math.sin( seed * 127.1 + 3.3 ) * 43758.5453; seed -= Math.floor( seed ); return seed; }, span = ( a, b ) => a + rnd() * ( b - a ); // the same woods every night
	const text = ( w, h, draw ) => canvasTex( w, h, ( g ) => { g.textAlign = 'center'; g.textBaseline = 'middle'; draw( g, w, h ); } );
	const put = ( parent, geo, m, x = 0, y = 0, z = 0, row ) => { const o = add( geo, m, x, y, z, row ); parent.add( o ); return o; };

	// several boxes as one mesh: [ w, h, d, x, y, z ]
	const boxes = list => { const p = [], n = [], uv = [], ix = []; for ( const [ w, h, d, x, y, z ] of list ) { const b = box( w, h, d ).translate( x, y, z ), o = p.length / 3; p.push( ...b.attributes.position.array ); n.push( ...b.attributes.normal.array ); uv.push( ...b.attributes.uv.array ); ix.push( ...[ ...b.index.array ].map( i => i + o ) ); } const g = new THREE.BufferGeometry(); g.setAttribute( 'position', new THREE.Float32BufferAttribute( p, 3 ) ); g.setAttribute( 'normal', new THREE.Float32BufferAttribute( n, 3 ) ); g.setAttribute( 'uv', new THREE.Float32BufferAttribute( uv, 2 ) ); g.setIndex( ix ); return g; };

	// ---------------------------------------------------------------- wooden light poles, one pair per wavenumber

	const wood = lit( [ 0.20, 0.15, 0.11 ], { grain: 0.8 } ), side = i => i & 1 ? 1 : - 1, rz = i => rowZ( i >> 1 );
	inst( new THREE.CylinderGeometry( 0.10, 0.15, 9.8, 8 ), wood, N * 2, ( d, i ) => { d.position.set( side( i ) * 7.1, 4.9, rz( i ) ); d.rotation.z = Math.sin( i * 12.9 ) * 0.018; } );
	inst( new THREE.CylinderGeometry( 0.032, 0.032, 2.0, 6 ).rotateZ( Math.PI / 2 ), steel, N * 2, ( d, i ) => { d.position.set( side( i ) * 6.15, S.LAMP_H + 0.24, rz( i ) ); d.rotation.z = side( i ) * - 0.10; } );
	inst( box( 0.80, 0.14, 0.34 ), steel, N * 2, ( d, i ) => d.position.set( side( i ) * 5.2, S.LAMP_H + 0.14, rz( i ) ) );
	inst( box( 0.62, 0.08, 0.27 ), glow( [ 1, 1, 1 ], 26 ), N * 2, ( d, i ) => d.position.set( side( i ) * 5.2, S.LAMP_H + 0.05, rz( i ) ), i => i >> 1 );
	inst( box( 1.5, 0.09, 0.09 ), wood, N * 2, ( d, i ) => d.position.set( side( i ) * 7.1, 9.35, rz( i ) ) );
	for ( const x of [ - 7.7, - 6.5, 6.5, 7.7 ] ) add( box( 0.022, 0.022, 172 ), lit( [ 0.02, 0.02, 0.02 ] ), x, 9.46, - 78 );
	addSigns( 6.72, 2.3, 0.16 );

	// ---------------------------------------------------------------- the woods: slash pine and saw palmetto

	const open = ( x, z ) => Math.abs( x ) < 8.6 || z < - 150 && z > - 212 && Math.abs( x ) < 18, trees = [];
	while ( trees.length < 470 ) { const x = ( rnd() < 0.5 ? - 1 : 1 ) * ( 8.7 + 27 * rnd() ** 1.35 ), z = span( - 236, 20 ); if ( ! open( x, z ) ) trees.push( [ x, z, span( 0.13, 0.27 ), span( - 0.03, 0.03 ), span( - 0.03, 0.03 ) ] ); }
	const bark = lit( [ 0.17, 0.125, 0.095 ], { grain: 0.85 } ), needles = lit( [ 0.020, 0.028, 0.018 ], { grain: 0.3, side: THREE.DoubleSide } );
	inst( new THREE.CylinderGeometry( 0.62, 1, 19, 7 ), bark, trees.length, ( d, i ) => { const [ x, z, r, a, b ] = trees[ i ]; d.position.set( x, 9.4, z ); d.scale.set( r, 1, r ); d.rotation.set( a, i, b ); } );
	// dead lower limbs: on foggy nights this is what you take for arms
	inst( new THREE.CylinderGeometry( 0.004, 0.026, 1, 4 ).translate( 0, 0.5, 0 ), bark, trees.length * 3, ( d, i ) => { const [ x, z ] = trees[ i / 3 | 0 ], y = span( 2.4, 12.5 ), a = span( 0, 6.28 ); d.position.set( x, y, z ); d.rotation.set( 0, a, span( 1.35, 2.0 ), 'YXZ' ); const l = span( 0.4, 1.9 ); d.scale.set( 1, l, 1 ); } );
	// crowns: a few bare boughs, each ending in a burst of long needles
	const burst = ( () => { const p = [], d = new THREE.Vector3(), w = new THREE.Vector3(), u = new THREE.Vector3(); for ( let i = 0; i < 54; i ++ ) { const y = 1 - 2 * ( i + 0.5 ) / 54, a = i * 2.39996, r = Math.sqrt( 1 - y * y ), l = span( 0.7, 1.1 ); d.set( Math.cos( a ) * r, y * 0.75 + 0.12, Math.sin( a ) * r ); w.crossVectors( d, u.set( 0.3, 1, 0.2 ) ).normalize().multiplyScalar( 0.075 ); p.push( - w.x, - w.y, - w.z, w.x, w.y, w.z, d.x * l, d.y * l, d.z * l ); } const g = new THREE.BufferGeometry(); g.setAttribute( 'position', new THREE.Float32BufferAttribute( p, 3 ) ); g.setAttribute( 'uv', new THREE.Float32BufferAttribute( new Float32Array( p.length / 3 * 2 ), 2 ) ); g.computeVertexNormals(); return g; } )();
	const crown = trees.filter( t => Math.abs( t[ 0 ] ) < 21 ).flatMap( ( [ x, z ], i ) => Array.from( { length: 6 }, ( _, k ) => { const a = i + k * 2.4, y = 12.6 + k * 1.05 + span( - 0.4, 0.4 ), l = span( 0.7, 2.3 ) * ( 1.15 - k * 0.12 ); return { x, y, z, a, l }; } ) );
	inst( burst, needles, crown.length, ( d, i ) => { const c = crown[ i ]; d.position.set( c.x + Math.cos( c.a ) * c.l, c.y + c.l * 0.22, c.z + Math.sin( c.a ) * c.l ); d.rotation.set( i, i * 1.7, 0 ); d.scale.setScalar( span( 0.75, 1.25 ) ); } );
	inst( new THREE.CylinderGeometry( 0.02, 0.05, 1, 5 ).translate( 0, 0.5, 0 ), bark, crown.length, ( d, i ) => { const c = crown[ i ]; d.position.set( c.x, c.y, c.z ); d.rotation.set( 0, - c.a, - 1.35, 'YXZ' ); d.scale.set( 1, c.l, 1 ); } );
	const fan = () => {

		const p = []; for ( let k = 0; k < 5; k ++ ) {

			const a = k * 1.2566 + 0.4, lean = 0.62 + 0.18 * ( k % 2 ), out = new THREE.Vector3( Math.cos( a ) * Math.sin( lean ), Math.cos( lean ), Math.sin( a ) * Math.sin( lean ) ), hub = out.clone().multiplyScalar( 0.62 + 0.12 * ( k % 3 ) ), across = new THREE.Vector3( - Math.sin( a ), 0, Math.cos( a ) );
			p.push( - across.x * 0.012, 0, - across.z * 0.012, across.x * 0.012, 0, across.z * 0.012, hub.x, hub.y, hub.z );
			for ( let i = 0; i < 12; i ++ ) { const t = ( i / 11 - 0.5 ) * 3.5, dir = out.clone().multiplyScalar( Math.cos( t ) ).addScaledVector( across, Math.sin( t ) ), w = new THREE.Vector3().crossVectors( dir, new THREE.Vector3().crossVectors( out, across ) ).multiplyScalar( 0.028 ), tip = hub.clone().addScaledVector( dir, 0.52 ), m = hub.clone().addScaledVector( dir, 0.2 ); tip.y -= 0.10; p.push( hub.x, hub.y, hub.z, m.x + w.x, m.y + w.y, m.z + w.z, tip.x, tip.y, tip.z, hub.x, hub.y, hub.z, tip.x, tip.y, tip.z, m.x - w.x, m.y - w.y, m.z - w.z ); }

		}
		const g = new THREE.BufferGeometry(); g.setAttribute( 'position', new THREE.Float32BufferAttribute( p, 3 ) ); g.setAttribute( 'uv', new THREE.Float32BufferAttribute( new Float32Array( p.length / 3 * 2 ), 2 ) ); g.computeVertexNormals(); return g;

	};
	const palms = []; while ( palms.length < 330 ) { const x = ( rnd() < 0.5 ? - 1 : 1 ) * ( 6.9 + 13 * rnd() ** 1.6 ), z = span( - 215, 14 ); if ( Math.abs( x ) > 7.9 && ! ( z < - 150 && Math.abs( x ) < 17.6 ) || Math.abs( x ) < 7.9 && z > - 148 && Math.abs( ( z + 12 ) % 9 ) > 1.4 ) palms.push( [ x, z, span( 0.7, 1.5 ) ] ); }
	inst( fan(), lit( [ 0.060, 0.080, 0.040 ], { grain: 0.4, side: THREE.DoubleSide } ), palms.length, ( d, i ) => { const [ x, z, s ] = palms[ i ]; d.position.set( x, 0, z ); d.rotation.y = i * 2.4; d.scale.setScalar( s ); } );

	// ---------------------------------------------------------------- your car, dead on the shoulder with its flashers going, and somebody else's

	const cars = [ [ 'sedan', 2.5, 11.2, [ 0.055, 0.07, 0.10 ], - Math.PI / 2 + 0.06 ], [ 'pickup', - 8.2, - 96.5, [ 0.11, 0.09, 0.05 ], - Math.PI / 2 - 0.42 ] ].map( ( [ kind, x, z, c, a ] ) => { const car = makeCar( { lit, glow }, kind, c ); car.group.position.set( x, 0, z ); car.group.rotation.y = a; car.x = x; car.z = z; scene.add( car.group ); return car; } );
	cars[ 1 ].group.rotation.z = - 0.10; cars[ 1 ].group.position.y = - 0.12;

	// ---------------------------------------------------------------- the sign, and the gantry over the scale

	const board = text( 640, 400, ( g, w, h ) => { g.fillStyle = '#1b3a2c'; g.fillRect( 0, 0, w, h ); g.strokeStyle = g.fillStyle = '#e9eee6'; g.lineWidth = 9; g.strokeRect( 14, 14, w - 28, h - 28 ); g.font = '700 98px "Arial Narrow", Arial, sans-serif'; g.fillText( 'WEIGH', w / 2, 92 ); g.fillText( 'STATION', w / 2, 192 ); g.font = '700 50px "Arial Narrow", Arial, sans-serif'; g.fillText( 'ALL IONS MUST STOP', w / 2, 318 ); g.fillRect( 60, 252, w - 120, 5 ); } );
	{ const o = add( new THREE.PlaneGeometry( 3.2, 2.0 ), lit( [ 0.95, 0.95, 0.95 ], { map: board, grain: 0.2, retro: true } ), 7.4, 3.3, - 142.4 ); o.rotation.y = - 0.22; for ( const x of [ 6.2, 8.6 ] ) add( box( 0.12, 4.4, 0.12 ), wood, x, 2.1, - 142.6 + ( x - 7.4 ) * 0.22 ); }
	const Z = - 180, gantry = glow( [ 1, 0.97, 0.88 ], 0 ), plate = lit( [ 0.30, 0.30, 0.31 ], { gloss: 0.5, grain: 0.5 } ), hazard = lit( [ 0.62, 0.44, 0.05 ], { grain: 0.4 } );
	add( box( 6.4, 0.06, 8 ), plate, 0, 0.03, Z ); add( boxes( [ - 4, 4 ].flatMap( z => Array.from( { length: 9 }, ( _, i ) => [ 0.36, 0.02, 0.22, - 2.9 + i * 0.725, 0.07, z * 0.965 ] ) ) ), hazard, 0, 0, Z ); add( boxes( [ - 1.6, 0, 1.6 ].map( x => [ 0.03, 0.012, 7.6, x, 0.062, 0 ] ) ), lit( [ 0.03, 0.03, 0.03 ] ), 0, 0, Z );
	for ( const x of [ - 6.6, 6.6 ] ) { add( box( 0.28, 9.7, 0.28 ), steel, x, 4.85, Z ); add( box( 0.6, 0.5, 0.6 ), conc, x, 0.25, Z ); }
	add( box( 13.6, 0.34, 0.34 ), steel, 0, 8.05, Z ); add( box( 13.6, 0.16, 0.16 ), steel, 0, 9.65, Z );
	add( box( 1.1, 0.16, 0.55 ), steel, 0, 7.82, Z ); add( box( 0.96, 0.05, 0.42 ), gantry, 0, 7.72, Z, - 2 );
	// the read-out: one big display over the scale, one for the driver on the way out
	const led = canvasTex( 640, 168, ( g, w, h ) => { g.fillStyle = '#000'; g.fillRect( 0, 0, w, h ); } ), ledM = glow( [ 1, 0.30, 0.10 ], 5, led );
	function setLED( s ) { const { g } = led.userData, w = 640, h = 168; g.fillStyle = '#060202'; g.fillRect( 0, 0, w, h ); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${ s.length > 9 ? 74 : 132 }px "Courier New", monospace`; g.fillText( s, w / 2, h / 2 + 6 ); g.fillStyle = 'rgba(6,2,2,.62)'; for ( let x = 0; x < w; x += 8 ) g.fillRect( x, 0, 2, h ); for ( let y = 0; y < h; y += 8 ) g.fillRect( 0, y, w, 2 ); led.needsUpdate = true; }
	add( box( 5.8, 1.62, 0.3 ), lit( [ 0.05, 0.05, 0.055 ] ), 0, 8.88, Z + 0.1 ); add( new THREE.PlaneGeometry( 5.4, 1.42 ), ledM, 0, 8.88, Z + 0.26, - 2 );
	const post = new THREE.Group(); post.position.set( 3.3, 0, - 188.5 ); post.rotation.y = - 0.42; scene.add( post );
	put( post, new THREE.CylinderGeometry( 0.045, 0.05, 1.9, 8 ), steel, 0, 0.95, - 0.12 ); put( post, box( 1.10, 0.36, 0.16 ), lit( [ 0.05, 0.05, 0.055 ] ), 0, 1.86, 0 ); put( post, new THREE.PlaneGeometry( 1.02, 0.27 ), ledM, 0, 1.86, 0.09, - 2 ); put( post, box( 0.36, 0.42, 0.22 ), lit( [ 0.22, 0.22, 0.20 ], { grain: 0.5 } ), 0, 1.30, 0 ); put( post, box( 0.24, 0.02, 0.01 ), lit( [ 0.01, 0.01, 0.01 ] ), 0, 1.36, 0.112 );
	const paper = text( 256, 300, ( g, w, h ) => { g.fillStyle = '#ecead9'; g.fillRect( 0, 0, w, h ); g.fillStyle = '#26221e'; g.textAlign = 'left'; g.font = '700 30px "Courier New", monospace'; g.fillText( 'WEIGH TICKET', 20, 38 ); g.font = '22px "Courier New", monospace'; [ 'MASS  134 u', 'AXLES    0', 'NAME OF LOAD:' ].forEach( ( t, i ) => g.fillText( t, 20, 96 + i * 44 ) ); g.fillRect( 20, 246, w - 40, 2.5 ); } );
	const ticket = put( post, box( 0.21, 0.246, 0.004 ), lit( [ 0.95, 0.95, 0.95 ], { map: paper, grain: 0 } ), 0, 1.24, 0.135 ); ticket.rotation.x = - 0.16; ticket.visible = false;

	// ---------------------------------------------------------------- the scale house, and what is on the back of it

	const block = lit( [ 0.36, 0.35, 0.31 ], { grain: 0.7 } ), hx = 9.7, hz = - 169, window_ = glow( [ 1, 0.72, 0.36 ], 0.9 ), dark = lit( [ 0.03, 0.03, 0.03 ] );
	add( box( 8, 3.3, 6 ), block, hx, 1.65, hz ); add( box( 8.9, 0.26, 7.2 ), lit( [ 0.16, 0.15, 0.14 ] ), hx, 3.42, hz );
	add( new THREE.PlaneGeometry( 2.6, 1.1 ), window_, hx - 1.4, 1.75, hz + 3.01, - 2 ); for ( const x of [ - 1.31, 0, 1.31 ] ) add( box( 0.07, 1.2, 0.08 ), dark, hx - 1.4 + x, 1.75, hz + 3.03 ); for ( const y of [ 1.18, 2.32 ] ) add( box( 2.7, 0.07, 0.08 ), dark, hx - 1.4, y, hz + 3.03 );
	add( boxes( Array.from( { length: 9 }, ( _, i ) => [ 2.56, 0.018, 0.02, 0, 1.24 + i * 0.12, 0 ] ) ), lit( [ 0.10, 0.09, 0.07 ] ), hx - 1.4, 0, hz + 3.03 ); // blinds
	add( box( 0.05, 2.1, 0.95 ), dark, hx - 4.02, 1.05, hz + 1.2 );
	const shell = lit( [ 0.10, 0.13, 0.20 ], { gloss: 0.4, grain: 0.3 } ), chrome = lit( [ 0.15, 0.15, 0.16 ], { gloss: 0.6, grain: 0.3 } ), back = lit( [ 0.10, 0.12, 0.16 ] );
	const keys = boxes( [ [ 0.70, 0.03, 0.30, 0, 1.10, 0.16 ], [ 0.30, 0.50, 0.13, 0.05, 1.46, 0.09 ], ...Array.from( { length: 12 }, ( _, k ) => [ 0.036, 0.030, 0.012, 0.045 + ( k % 3 ) * 0.045, 1.53 - ( k / 3 | 0 ) * 0.040, 0.164 ] ) ] ), hood = boxes( [ [ 0.03, 0.80, 0.44, - 0.38, 1.50, 0.23 ], [ 0.03, 0.80, 0.44, 0.38, 1.50, 0.23 ], [ 0.79, 0.25, 0.46, 0, 2.01, 0.23 ] ] );
	const phones = T.CARBONS.map( ( c, i ) => {

		const g = new THREE.Group(); g.position.set( hx + 3.3 - i * 1.1, 0, hz - 3.02 ); g.rotation.y = Math.PI; scene.add( g ); // facing back down the road, so 198 is on the reader's left
		const lamp = glow( [ 0.78, 0.90, 1 ], 0 ), face = text( 192, 56, ( q, w, h ) => { q.fillStyle = '#000'; q.fillRect( 0, 0, w, h ); q.fillStyle = '#fff'; q.font = '700 50px Arial, sans-serif'; q.fillText( c.ppm.toFixed( 1 ), w / 2, h / 2 + 3 ); } ), number = glow( [ 0.86, 0.95, 1 ], 0, face );
		put( g, hood, shell ); put( g, box( 0.76, 0.80, 0.02 ), back, 0, 1.50, 0.02 ); put( g, new THREE.PlaneGeometry( 0.72, 0.21 ), number, 0, 2.01, 0.465, - 2 ); put( g, box( 0.6, 0.02, 0.2 ), lamp, 0, 1.875, 0.26, - 2 );
		put( g, keys, chrome ); put( g, box( 0.17, 0.17, 0.01 ), dark, 0.09, 1.47, 0.158 );
		const hand = new THREE.Group(); hand.position.set( - 0.165, 1.60, 0.15 ); g.add( hand ); put( hand, box( 0.036, 0.23, 0.04 ), dark, 0, - 0.10, 0.02 ); for ( const y of [ 0.01, - 0.21 ] ) put( hand, new THREE.CylinderGeometry( 0.034, 0.038, 0.05, 10 ).rotateX( Math.PI / 2 ), dark, 0, y, 0 );
		const sign = number.uniforms.uK, cord = put( g, new THREE.CylinderGeometry( 0.008, 0.008, 1, 5 ), chrome, - 0.12, 1.20, 0.16 ); cord.scale.y = 0.36;
		return { group: g, hand, cord, lamp: lamp.uniforms.uK, sign, ringing: 0, on: 0, pos: new THREE.Vector3( g.position.x, 1.6, g.position.z - 0.3 ), drop: 0 };

	} );

	// ---------------------------------------------------------------- a trailer, left across both lanes, lit from the inside

	const rail = lit( [ 0.20, 0.20, 0.21 ], { gloss: 0.3, grain: 0.4 } ), W = GL.w, H = GL.h, y0 = GL.y - H / 2, y1 = GL.y + H / 2, D = 2.5, inner = ( w, h, k ) => glow( [ 0.62, 0.66, 0.62 ], k );
	add( new THREE.PlaneGeometry( W, H ), inner( 0, 0, 0.66 ), 0, GL.y, F - D, - 1 ); add( new THREE.PlaneGeometry( W, D ).rotateX( - Math.PI / 2 ), glow( [ 0.40, 0.38, 0.33 ], 0.5 ), 0, y0 + 0.02, F - D / 2, - 1 ); add( new THREE.PlaneGeometry( W, D ).rotateX( Math.PI / 2 ), glow( [ 0.70, 0.74, 0.70 ], 0.55 ), 0, y1 - 0.02, F - D / 2, - 1 );
	for ( const x of [ - 5.4, 0, 5.4 ] ) add( box( 1.3, 0.05, 0.3 ), glow( [ 0.9, 1, 0.94 ], 5 ), x, y1 - 0.05, F - D * 0.6, - 1 );
	add( box( W + 0.3, 0.16, D + 0.1 ), rail, 0, y1 + 0.08, F - D / 2 ); add( box( W + 0.3, 0.20, 0.14 ), rail, 0, y0 - 0.10, F - 0.02 ); add( box( W + 0.3, 0.12, D ), dark, 0, y0 - 0.12, F - D / 2 ); for ( const s of [ - 1, 1 ] ) add( box( 0.14, H + 0.3, D + 0.1 ), rail, s * ( W / 2 + 0.07 ), GL.y, F - D / 2 );
	add( box( W + 0.3, H, 0.1 ), rail, 0, GL.y, F - D - 0.06 );
	const scale = canvasTex( 2048, 46, ( g, w, h ) => { g.fillStyle = '#000'; g.fillRect( 0, 0, w, h ); g.fillStyle = '#fff'; g.font = '700 38px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; for ( let p = 0; p <= GL.max; p ++ ) g.fillText( p, THREE.MathUtils.clamp( ( GL.max - p ) / GL.max * w, 20, w - 16 ), h / 2 + 2 ); g.fillText( 'δ, ppm', w * 0.5, h / 2 + 2 ); } );
	add( new THREE.PlaneGeometry( W, 0.36 ), glow( [ 0.9, 0.96, 1 ], 1.6, scale ), 0, y0 - 0.30, F + 0.08, - 1 ); add( box( W, 0.40, 0.06 ), dark, 0, y0 - 0.30, F + 0.04 );
	const rubber = lit( [ 0.028, 0.028, 0.03 ], { grain: 0.3 } ), hub = lit( [ 0.30, 0.30, 0.30 ], { gloss: 0.6 } ); for ( const x of [ 5.0, 6.25, - 11.2, - 9.6, - 8.7 ] ) for ( const z of [ - 0.32, - D + 0.32 ] ) { add( new THREE.CylinderGeometry( 0.50, 0.50, 0.42, 22 ).rotateX( Math.PI / 2 ), rubber, x, 0.50, F + z ); if ( z > - 1 ) add( new THREE.CylinderGeometry( 0.24, 0.28, 0.04, 16 ).rotateX( Math.PI / 2 ), hub, x, 0.50, F + z + 0.22 ); }
	for ( const z of [ - 0.4, - D + 0.4 ] ) add( box( 0.12, 1.1, 0.12 ), rail, - 5.2, 0.62, F + z ); add( box( 3.0, 0.3, 0.12 ), rail, 5.6, 0.86, F - 0.1 );
	const cab = lit( [ 0.10, 0.03, 0.025 ], { gloss: 0.8, grain: 0.2 } ), glass = lit( [ 0.012, 0.014, 0.016 ], { gloss: 1.6, grain: 0 } ); add( box( 2.1, 2.5, 2.4 ), cab, - 10.1, 2.25, F - D / 2 ); add( box( 1.5, 1.25, 2.3 ), cab, - 11.8, 1.55, F - D / 2 ); add( box( 3.9, 0.35, 1.0 ), dark, - 10.2, 0.85, F - D / 2 ); add( box( 0.9, 0.75, 0.04 ), glass, - 10.5, 2.85, F + 0.0 ); for ( const z of [ 0.1, - D - 0.1 ] ) add( new THREE.CylinderGeometry( 0.07, 0.07, 3.4, 8 ), hub, - 8.9, 2.6, F + z );

	// ---------------------------------------------------------------- headlights with no car behind them

	const beams = new THREE.Group(); { const m = glow( [ 1, 0.95, 0.80 ], 40 ); for ( const s of [ - 1, 1 ] ) put( beams, new THREE.SphereGeometry( 0.12, 10, 8 ), m, s * 0.72, 0.8, 0, - 2 ); beams.visible = false; scene.add( beams ); }

	// what moves by itself
	function live( dt, t, z ) {

		for ( const p of phones ) p.group.visible = z < - 150; // too far off to see, so not worth drawing

		const h = 0.10 + 3.6 * Math.max( 0, Math.min( 1, 0.5 + 1.6 * Math.sin( t * 7.2 ) ) ); cars[ 0 ].tail.value = h; cars[ 0 ].head.value = h * 0.22; // flashers, a little over once a second
		for ( const p of phones ) {

			p.ringing = Math.max( 0, p.ringing - dt ); const r = p.ringing > 0 ? 1 : 0, k = 1 - Math.exp( - dt * 14 ), want = r ? 4.2 : p.on;
			p.lamp.value += ( want - p.lamp.value ) * k; p.sign.value += ( want * 0.55 - p.sign.value ) * k;
			p.hand.rotation.z = p.drop ? Math.sin( t * 2.3 ) * 0.20 : r * Math.sin( t * 126 ) * 0.05; p.hand.position.y = 1.60 - p.drop * 0.72 + r * Math.abs( Math.sin( t * 126 ) ) * 0.006; p.hand.position.x = - 0.165 + ( p.drop ? Math.sin( t * 2.3 ) * - 0.09 : 0 );
			p.cord.scale.y = 0.36 + p.drop * 0.10; p.cord.position.y = p.drop ? 1.14 : 1.20;

		}

	}
	setLED( '- - -' );
	const idle = new THREE.Group(); // Tape 1 moves a stool around; there isn't one here

	return { cars, stool: idle, form: ticket, wallM: null, silRT: null, setLED, gantry: gantry.uniforms.uK, led: ledM.uniforms.uK, window: window_.uniforms.uK, phones, beams, post, house: { x: hx, z: hz }, scaleZ: Z, live };

}
