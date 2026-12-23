// Tape 1's place: the numbered parking lot, its cars, and the science building with its glass front.

import * as THREE from 'three';
import * as S from './shaders.js';
import { makeCar } from './cars.js';

export function buildLot( C ) {

	const { T, U, scene, lit, glow, mat, add, box, inst, canvasTex, rowZ, dummy, paneX, addSigns, steel, conc } = C, ROWS = T.ROWS;

	// ---------------------------------------------------------------- lamp posts: four across, one row per wavenumber

	const xs = [ - S.X_IN, S.X_IN, - S.X_OUT, S.X_OUT ], n = ROWS.length * 4;
	const at = i => [ xs[ i % 4 ], rowZ( i >> 2 ) ];
	inst( new THREE.CylinderGeometry( 0.065, 0.10, S.LAMP_H, 8 ), steel, n, ( d, i ) => { const [ x, z ] = at( i ); d.position.set( x, S.LAMP_H / 2, z ); } );
	inst( new THREE.CylinderGeometry( 0.30, 0.33, 0.85, 14 ), conc, n, ( d, i ) => { const [ x, z ] = at( i ); d.position.set( x, 0.42, z ); } );
	inst( box( 2.3, 0.07, 0.07 ), steel, n, ( d, i ) => { const [ x, z ] = at( i ); d.position.set( x, S.LAMP_H + 0.12, z ); } );
	inst( box( 0.78, 0.13, 0.34 ), steel, n * 2, ( d, i ) => { const [ x, z ] = at( i >> 1 ); d.position.set( x + ( i & 1 ? 1 : - 1 ), S.LAMP_H + 0.14, z ); } );
	inst( box( 0.66, 0.08, 0.27 ), glow( [ 1, 1, 1 ], 26 ), n * 2, ( d, i ) => { const [ x, z ] = at( i >> 1 ); d.position.set( x + ( i & 1 ? 1 : - 1 ), S.LAMP_H + 0.05, z ); }, i => i >> 3 );
	addSigns( S.X_IN - 0.12, 2.45, 0.14 );

	// ---------------------------------------------------------------- parked cars

	const cars = [ [ 'sedan', - 12.3, - 25.5, [ 0.055, 0.075, 0.055 ] ], [ 'wagon', 12.3, - 46.5, [ 0.13, 0.035, 0.03 ] ], [ 'pickup', - 12.4, - 61.5, [ 0.10, 0.10, 0.09 ] ], [ 'sedan', 12.2, - 88.5, [ 0.035, 0.04, 0.05 ] ], [ 'wagon', - 12.3, - 103.5, [ 0.05, 0.075, 0.11 ] ], [ 'sedan', 12.4, - 133.5, [ 0.17, 0.165, 0.15 ] ], [ 'sedan', 13.0, - 13.5, [ 0.07, 0.05, 0.035 ] ] ].map( ( [ kind, x, z, c ], i ) => {

		const car = makeCar( { lit, glow }, kind, c ); car.group.position.set( x, 0, z ); car.group.rotation.y = ( x < 0 ? Math.PI : 0 ) + Math.sin( i * 9.1 ) * 0.045; car.x = x; car.z = z; car.nose = x + ( x < 0 ? 2.4 : - 2.4 ); scene.add( car.group ); return car;

	} );

	// ---------------------------------------------------------------- the science building

	const F = S.FRONT_Z, brick = lit( [ 0.30, 0.27, 0.25 ], { grain: 0.6 } );
	add( box( 60, 13.7, 0.4 ), brick, 0, 6.85, F - 8 );
	for ( const x of [ - 21.6, 21.6 ] ) add( box( 16.6, 13.7, 1.2 ), brick, x + Math.sign( x ) * 0.4, 6.85, F - 0.62 );
	add( box( 46, 0.8, 5.4 ), lit( [ 0.24, 0.23, 0.22 ] ), 0, 3.75, F + 2 );
	for ( const x of [ - 13.1, 13.1 ] ) add( box( 0.4, 3.4, 0.4 ), conc, x, 1.7, F + 4.2 );
	const silRT = new THREE.WebGLRenderTarget( 256, 256, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter } );
	const scale = canvasTex( 2048, 64, ( g, w, h ) => {

		g.fillStyle = '#000'; g.fillRect( 0, 0, w, h ); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '700 40px Arial, sans-serif'; g.textBaseline = 'middle';
		for ( let m = 148; m <= 158; m ++ ) { const x = ( ( m - 153 ) * 3.8 + 22 ) / 44 * w; g.fillRect( x - 2, 50, 4, 14 ); if ( m % 2 === 0 ) g.fillText( ( m === 148 ? 'm/z ' : '' ) + m, x, 26 ); }

	} );
	const wallM = mat( S.LIT_VERT, S.WALL_FRAG, { tSil: { value: silRT.texture }, tScale: { value: scale }, uShadow: { value: 0 }, uGrow: { value: 1 }, uAb: { value: new THREE.Vector2( 1, 5.3 / 5.5 ) } } );
	add( new THREE.PlaneGeometry( 44, 9.5 ), wallM, 0, 8.95, F + 0.05 );
	const tubeM = glow( [ 0.82, 0.95, 1 ], 7 ); for ( let i = - 7; i <= 7; i ++ ) add( box( 0.12, 0.06, 3.6 ), tubeM, i * 3, 3.31, F + 2.3, - 1 );
	const letters = canvasTex( 1024, 128, ( g, w, h ) => { g.fillStyle = '#000'; g.fillRect( 0, 0, w, h ); g.fillStyle = '#fff'; g.font = '700 104px "Arial Narrow", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText( 'S C I E N C E', w / 2, h / 2 + 4 ); } );
	add( new THREE.PlaneGeometry( 5.6, 0.7 ), glow( [ 0.9, 0.97, 1 ], 5.5, letters ), 0, 3.75, F + 4.72, - 1 );
	// inside the lobby
	const inM = glow( [ 0.50, 0.60, 0.58 ], 0.62 ); add( new THREE.PlaneGeometry( 46, 3.4 ), inM, 0, 1.7, F - 7.2, - 1 );
	add( new THREE.PlaneGeometry( 46, 7 ).rotateX( - Math.PI / 2 ), glow( [ 0.34, 0.40, 0.38 ], 0.5 ), 0, 0.03, F - 3.6, - 1 );
	add( new THREE.PlaneGeometry( 46, 7 ).rotateX( Math.PI / 2 ), glow( [ 0.55, 0.62, 0.60 ], 0.5 ), 0, 3.36, F - 3.6, - 1 );
	for ( const x of [ - 9, - 3, 3, 9 ] ) add( box( 1.3, 0.05, 4.4 ), glow( [ 0.86, 0.97, 1 ], 6 ), x, 3.32, F - 3.6, - 1 );
	// frames sit where this compound has no signal
	const mull = lit( [ 0.30, 0.31, 0.32 ], { grain: 0 } ); for ( const p of [ 12, 11, 9, 7, 5, 3, 1, 0 ] ) add( box( 0.07, 3.4, 0.12 ), mull, paneX( p ), 1.7, F + 0.08 );
	const ppmTex = canvasTex( 2048, 40, ( g, w, h ) => { g.fillStyle = '#000'; g.fillRect( 0, 0, w, h ); g.fillStyle = '#fff'; g.font = '700 32px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; for ( let p = 0; p <= 12; p ++ ) g.fillText( p, THREE.MathUtils.clamp( ( 12 - p ) / 12 * w, 20, w - 14 ), h / 2 + 2 ); g.fillText( 'δ, ppm', w * 0.542, h / 2 + 2 ); } );
	add( new THREE.PlaneGeometry( 25.2, 0.48 ), glow( [ 0.9, 0.96, 1 ], 1.7, ppmTex ), 0, 0.23, F + 0.16, - 1 );

	// ---------------------------------------------------------------- the lab stool

	const stool = new THREE.Group(); {

		const wood = lit( [ 0.34, 0.20, 0.10 ] ), leg = lit( [ 0.16, 0.16, 0.17 ], { gloss: 0.4 } );
		const seat = new THREE.Mesh( new THREE.CylinderGeometry( 0.18, 0.18, 0.045, 22 ), wood ); seat.position.y = 0.72; stool.add( seat );
		for ( let i = 0; i < 4; i ++ ) { const a = i * Math.PI / 2 + 0.6, l = new THREE.Mesh( new THREE.CylinderGeometry( 0.013, 0.015, 0.74, 6 ), leg ); l.position.set( Math.cos( a ) * 0.175, 0.35, Math.sin( a ) * 0.175 ); l.rotation.set( Math.sin( a ) * 0.13, 0, - Math.cos( a ) * 0.13, 'XYZ' ); l.rotation.x *= - 1; l.rotation.z *= - 1; stool.add( l ); }
		const ring = new THREE.Mesh( new THREE.TorusGeometry( 0.185, 0.011, 6, 26 ).rotateX( Math.PI / 2 ), leg ); ring.position.y = 0.24; stool.add( ring ); stool.scale.setScalar( 1.25 );

	}
	const paper = canvasTex( 256, 340, ( g, w, h ) => { g.fillStyle = '#e8e6da'; g.fillRect( 0, 0, w, h ); g.fillStyle = '#222'; g.font = '700 25px Arial'; g.fillText( 'UNKNOWN REPORT', 18, 40 ); g.font = '19px Arial'; [ 'Name of compound:', 'IR:', 'MS:', '¹H NMR:' ].forEach( ( t, i ) => { g.fillText( t, 18, 92 + i * 62 ); g.fillRect( 18, 118 + i * 62, w - 36, 1.5 ); } ); } );
	const form = new THREE.Mesh( new THREE.BoxGeometry( 0.23, 0.012, 0.31 ), lit( [ 0.95, 0.95, 0.95 ], { map: paper, grain: 0 } ) ); form.position.set( 0.02, 0.752, 0.02 ); form.rotation.y = 0.2; form.visible = false; stool.add( form );
	scene.add( stool );

	return { cars, stool, form, wallM, silRT };

}
