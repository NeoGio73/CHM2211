// The lot, the building, the visitor and the render pipeline.
// Same plan as Daughter (quality tiers, automatic check, lights-on mode, slow fades, lens and grade),
// but on WebGL 2, and drawn at camcorder resolution, so it also runs on phones and old laptops.

import * as THREE from 'three';
import * as S from './shaders.js';
import { ROWS, MOL } from './chem.js';
import { makeCar } from './cars.js';

export const TIERS = {
	ultra: { label: 'Ultra', h: 960, fog: 1.5, mir: 0.75, sides: 4, dpr: 2 },
	high: { label: 'High', h: 720, fog: 2, mir: 0.5, sides: 4, dpr: 2 },
	medium: { label: 'Medium', h: 540, fog: 2, mir: 0.4, sides: 4, dpr: 1.5 },
	low: { label: 'Low', h: 400, fog: 3, mir: 0.3, sides: 2, dpr: 1 }
};

const V3 = ( x, y, z ) => new THREE.Vector3( x, y, z );
export const paneX = ppm => ( 6 - ppm ) * 2.1;

export function createWorld( canvas ) {

	const renderer = new THREE.WebGLRenderer( { canvas, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: false } );
	renderer.autoClear = false; renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.toneMapping = THREE.NoToneMapping;
	const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera( 60, 1, 0.1, 420 ), mirror = new THREE.PerspectiveCamera( 60, 1, 0.1, 420 );

	// ---------------------------------------------------------------- shared uniforms

	const row = new Float32Array( S.ROW_COUNT ).fill( 1 );
	const U = {
		uRow: { value: row }, uLampI: { value: 300 }, uSigma: { value: 0.028 }, uMist: { value: 1 }, uTime: { value: 0 }, uFlood: { value: 0 }, uLobby: { value: 1 }, uTorch: { value: 5 },
		uSides: { value: 4 }, uFloodP: { value: V3( 0, 6, - 122 ) }, uAmb: { value: new THREE.Color( 0.012, 0.010, 0.011 ) }, uAmbTop: { value: new THREE.Color( 0.006, 0.005, 0.009 ) },
		uCamP: { value: V3( 0, 1.6, 0 ) }, uCamD: { value: V3( 0, 0, - 1 ) }
	};
	const mat = ( vert, frag, u = {}, o = {} ) => new THREE.ShaderMaterial( { vertexShader: vert, fragmentShader: frag, uniforms: { ...U, ...u }, ...o } );
	const lit = ( color, { map, gloss = 0, grain = 0.35, cols = false, retro = false, side = THREE.FrontSide } = {} ) => mat( S.LIT_VERT, S.LIT_FRAG,
		{ uColor: { value: new THREE.Color( ...color ) }, uGloss: { value: gloss }, uGrain: { value: grain }, uMap: { value: map || null }, uEmit: { value: new THREE.Color( 0, 0, 0 ) } }, { defines: { ...( map ? { MAP: 1 } : {} ), ...( cols ? { COLS: 1 } : {} ), ...( retro ? { RETRO: 1 } : {} ) }, side } );
	const glow = ( color, k, map ) => mat( S.LIT_VERT, S.GLOW_FRAG, { uColor: { value: new THREE.Color( ...color ) }, uK: { value: k }, uMap: { value: map || null } }, { defines: map ? { MAP: 1 } : {} } );

	const add = ( geo, m, x = 0, y = 0, z = 0, row ) => { if ( row !== undefined ) geo.setAttribute( 'aRow', new THREE.BufferAttribute( new Float32Array( geo.attributes.position.count ).fill( row ), 1 ) ); const o = new THREE.Mesh( geo, m ); o.position.set( x, y, z ); scene.add( o ); return o; };
	const box = ( w, h, d ) => new THREE.BoxGeometry( w, h, d );

	function canvasTex( w, h, draw, opt = {} ) {

		const c = document.createElement( 'canvas' ); c.width = w; c.height = h; const g = c.getContext( '2d' ); draw( g, w, h );
		const t = new THREE.CanvasTexture( c ); t.anisotropy = 4; t.colorSpace = THREE.NoColorSpace; if ( opt.nomip ) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; } t.userData = { c, g }; return t;

	}

	// ---------------------------------------------------------------- ground

	const numbers = canvasTex( 512, 128 * ROWS.length, ( g, w, h ) => {

		g.fillStyle = '#000'; g.fillRect( 0, 0, w, h ); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 118px "Arial Narrow", "Roboto Condensed", Arial, sans-serif';
		ROWS.forEach( ( n, i ) => { g.save(); g.translate( w / 2, 128 * i + 68 ); g.scale( 1.15, 1 ); g.fillText( n, 0, 0 ); g.restore(); } );

	} );
	const ground = mat( S.GROUND_VERT, S.GROUND_FRAG, { tMir: { value: null }, uMirM: { value: new THREE.Matrix4() }, tNum: { value: numbers }, uWet: { value: 1 } } );
	const floor = add( new THREE.PlaneGeometry( 260, 460 ).rotateX( - Math.PI / 2 ), ground, 0, 0, - 120 );

	// ---------------------------------------------------------------- lamp posts: four across, one row per wavenumber

	const steel = lit( [ 0.13, 0.12, 0.11 ], { grain: 0.3 } ), conc = lit( [ 0.42, 0.40, 0.36 ], { grain: 0.6 } ), dummy = new THREE.Object3D();
	const xs = [ - S.X_IN, S.X_IN, - S.X_OUT, S.X_OUT ], n = ROWS.length * 4;
	const inst = ( geo, m, count, place, rowOf ) => {

		if ( rowOf ) geo.setAttribute( 'aRow', new THREE.InstancedBufferAttribute( new Float32Array( count ).map( ( _, i ) => rowOf( i ) ), 1 ) );
		const o = new THREE.InstancedMesh( geo, m, count );
		for ( let i = 0; i < count; i ++ ) { dummy.position.set( 0, 0, 0 ); dummy.rotation.set( 0, 0, 0 ); dummy.scale.set( 1, 1, 1 ); place( dummy, i ); dummy.updateMatrix(); o.setMatrixAt( i, dummy.matrix ); }
		o.frustumCulled = false; scene.add( o ); return o;

	};
	const rowZ = r => S.Z0 - r * S.DZ, at = i => [ xs[ i % 4 ], rowZ( i >> 2 ) ];
	inst( new THREE.CylinderGeometry( 0.065, 0.10, S.LAMP_H, 8 ), steel, n, ( d, i ) => { const [ x, z ] = at( i ); d.position.set( x, S.LAMP_H / 2, z ); } );
	inst( new THREE.CylinderGeometry( 0.30, 0.33, 0.85, 14 ), conc, n, ( d, i ) => { const [ x, z ] = at( i ); d.position.set( x, 0.42, z ); } );
	inst( box( 2.3, 0.07, 0.07 ), steel, n, ( d, i ) => { const [ x, z ] = at( i ); d.position.set( x, S.LAMP_H + 0.12, z ); } );
	inst( box( 0.78, 0.13, 0.34 ), steel, n * 2, ( d, i ) => { const [ x, z ] = at( i >> 1 ); d.position.set( x + ( i & 1 ? 1 : - 1 ), S.LAMP_H + 0.14, z ); } );
	inst( box( 0.66, 0.08, 0.27 ), glow( [ 1, 1, 1 ], 26 ), n * 2, ( d, i ) => { const [ x, z ] = at( i >> 1 ); d.position.set( x + ( i & 1 ? 1 : - 1 ), S.LAMP_H + 0.05, z ); }, i => i >> 3 );
	// row signs on the inner posts
	const signs = canvasTex( 256, 128 * ROWS.length, ( g, w, h ) => {

		g.fillStyle = '#1b3a2c'; g.fillRect( 0, 0, w, h ); g.fillStyle = '#e9eee6'; g.textAlign = 'center'; g.textBaseline = 'middle';
		ROWS.forEach( ( v, i ) => { g.strokeStyle = '#e9eee6'; g.lineWidth = 5; g.strokeRect( 7, 128 * i + 7, w - 14, 114 ); g.font = '700 74px "Arial Narrow", Arial, sans-serif'; g.fillText( v, w / 2, 128 * i + 52 ); g.font = '600 26px Arial, sans-serif'; g.fillText( 'cm⁻¹', w / 2, 128 * i + 100 ); } );

	} );
	for ( let i = 0; i < ROWS.length; i ++ ) for ( const x of [ - S.X_IN, S.X_IN ] ) {

		const g = new THREE.PlaneGeometry( 0.95, 0.48 ), uv = g.attributes.uv; for ( let k = 0; k < 4; k ++ ) uv.setY( k, 1 - ( i + 1 - uv.getY( k ) ) / ROWS.length );
		const m = add( g, signMat(), x + ( x < 0 ? 0.12 : - 0.12 ), 2.45, rowZ( i ) + 0.14 ); m.rotation.y = x < 0 ? 0.28 : - 0.28;

	}
	function signMat() { return signMat.m ||= lit( [ 0.95, 0.95, 0.95 ], { map: signs, grain: 0.2, retro: true } ); }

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
	// glass front: 12 panes, one per ppm, from 12 on the left to 0 on the right
	const marks = canvasTex( 4096, 536, ( g, w, h ) => { g.fillStyle = '#000'; g.fillRect( 0, 0, w, h ); }, { nomip: true } );
	const glassMat = mat( S.LIT_VERT, S.GLASS_FRAG, { tMarks: { value: marks } }, { transparent: true, depthWrite: false } );
	add( new THREE.PlaneGeometry( 25.2, 3.3 ), glassMat, 0, 1.7, F + 0.02 );
	const mull = lit( [ 0.30, 0.31, 0.32 ], { grain: 0 } ); for ( const p of [ 12, 11, 9, 7, 5, 3, 1, 0 ] ) add( box( 0.07, 3.4, 0.12 ), mull, paneX( p ), 1.7, F + 0.08 ); // frames sit where this compound has no signal add( box( 25.4, 0.12, 0.14 ), mull, 0, 0.5, F + 0.08 );
	const ppmTex = canvasTex( 2048, 40, ( g, w, h ) => { g.fillStyle = '#000'; g.fillRect( 0, 0, w, h ); g.fillStyle = '#fff'; g.font = '700 32px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; for ( let p = 0; p <= 12; p ++ ) g.fillText( p, THREE.MathUtils.clamp( ( 12 - p ) / 12 * w, 20, w - 14 ), h / 2 + 2 ); g.fillText( 'δ, ppm', w * 0.542, h / 2 + 2 ); } );
	add( new THREE.PlaneGeometry( 25.2, 0.48 ), glow( [ 0.9, 0.96, 1 ], 1.7, ppmTex ), 0, 0.23, F + 0.16, - 1 );

	// a knock leaves a mark: x is chemical shift, height is intensity
	function drawMark( ppm, height, width, wobble = 0 ) {

		const { c, g } = marks.userData, x = ( 12 - ppm ) / 12 * c.width, base = c.height * 0.845, top = base - height * c.height * 0.62, w = width / 12 * c.width;
		const grd = g.createLinearGradient( 0, top, 0, base ); grd.addColorStop( 0, 'rgba(255,40,0,.95)' ); grd.addColorStop( 1, 'rgba(255,0,0,.95)' );
		g.fillStyle = grd; g.beginPath(); g.moveTo( x - w, base );
		if ( wobble ) for ( let i = 0; i <= 40; i ++ ) { const t = i / 40 * 2 - 1; g.lineTo( x + t * w, base - ( base - top ) * Math.exp( - t * t * 4.5 ) * ( 0.93 + 0.07 * Math.sin( i * 2.7 ) ) ); }
		else { const edge = sd => { for ( let i = 0; i <= 14; i ++ ) { const t = sd < 0 ? i / 14 : 1 - i / 14; g.lineTo( x + sd * w * ( 1.05 - 0.55 * t + 0.16 * Math.sin( i * 2.1 + ppm * 31 + sd ) ), base - ( base - top ) * t ); } }; edge( - 1 ); g.quadraticCurveTo( x, top - 14, x + w * 0.5, top ); edge( 1 ); }
		g.closePath(); g.fill();
		if ( wobble ) { g.fillStyle = 'rgba(0,150,0,.35)'; g.beginPath(); g.arc( x, top + 2, Math.max( 20, w * 1.3 ), 0, 7 ); g.fill(); }
		for ( let i = 0; i < 3; i ++ ) { g.fillStyle = 'rgba(190,0,0,.7)'; const dx = ( i - 1 ) * w * 0.7; g.fillRect( x + dx, base - 4, 4, 14 + ( i * 37 + ppm * 100 ) % 40 ); }
		marks.needsUpdate = true;

	}
	// numbers written with a fingertip in the condensation, above the signal
	function writeOnGlass( ppm, text, height ) {

		const { c, g } = marks.userData, x = ( 12 - ppm ) / 12 * c.width, y = c.height * ( 0.845 - 0.62 * height ) - 30;
		g.save(); g.translate( x, y ); g.rotate( - 0.05 ); g.font = '84px "Permanent Marker", "Comic Sans MS", cursive'; g.textAlign = 'center'; g.fillStyle = 'rgba(255,0,0,.95)'; g.fillText( text, 0, 0 );
		const w = g.measureText( text ).width / 2; for ( let i = 0; i < 4; i ++ ) { g.fillStyle = 'rgba(200,0,0,.6)'; g.fillRect( - w * 0.8 + i * w * 0.52, - 6, 3.5, 12 + ( i * 29 + ppm * 70 ) % 34 ); } g.restore(); marks.needsUpdate = true;

	}
	function clearMarks() { const { c, g } = marks.userData; g.fillStyle = '#000'; g.fillRect( 0, 0, c.width, c.height );
		g.strokeStyle = 'rgba(255,0,0,.8)'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); for ( let i = 0; i <= 160; i ++ ) g.lineTo( 30 + i / 160 * ( c.width - 60 ), c.height * 0.845 + Math.sin( i * 0.9 ) * 1.6 + Math.sin( i * 0.23 ) * 2.4 ); g.stroke(); // a baseline, drawn in one go
		marks.needsUpdate = true; }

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

	// ---------------------------------------------------------------- the visitor: a molecule, seen as an absence of light

	const SC = 1.16, COL = { C: [ 0.10, 0.10, 0.11 ], H: [ 0.86, 0.86, 0.84 ], O: [ 0.80, 0.05, 0.04 ], Br: [ 0.42, 0.07, 0.03 ] }, RAD = { C: 0.27, H: 0.17, O: 0.25, Br: 0.40 };
	const sph = new THREE.SphereGeometry( 1, 22, 16 ), cyl = new THREE.CylinderGeometry( 1, 1, 1, 8 );
	const sticks = MOL.bonds.flatMap( b => b[ 2 ] === 2 ? [ [ ...b, - 1 ], [ ...b, 1 ] ] : [ [ ...b, 0 ] ] );
	const col = ( geo, list ) => { const g = geo.clone(); g.setAttribute( 'aCol', new THREE.InstancedBufferAttribute( new Float32Array( list.flat() ), 3 ) ); return g; };
	function makeVisitor() {

		const v = { group: new THREE.Group(), reveal: { value: 0 }, sil: { value: 0 }, turn: [ 0, 0, 0 ], rate: [ 0.5, - 0.33, 0.7 ], alive: 1, face: true }, m = mat( S.LIT_VERT, S.VISITOR_FRAG, { uReveal: v.reveal, uSil: v.sil } );
		v.balls = new THREE.InstancedMesh( col( sph, MOL.el.map( e => COL[ e ] ) ), m, MOL.el.length ); v.rods = new THREE.InstancedMesh( col( cyl, sticks.map( () => [ 0.34, 0.34, 0.36 ] ) ), m, sticks.length );
		v.balls.frustumCulled = v.rods.frustumCulled = false; v.group.add( v.balls, v.rods ); v.group.visible = false; scene.add( v.group ); return v;

	}
	const vis = makeVisitor(), ghost = makeVisitor(); // the second one is for things glimpsed far off

	const P0 = MOL.xyz.map( p => V3( ...p ) ), P = P0.map( p => p.clone() ), ax = V3(), Y = V3( 0, 1, 0 ), mid = V3(), dir = V3(), off = V3();
	function pose( vis, dt ) {

		P.forEach( ( p, i ) => p.copy( P0[ i ] ) );
		MOL.rotors.forEach( ( r, i ) => { vis.turn[ i ] += dt * vis.rate[ i ] * vis.alive; ax.subVectors( P[ r.b ], P[ r.a ] ).normalize(); for ( const k of r.moves ) P[ k ].sub( P[ r.b ] ).applyAxisAngle( ax, vis.turn[ i ] ).add( P[ r.b ] ); } );
		let low = 9; P.forEach( ( p, i ) => { low = Math.min( low, p.y * SC - RAD[ MOL.el[ i ] ] ); } );
		P.forEach( ( p, i ) => { dummy.position.set( p.x * SC, p.y * SC - low, p.z * SC ); dummy.rotation.set( 0, 0, 0 ); dummy.scale.setScalar( RAD[ MOL.el[ i ] ] * ( MOL.el[ i ] === 'Br' ? 0.80 + 0.20 * vis.reveal.value : 0.52 + 0.48 * vis.reveal.value ) ); dummy.updateMatrix(); vis.balls.setMatrixAt( i, dummy.matrix ); } );
		sticks.forEach( ( [ a, b, , side ], i ) => {

			dir.subVectors( P[ b ], P[ a ] ); const L = dir.length() * SC; dir.normalize(); mid.addVectors( P[ a ], P[ b ] ).multiplyScalar( SC / 2 );
			if ( side ) { off.crossVectors( dir, ax.subVectors( P[ 5 ], P[ 3 ] ).normalize() ).cross( dir ).normalize().multiplyScalar( 0.10 * side ); mid.add( off ); }
			dummy.position.set( mid.x, mid.y - low, mid.z ); dummy.quaternion.setFromUnitVectors( Y, dir ); dummy.scale.set( side ? 0.055 : 0.085, L, side ? 0.055 : 0.085 ); dummy.updateMatrix(); vis.rods.setMatrixAt( i, dummy.matrix );

		} );
		vis.balls.instanceMatrix.needsUpdate = vis.rods.instanceMatrix.needsUpdate = true;

	}

	// ---------------------------------------------------------------- you, as filmed by somebody else

	const double = new THREE.Group(); {

		const coat = lit( [ 0.045, 0.05, 0.065 ], { grain: 0.3 } ), skinM = lit( [ 0.30, 0.20, 0.15 ] ), jean = lit( [ 0.03, 0.035, 0.06 ] ), put = ( geo, m, x, y, z, rx = 0, rz = 0 ) => { const o = new THREE.Mesh( geo, m ); o.position.set( x, y, z ); o.rotation.set( rx, 0, rz ); double.add( o ); return o; };
		for ( const s of [ - 1, 1 ] ) { put( new THREE.CylinderGeometry( 0.085, 0.065, 0.84, 9 ), jean, s * 0.095, 0.42, s * 0.05, s * 0.10 ); put( new THREE.BoxGeometry( 0.10, 0.07, 0.26 ), coat, s * 0.095, 0.035, s * 0.07 - 0.04 ); }
		put( new THREE.CylinderGeometry( 0.19, 0.23, 0.66, 12 ), coat, 0, 1.13, 0 ); put( new THREE.SphereGeometry( 0.205, 12, 8 ), coat, 0, 1.42, 0 ).scale.set( 1.08, 0.62, 0.72 ); put( new THREE.SphereGeometry( 0.115, 14, 10 ), coat, 0, 1.62, 0.01 ).scale.set( 0.95, 1.15, 1.02 ); put( new THREE.SphereGeometry( 0.10, 12, 8 ), skinM, 0, 1.60, - 0.035 );
		put( new THREE.CylinderGeometry( 0.055, 0.05, 0.42, 8 ), coat, 0.20, 1.36, - 0.16, - 1.15, - 0.25 ); put( new THREE.CylinderGeometry( 0.055, 0.05, 0.50, 8 ), coat, - 0.25, 1.12, 0.0, 0.05, - 0.12 ); put( new THREE.BoxGeometry( 0.10, 0.13, 0.26 ), lit( [ 0.03, 0.03, 0.03 ] ), 0.13, 1.60, - 0.26 );
		const lampG = new THREE.SphereGeometry( 0.035, 8, 6 ); lampG.setAttribute( 'aRow', new THREE.BufferAttribute( new Float32Array( lampG.attributes.position.count ).fill( - 2 ), 1 ) ); put( lampG, glow( [ 1, 0.96, 0.85 ], 22 ), 0.13, 1.70, - 0.36 );
		double.visible = false; scene.add( double );

	}

	// ---------------------------------------------------------------- pipeline

	const quad = new THREE.Mesh( new THREE.PlaneGeometry( 2, 2 ) ), quadScene = new THREE.Scene(), quadCam = new THREE.OrthographicCamera( - 1, 1, 1, - 1, 0, 1 ); quad.frustumCulled = false; quadScene.add( quad );
	const pass = ( frag, u ) => mat( S.FULL_VERT, frag, u, { depthTest: false, depthWrite: false } );
	const draw = ( m, target ) => { quad.material = m; renderer.setRenderTarget( target ); renderer.render( quadScene, quadCam ); };
	const ndc = { tDepth: { value: null }, uInvVP: { value: new THREE.Matrix4() }, uRo: { value: V3() } };
	const mdc = { tDepth: { value: null }, uInvVP: { value: new THREE.Matrix4() }, uRo: { value: V3() } };
	const M = {
		fog: pass( S.FOG_FRAG, ndc ), mir: pass( S.MIRROR_FRAG, { ...mdc, tColor: { value: null } } ),
		comp: pass( S.COMPOSITE_FRAG, { ...ndc, tColor: { value: null }, tFog: { value: null }, uFogPx: { value: new THREE.Vector2() } } ),
		down: pass( S.DOWN_FRAG, { t: { value: null }, uPx: { value: new THREE.Vector2() }, uFirst: { value: 0 } } ), up: pass( S.UP_FRAG, { t: { value: null }, tBase: { value: null }, uPx: { value: new THREE.Vector2() }, uK: { value: 0.8 } } ),
		smear: pass( S.SMEAR_FRAG, { t: { value: null } } ), grade: pass( S.GRADE_FRAG, { tHdr: { value: null }, tBloom: { value: null }, tSmear: { value: null }, uExp: { value: 1 }, uBloom: { value: 0.16 }, uBlur: { value: 0 }, uAsp: { value: 1 } } ),
		tape: pass( S.TAPE_FRAG, { tPic: { value: null }, tOsd: { value: null }, uPic: { value: new THREE.Vector2() }, uNoise: { value: 1 }, uRew: { value: 0 }, uBlue: { value: 0 }, uFade: { value: 1 }, uLens: { value: 0.12 }, uGain: { value: 1 }, uBand: { value: - 1 } } )
	};
	const osd = canvasTex( 960, 720, () => {}, { nomip: true } ); M.tape.uniforms.tOsd.value = osd;

	let base = 60, RT = null, tier = 'high', W = 1, H = 1, cssW = 1, cssH = 1;
	const hf = ( w, h, o = {} ) => new THREE.WebGLRenderTarget( Math.max( 2, w | 0 ), Math.max( 2, h | 0 ), { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, ...o } );
	function withDepth( rt ) { rt.depthTexture = new THREE.DepthTexture( rt.width, rt.height, THREE.UnsignedIntType ); return rt; }

	function resize( w = cssW, h = cssH, key = tier ) {

		cssW = w; cssH = h; tier = key; const T = TIERS[ key ], asp = w / h;
		H = Math.min( T.h, Math.round( T.h * Math.min( 1, 1.5 / Math.max( asp, 0.1 ) + 0.15 ) ) ); W = Math.round( H * asp ); if ( asp < 1 ) { W = Math.round( T.h * 0.8 ); H = Math.round( W / asp ); }
		if ( RT ) Object.values( RT ).flat().forEach( r => { r.depthTexture?.dispose(); r.dispose(); } );
		RT = { main: withDepth( hf( W, H, { depthBuffer: true } ) ), fog: hf( W / T.fog, H / T.fog ), hdr: hf( W, H ), mirA: withDepth( hf( W * T.mir, H * T.mir, { depthBuffer: true } ) ), mirB: hf( W * T.mir, H * T.mir, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter } ),
			ldr: hf( W, H, { type: THREE.UnsignedByteType } ), smear: hf( W / 3, 1 ), d: [], u: [] };
		for ( let i = 1; i <= 5; i ++ ) { RT.d.push( hf( W >> i, H >> i ) ); RT.u.push( hf( W >> i, H >> i ) ); }
		renderer.setPixelRatio( Math.min( devicePixelRatio || 1, T.dpr ) ); renderer.setSize( w, h, false );
		U.uSides.value = T.sides;
		camera.aspect = asp; camera.fov = asp > 1 ? THREE.MathUtils.radToDeg( 2 * Math.atan( Math.tan( THREE.MathUtils.degToRad( Math.min( 84, 62 * asp ** 0.55 ) / 2 ) ) / asp ) ) : 58; camera.updateProjectionMatrix(); base = camera.fov;

	}

	const vp = new THREE.Matrix4(), bias = new THREE.Matrix4().set( 0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1 ), look = V3(), upV = V3(), fwd = V3();
	const silCam = new THREE.OrthographicCamera( - 3.8, 3.8, 7, 0, 0.1, 40 );
	let last = 0;
	const torchAt = V3(); torchAt.on = false; // where the camcorder's lamp is, when that is not where the picture is taken from
	const post = { exposure: 1, bloom: 0.16, blur: 0 };

	function render() {

		if ( ! RT ) return;
		camera.updateMatrixWorld(); fwd.set( 0, 0, - 1 ).applyQuaternion( camera.quaternion );
		if ( torchAt.on ) { U.uCamP.value.copy( torchAt ); U.uCamD.value.set( 0, - 0.12, - 0.99 ); } else { U.uCamP.value.copy( camera.position ); U.uCamD.value.copy( fwd ); }
		const step = Math.min( 0.1, Math.max( 0, U.uTime.value - last ) ); last = U.uTime.value; for ( const v of [ vis, ghost ] ) if ( v.group.visible || v === vis ) pose( v, step );
		renderer.setClearColor( 0, 1 );

		// the visitor's outline, for the shadows on the wall
		if ( wallM.uniforms.uShadow.value > 0.001 ) {

			const g = vis.group, p = g.position, shown = g.visible, sc = g.scale.x; g.visible = true; g.scale.setScalar( 1 ); g.updateMatrixWorld();
			silCam.position.set( p.x, p.y, p.z + 20 ); silCam.updateMatrixWorld(); vis.sil.value = 1; g.removeFromParent(); quadScene.add( g ); quad.visible = false;
			renderer.setRenderTarget( silRT ); renderer.setClearColor( 0, 0 ); renderer.clear(); renderer.render( quadScene, silCam ); renderer.setClearColor( 0, 1 );
			quad.visible = true; scene.add( g ); g.visible = shown; g.scale.setScalar( sc ); g.updateMatrixWorld(); vis.sil.value = 0;

		}

		// reflection in the wet asphalt
		const c = camera.position; look.copy( c ).add( fwd ); upV.set( 0, 1, 0 ).applyQuaternion( camera.quaternion );
		mirror.position.set( c.x, - c.y, c.z ); mirror.up.set( upV.x, - upV.y, upV.z ); mirror.lookAt( look.x, - look.y, look.z ); mirror.projectionMatrix.copy( camera.projectionMatrix ); mirror.projectionMatrixInverse.copy( camera.projectionMatrixInverse ); mirror.updateMatrixWorld();
		floor.visible = false; renderer.setRenderTarget( RT.mirA ); renderer.clear(); renderer.render( scene, mirror ); floor.visible = true;
		vp.multiplyMatrices( mirror.projectionMatrix, mirror.matrixWorldInverse ); ground.uniforms.uMirM.value.multiplyMatrices( bias, vp );
		mdc.uInvVP.value.copy( vp ).invert(); mdc.uRo.value.copy( mirror.position ); mdc.tDepth.value = RT.mirA.depthTexture; M.mir.uniforms.tColor.value = RT.mirA.texture; draw( M.mir, RT.mirB );
		ground.uniforms.tMir.value = RT.mirB.texture;

		renderer.setRenderTarget( RT.main ); renderer.clear(); renderer.render( scene, camera );
		vp.multiplyMatrices( camera.projectionMatrix, camera.matrixWorldInverse ); ndc.uInvVP.value.copy( vp ).invert(); ndc.uRo.value.copy( c ); ndc.tDepth.value = RT.main.depthTexture;
		draw( M.fog, RT.fog );
		const cu = M.comp.uniforms; cu.tColor.value = RT.main.texture; cu.tFog.value = RT.fog.texture; cu.uFogPx.value.set( 1 / RT.fog.width, 1 / RT.fog.height ); draw( M.comp, RT.hdr );

		let src = RT.hdr; const du = M.down.uniforms, uu = M.up.uniforms;
		RT.d.forEach( ( r, i ) => { du.t.value = src.texture; du.uFirst.value = i ? 0 : 1; du.uPx.value.set( 1 / src.width, 1 / src.height ); draw( M.down, r ); src = r; } );
		for ( let i = RT.d.length - 2; i >= 0; i -- ) { uu.t.value = src.texture; uu.tBase.value = RT.d[ i ].texture; uu.uPx.value.set( 1 / src.width, 1 / src.height ); draw( M.up, RT.u[ i ] ); src = RT.u[ i ]; }
		M.smear.uniforms.t.value = RT.d[ 1 ].texture; draw( M.smear, RT.smear );
		const gu = M.grade.uniforms; gu.tHdr.value = RT.hdr.texture; gu.tBloom.value = src.texture; gu.tSmear.value = RT.smear.texture; gu.uExp.value = post.exposure; gu.uBloom.value = post.bloom; gu.uBlur.value = post.blur; gu.uAsp.value = W / H; draw( M.grade, RT.ldr );
		M.tape.uniforms.tPic.value = RT.ldr.texture; M.tape.uniforms.uPic.value.set( W, H ); draw( M.tape, null );

	}

	return { renderer, scene, camera, U, row, vis, ghost, double, torchAt, cars, stool, form, wall: wallM.uniforms, tape: M.tape.uniforms, post, osd, drawMark, writeOnGlass, clearMarks, resize, render, rowZ, get baseFov() { return base; }, get tier() { return tier; }, get size() { return [ W, H ]; } };

}
