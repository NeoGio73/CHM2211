// The lot, the building, the visitor and the render pipeline.
// Same plan as Daughter (quality tiers, automatic check, lights-on mode, slow fades, lens and grade),
// but on WebGL 2, and drawn at camcorder resolution, so it also runs on phones and old laptops.

import * as THREE from 'three';
import * as S from './shaders.js';
import { buildLot } from './lot.js';
import { buildRoad } from './road.js';
import { buildPier } from './pier.js';

export const TIERS = {
	ultra: { label: 'Ultra', h: 960, fog: 1.5, mir: 0.75, sides: 4, dpr: 2 },
	high: { label: 'High', h: 720, fog: 2, mir: 0.5, sides: 4, dpr: 2 },
	medium: { label: 'Medium', h: 540, fog: 2, mir: 0.4, sides: 4, dpr: 1.5 },
	low: { label: 'Low', h: 400, fog: 3, mir: 0.3, sides: 2, dpr: 1 }
};

const V3 = ( x, y, z ) => new THREE.Vector3( x, y, z );
let renderer; // one for the page: changing tapes changes the scene, not the canvas

export function createWorld( canvas, T ) {

	const { ROWS, MOL, glass: GL } = T, road = T.id === 2, pier = T.id === 3;
	renderer ||= new THREE.WebGLRenderer( { canvas, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: false } );
	renderer.autoClear = false; renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.toneMapping = THREE.NoToneMapping;
	const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera( 60, 1, 0.1, 420 ), mirror = new THREE.PerspectiveCamera( 60, 1, 0.1, 420 );

	// ---------------------------------------------------------------- shared uniforms

	const row = new Float32Array( S.ROW_COUNT ).fill( 1 );
	const U = {
		uRow: { value: row }, uLampI: { value: 300 }, uSigma: { value: 0.028 }, uMist: { value: 1 }, uTime: { value: 0 }, uFlood: { value: 0 }, uLobby: { value: 1 }, uTorch: { value: 5 },
		uSides: { value: 4 }, uFloodP: { value: V3( 0, 6, - 122 ) }, uAmb: { value: new THREE.Color( 0.012, 0.010, 0.011 ) }, uAmbTop: { value: new THREE.Color( 0.006, 0.005, 0.009 ) },
		uCamP: { value: V3( 0, 1.6, 0 ) }, uCamD: { value: V3( 0, 0, - 1 ) }, uSun: { value: 0 }, uWash: { value: 0 }, uWashA: { value: 0 }
	};
	const mat = ( vert, frag, u = {}, o = {} ) => new THREE.ShaderMaterial( { vertexShader: vert, fragmentShader: frag, uniforms: { ...U, ...u }, ...o, defines: { ...( road ? { ROAD: 1 } : pier ? { PIER: 1 } : {} ), ...o.defines } } );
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

	// ---------------------------------------------------------------- shared parts for both places

	const steel = lit( [ 0.13, 0.12, 0.11 ], { grain: 0.3 } ), conc = lit( [ 0.42, 0.40, 0.36 ], { grain: 0.6 } ), dummy = new THREE.Object3D(), rowZ = r => S.Z0 - r * S.DZ;
	const inst = ( geo, m, count, place, rowOf ) => {

		if ( rowOf ) geo.setAttribute( 'aRow', new THREE.InstancedBufferAttribute( new Float32Array( count ).map( ( _, i ) => rowOf( i ) ), 1 ) );
		const o = new THREE.InstancedMesh( geo, m, count );
		for ( let i = 0; i < count; i ++ ) { dummy.position.set( 0, 0, 0 ); dummy.rotation.set( 0, 0, 0 ); dummy.scale.set( 1, 1, 1 ); place( dummy, i ); dummy.updateMatrix(); o.setMatrixAt( i, dummy.matrix ); }
		o.frustumCulled = false; scene.add( o ); return o;

	};
	// a green sign on the post at each side of every row
	function addSigns( x0, y, dz ) {

		const signs = canvasTex( 256, 128 * ROWS.length, ( g, w, h ) => {

			g.fillStyle = '#1b3a2c'; g.fillRect( 0, 0, w, h ); g.fillStyle = '#e9eee6'; g.textAlign = 'center'; g.textBaseline = 'middle';
			ROWS.forEach( ( v, i ) => { g.strokeStyle = '#e9eee6'; g.lineWidth = 5; g.strokeRect( 7, 128 * i + 7, w - 14, 114 ); g.font = '700 74px "Arial Narrow", Arial, sans-serif'; g.fillText( v, w / 2, 128 * i + 52 ); g.font = '600 26px Arial, sans-serif'; g.fillText( 'cm⁻¹', w / 2, 128 * i + 100 ); } );

		} ), m = lit( [ 0.95, 0.95, 0.95 ], { map: signs, grain: 0.2, retro: true } );
		for ( let i = 0; i < ROWS.length; i ++ ) for ( const x of [ - x0, x0 ] ) {

			const g = new THREE.PlaneGeometry( 0.95, 0.48 ), uv = g.attributes.uv; for ( let k = 0; k < 4; k ++ ) uv.setY( k, 1 - ( i + 1 - uv.getY( k ) ) / ROWS.length );
			add( g, m, x, y, rowZ( i ) + dz ).rotation.y = x < 0 ? 0.28 : - 0.28;

		}

	}

	// ---------------------------------------------------------------- the place

	const paneX = ppm => ( GL.max / 2 - ppm ) * GL.w / GL.max, F = S.FRONT_Z;
	camera.layers.enable( 1 ); // layer 1 is under the deck: you see it, the reflection doesn't
	const place = ( road ? buildRoad : pier ? buildPier : buildLot )( { T, U, scene, lit, glow, mat, add, box, inst, canvasTex, rowZ, dummy, paneX, addSigns, steel, conc } ), { cars, stool, form, wallM, silRT } = place;

	// what it knocks on: lobby glass or the side of a trailer, with one ppm scale across it
	const marks = canvasTex( ...( GL.px || [ 4096, 536 ] ), ( g, w, h ) => { g.fillStyle = '#000'; g.fillRect( 0, 0, w, h ); }, { nomip: true } );
	const pane = new THREE.PlaneGeometry( GL.w, GL.h ), paneM = mat( S.LIT_VERT, S.GLASS_FRAG, { tMarks: { value: marks } }, { transparent: true, depthWrite: false } );
	if ( GL.flat ) add( pane.rotateX( - Math.PI / 2 ), paneM, 0, 0.014, GL.z ).renderOrder = 1; else add( pane, paneM, 0, GL.y, F + 0.02 );

	// a knock leaves a mark: x is chemical shift, height is intensity
	function drawMark( ppm, height, width, wobble = 0 ) {

		const { c, g } = marks.userData, x = ( GL.max - ppm ) / GL.max * c.width, base = c.height * 0.845, top = base - height * c.height * 0.62, w = width / GL.max * c.width;
		const grd = g.createLinearGradient( 0, top, 0, base ); grd.addColorStop( 0, 'rgba(255,40,0,.95)' ); grd.addColorStop( 1, 'rgba(255,0,0,.95)' );
		g.fillStyle = grd; g.beginPath(); g.moveTo( x - w, base );
		if ( wobble ) for ( let i = 0; i <= 40; i ++ ) { const t = i / 40 * 2 - 1; g.lineTo( x + t * w, base - ( base - top ) * Math.exp( - t * t * 4.5 ) * ( 0.93 + 0.07 * Math.sin( i * 2.7 ) ) ); }
		else { const edge = sd => { for ( let i = 0; i <= 14; i ++ ) { const t = sd < 0 ? i / 14 : 1 - i / 14; g.lineTo( x + sd * w * ( 1.05 - 0.55 * t + 0.16 * Math.sin( i * 2.1 + ppm * 31 + sd ) ), base - ( base - top ) * t ); } }; edge( - 1 ); g.quadraticCurveTo( x, top - 14, x + w * 0.5, top ); edge( 1 ); }
		g.closePath(); g.fill();
		if ( wobble ) { g.fillStyle = 'rgba(0,150,0,.35)'; g.beginPath(); g.arc( x, top + 2, Math.max( 20, w * 1.3 ), 0, 7 ); g.fill(); }
		for ( let i = 0; i < 3; i ++ ) { g.fillStyle = 'rgba(190,0,0,.7)'; const dx = ( i - 1 ) * w * 0.7; g.fillRect( x + dx, base - 4, 4, 14 + ( i * 37 + ppm * 100 ) % 40 ); }
		marks.needsUpdate = true;

	}
	// a wet print on the deck: a dragged heel, and toes at the far end. The longer it is, the taller the line in the spectrum
	function drawFoot( ppm, height ) {

		const { c, g } = marks.userData, x = ( GL.max - ppm ) / GL.max * c.width, base = c.height * 0.79, top = base - height * c.height * 0.66, w = 19; g.fillStyle = 'rgb(255,0,0)'; const e = ( a, b, u, v, r = 0 ) => { g.beginPath(); g.ellipse( a, b, u, v, r, 0, 7 ); g.fill(); };
		g.beginPath(); g.moveTo( x - w * 0.7, base ); for ( let i = 0; i <= 20; i ++ ) { const t = i / 20; g.lineTo( x - w * ( 0.62 + 0.16 * Math.sin( i * 1.7 + ppm * 40 ) ), base - ( base - top ) * t ); } for ( let i = 20; i >= 0; i -- ) { const t = i / 20; g.lineTo( x + w * ( 0.62 + 0.16 * Math.sin( i * 2.3 + ppm * 23 ) ), base - ( base - top ) * t ); } g.fill();
		e( x, base - 4, w * 0.9, 17 ); e( x, top + 16, w * 1.25, 26 ); for ( const [ dx, dy, l, r ] of [ [ - 17, - 12, 15, - 0.35 ], [ - 6, - 22, 18, - 0.1 ], [ 6, - 21, 17, 0.12 ], [ 17, - 9, 14, 0.38 ] ] ) e( x + dx, top + dy, 4.6, l, r ); for ( let i = 0; i < 5; i ++ ) e( x + ( ( i * 37 + ppm * 100 ) % 62 ) - 31, base - ( ( i * 71 + ppm * 310 ) % ( base - top ) ), 3.2, 3.2 );
		marks.needsUpdate = true;

	}
	// numbers written with a fingertip in the condensation, above the signal
	function writeOnGlass( ppm, text, height ) {

		const { c, g } = marks.userData, x = ( GL.max - ppm ) / GL.max * c.width, y = GL.flat ? c.height * 0.985 : c.height * ( 0.845 - 0.62 * height ) - 30;
		g.save(); g.translate( x, y ); if ( GL.flat ) g.scale( 1.25, 1.9 ); g.rotate( - 0.05 ); g.font = '84px "Permanent Marker", "Comic Sans MS", cursive'; g.textAlign = 'center'; g.fillStyle = 'rgba(255,0,0,.95)'; g.fillText( text, 0, 0 ); if ( GL.flat ) { g.strokeStyle = 'rgb(255,0,0)'; g.lineWidth = 7; g.lineJoin = 'round'; g.strokeText( text, 0, 0 ); }
		const w = g.measureText( text ).width / 2; if ( ! GL.flat ) for ( let i = 0; i < 4; i ++ ) { g.fillStyle = 'rgba(200,0,0,.6)'; g.fillRect( - w * 0.8 + i * w * 0.52, - 6, 3.5, 12 + ( i * 29 + ppm * 70 ) % 34 ); } g.restore(); marks.needsUpdate = true;

	}
	function clearMarks() { const { c, g } = marks.userData; g.fillStyle = '#000'; g.fillRect( 0, 0, c.width, c.height ); if ( GL.flat ) { marks.needsUpdate = true; return; }
		g.strokeStyle = 'rgba(255,0,0,.8)'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); for ( let i = 0; i <= 160; i ++ ) g.lineTo( 30 + i / 160 * ( c.width - 60 ), c.height * 0.845 + Math.sin( i * 0.9 ) * 1.6 + Math.sin( i * 0.23 ) * 2.4 ); g.stroke(); // a baseline, drawn in one go
		marks.needsUpdate = true; }

	// ---------------------------------------------------------------- the visitor: a molecule, seen as an absence of light

	const SC = MOL.scale, COL = { C: [ 0.10, 0.10, 0.11 ], H: [ 0.86, 0.86, 0.84 ], O: [ 0.80, 0.05, 0.04 ], Br: [ 0.42, 0.07, 0.03 ] }, RAD = { C: 0.27, H: 0.17, O: 0.25, Br: 0.40 }, SLAB = { C: 0.44, H: 0.07, O: 0.36 }; // slab: how a flat molecule looks in the dark, a tall sheet with a hole in it and thin limbs
	const sph = new THREE.SphereGeometry( 1, 22, 16 ), cyl = new THREE.CylinderGeometry( 1, 1, 1, 8 );
	const sticks = MOL.bonds.flatMap( b => b[ 2 ] === 2 ? [ [ ...b, - 1 ], [ ...b, 1 ] ] : [ [ ...b, 0 ] ] );
	// what water shows on Tape 3: a skin over the bones, thick at the center, thin at the C–H ends
	const bones = pier ? MOL.bonds.map( ( [ a, b ] ) => { const hub = i => MOL.bonds.filter( q => ( q[ 0 ] === i || q[ 1 ] === i ) && MOL.el[ q[ 0 ] ] !== 'H' && MOL.el[ q[ 1 ] ] !== 'H' ).length, R = i => MOL.el[ i ] === 'H' ? 0.05 : [ 0, 0.24, 0.31, 0.4, 0.50 ][ hub( i ) ]; return [ a, b, MOL.el[ b ] === 'H' ? 0.17 : R( a ), R( b ) ]; } ) : [];
	const limbs = MOL.flat ? MOL.bonds.filter( b => MOL.el[ b[ 1 ] ] === 'H' ) : [], taper = new THREE.CylinderGeometry( 0.10, 1, 1, 8 ).translate( 0, 0.5, 0 );
	const col = ( geo, list ) => { const g = geo.clone(); g.setAttribute( 'aCol', new THREE.InstancedBufferAttribute( new Float32Array( list.flat() ), 3 ) ); return g; };
	function makeVisitor() {

		const v = { group: new THREE.Group(), reveal: { value: 0 }, sil: { value: 0 }, water: { value: 0 }, atoms: { value: Array.from( { length: 21 }, () => new THREE.Vector4( 0, - 99, 0, 1 ) ) }, turn: [ 0, 0, 0 ], rate: [ 0.5, - 0.33, 0.7 ], alive: 1, face: true, edge: 0, low: null, off: ( MOL.pieces || [] ).map( () => null ) }, m = mat( S.LIT_VERT, S.VISITOR_FRAG, { uReveal: v.reveal, uSil: v.sil, } );
		v.balls = new THREE.InstancedMesh( col( sph, MOL.el.map( e => COL[ e ] ) ), m, MOL.el.length ); v.rods = new THREE.InstancedMesh( col( cyl, sticks.map( () => MOL.flat || MOL.wet ? [ 0.17, 0.17, 0.19 ] : [ 0.34, 0.34, 0.36 ] ) ), m, sticks.length );
		v.arms = new THREE.InstancedMesh( col( taper, limbs.length ? limbs.map( () => [ 0.17, 0.17, 0.19 ] ) : [ [ 0, 0, 0 ] ] ), m, Math.max( 1, limbs.length ) ); v.arms.visible = limbs.length > 0;
		v.balls.frustumCulled = v.rods.frustumCulled = v.arms.frustumCulled = false; v.group.add( v.balls, v.rods, v.arms ); v.group.visible = false; scene.add( v.group ); return v;

	}
	const skinOf = v => { v.ball = { value: new THREE.Vector4( 0, - 99, 0, 1 ) }; const o = new THREE.Mesh( new THREE.IcosahedronGeometry( 1.15, 2 ), mat( S.BODY_VERT, S.BODY_FRAG( bones ), { uAtoms: v.atoms, uWater: v.water, uReveal: v.reveal, uBall: v.ball }, { side: THREE.BackSide } ) ); o.frustumCulled = false; o.visible = false; scene.add( o ); v.skin = o; return v; };
	const vis = makeVisitor(), ghost = makeVisitor(); // the second one is for things glimpsed far off

	if ( pier ) skinOf( vis );
	const P0 = MOL.xyz.map( p => V3( ...p ) ), P = P0.map( p => p.clone() ), ax = V3(), Y = V3( 0, 1, 0 ), mid = V3(), dir = V3(), off = V3();
	const pieceOf = MOL.el.map( ( _, i ) => ( MOL.pieces || [] ).findIndex( p => p.includes( i ) ) );
	// the plane of a double bond is set by another neighbor of its first atom
	const refOf = MOL.bonds.map( ( [ a, b ] ) => { if ( MOL.ref[ a ] !== undefined ) return [ a, MOL.ref[ a ] ]; const q = MOL.bonds.find( q => ( q[ 0 ] === a || q[ 1 ] === a ) && ! ( q[ 0 ] === a && q[ 1 ] === b ) ); return q ? [ a, q[ 0 ] === a ? q[ 1 ] : q[ 0 ] ] : [ a, b ]; } );
	const stickRef = MOL.bonds.flatMap( ( b, i ) => b[ 2 ] === 2 ? [ refOf[ i ], refOf[ i ] ] : [ refOf[ i ] ] );
	function pose( vis, dt ) {

		P.forEach( ( p, i ) => p.copy( P0[ i ] ) );
		MOL.rotors.forEach( ( r, i ) => { vis.turn[ i ] += dt * vis.rate[ i ] * vis.alive; ax.subVectors( P[ r.b ], P[ r.a ] ).normalize(); for ( const k of r.moves ) P[ k ].sub( P[ r.b ] ).applyAxisAngle( ax, vis.turn[ i ] ).add( P[ r.b ] ); } );
		const loose = i => pieceOf[ i ] >= 0 && vis.off[ pieceOf[ i ] ]; // off: where a dropped piece has got to, in scene units, or null while it is attached
		const r = vis.reveal.value, flat = MOL.flat, thin = flat ? THREE.MathUtils.lerp( 0.27, 1, r ) : 1, size = MOL.el.map( e => flat ? THREE.MathUtils.lerp( SLAB[ e ], RAD[ e ], r ) : MOL.wet ? RAD[ e ] * ( 1.55 - 0.55 * r ) : RAD[ e ] * ( e === 'Br' ? 0.80 + 0.20 * r : 0.52 + 0.48 * r ) );
		if ( flat && r < 1 ) {

			// in the dark it is drawn out: taller, narrower, and its ring C–H bonds hang and twitch like arms
			const d = 1 - r, T0 = U.uTime.value; MOL.bonds.forEach( ( [ a, b ], i ) => {

				if ( MOL.el[ b ] !== 'H' ) return; dir.subVectors( P[ b ], P[ a ] );
				if ( MOL.ring.includes( a ) ) { const up = P0[ a ].y > 0.7, tw = Math.sin( T0 * 1.3 + i * 2.1 ) * 0.10 + Math.sin( T0 * 7.1 + i * 4.7 ) * 0.03 * ( vis.nerve ?? 1 ); P[ b ].addScaledVector( dir, d * ( up ? 0.9 : 1.15 ) ); P[ b ].y -= d * ( up ? 1.75 : 1.7 ) * ( 1 + tw ); P[ b ].z *= 1 + d * tw * 0.5; }
				else P[ b ].addScaledVector( dir, - d * 0.35 );

			} );
			P.forEach( p => { p.x *= 1 - 0.8 * d; p.y *= 1 + 0.14 * d; p.z *= 1 - 0.27 * d; } );

		}
		if ( MOL.wet && r < 1 ) P.forEach( p => { p.y *= 1 + 0.22 * ( 1 - r ); p.z *= 1 - 0.14 * ( 1 - r ); } ); // drawn up tall in the dark
		let low = 9; P.forEach( ( p, i ) => { if ( ! loose( i ) ) low = Math.min( low, p.y * SC - ( flat || MOL.wet ? size[ i ] : RAD[ MOL.el[ i ] ] ) ); } );
		vis.low = vis.low === null || dt === 0 || ! vis.off.some( o => o ) ? low : vis.low + ( low - vis.low ) * ( 1 - Math.exp( - dt * 5 ) ); low = vis.low; // when it loses a leg, it sinks
		const at = ( p, i ) => { const o = loose( i ); return o ? off.set( p.x * SC + o.x, p.y * SC - low + o.y, p.z * SC + o.z ) : off.set( p.x * SC, p.y * SC - low, p.z * SC ); };
		P.forEach( ( p, i ) => { const o = loose( i ), k = o?.gone ? 0 : size[ i ]; dummy.position.copy( at( p, i ) ); if ( o ) dummy.position.y = Math.max( dummy.position.y, k * 0.8 ); dummy.rotation.set( 0, 0, 0 ); dummy.scale.set( k * thin, k, k ); dummy.updateMatrix(); vis.balls.setMatrixAt( i, dummy.matrix ); if ( pier ) { if ( ! i ) vis.group.updateMatrixWorld(); mid.copy( dummy.position ).applyMatrix4( vis.group.matrixWorld ); vis.atoms.value[ i ].set( mid.x, mid.y, mid.z, k * vis.group.scale.x ); } } );
		sticks.forEach( ( [ a, b, , side ], i ) => {

			dir.subVectors( P[ b ], P[ a ] ); const L = dir.length() * SC, broken = pieceOf[ a ] !== pieceOf[ b ] && ( loose( a ) || loose( b ) ); dir.normalize(); mid.addVectors( P[ a ], P[ b ] ).multiplyScalar( 0.5 ); mid.copy( at( mid, a ) );
			if ( side ) { const [ c, d ] = stickRef[ i ]; off.crossVectors( dir, ax.subVectors( P[ d ], P[ c ] ).normalize() ).cross( dir ).normalize().multiplyScalar( ( flat ? 0.105 * r : 0.10 ) * side ); mid.add( off ); }
			let w = side ? 0.055 : 0.085, wx = w; if ( MOL.wet ) w = wx = 0.24 - 0.14 * r; if ( flat ) { w = wx = side ? 0.062 : 0.105; wx = THREE.MathUtils.lerp( 0.15, w, r ); w = THREE.MathUtils.lerp( MOL.el[ b ] === 'H' ? 0 : 0.36, w, r ); }
			dummy.position.copy( mid ); dummy.quaternion.setFromUnitVectors( Y, dir ); if ( broken || loose( a )?.gone ) dummy.scale.setScalar( 0 ); else dummy.scale.set( wx, L, w ); dummy.updateMatrix(); vis.rods.setMatrixAt( i, dummy.matrix );

		} );
		// the limbs: C–H bonds as thin tapers, gone once you can see it properly
		limbs.forEach( ( [ a, b ], i ) => { dir.subVectors( P[ b ], P[ a ] ); const L = dir.length() * SC, o = loose( a ); dir.normalize(); dummy.position.copy( at( P[ a ], a ) ); dummy.quaternion.setFromUnitVectors( Y, dir ); dummy.scale.set( 0.13 * ( 1 - r ), L, 0.26 * ( 1 - r ) ); if ( o?.gone || r > 0.98 ) dummy.scale.setScalar( 0 ); dummy.updateMatrix(); vis.arms.setMatrixAt( i, dummy.matrix ); } );
		if ( limbs.length ) vis.arms.instanceMatrix.needsUpdate = true;
		if ( vis.skin ) { const c = vis.ball.value; c.set( 0, 0, 0, 0 ); for ( const a of vis.atoms.value ) { c.x += a.x / 21; c.y += a.y / 21; c.z += a.z / 21; } for ( const a of vis.atoms.value ) c.w = Math.max( c.w, Math.hypot( a.x - c.x, a.y - c.y, a.z - c.z ) + 0.55 * vis.group.scale.x ); vis.skin.position.set( c.x, c.y, c.z ); vis.skin.scale.setScalar( c.w ); vis.skin.visible = vis.group.visible && vis.water.value > 0.02 && r < 0.99; vis.atoms.value[ 0 ].w = vis.group.scale.x; }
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

		cssW = w; cssH = h; tier = key; const Q = TIERS[ key ], asp = w / h;
		H = Math.min( Q.h, Math.round( Q.h * Math.min( 1, 1.5 / Math.max( asp, 0.1 ) + 0.15 ) ) ); W = Math.round( H * asp ); if ( asp < 1 ) { W = Math.round( Q.h * 0.8 ); H = Math.round( W / asp ); }
		if ( RT ) Object.values( RT ).flat().forEach( r => { r.depthTexture?.dispose(); r.dispose(); } );
		RT = { main: withDepth( hf( W, H, { depthBuffer: true } ) ), fog: hf( W / Q.fog, H / Q.fog ), hdr: hf( W, H ), mirA: withDepth( hf( W * Q.mir, H * Q.mir, { depthBuffer: true } ) ), mirB: hf( W * Q.mir, H * Q.mir, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter } ),
			ldr: hf( W, H, { type: THREE.UnsignedByteType } ), smear: hf( W / 3, 1 ), d: [], u: [] };
		for ( let i = 1; i <= 5; i ++ ) { RT.d.push( hf( W >> i, H >> i ) ); RT.u.push( hf( W >> i, H >> i ) ); }
		renderer.setPixelRatio( Math.min( devicePixelRatio || 1, Q.dpr ) ); renderer.setSize( w, h, false );
		U.uSides.value = road || pier ? 2 : Q.sides;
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
		const step = Math.min( 0.1, Math.max( 0, U.uTime.value - last ) ); last = U.uTime.value; for ( const v of [ vis, ghost ] ) if ( v.group.visible || v === vis ) pose( v, step ); if ( vis.skin && ! vis.group.visible ) vis.skin.visible = false;
		renderer.setClearColor( 0, 1 );

		// the visitor's outline, for the shadows on the wall
		if ( wallM && wallM.uniforms.uShadow.value > 0.001 ) {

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

	try { renderer.compile( scene, camera ); } catch { /* it will compile as it goes */ } // so that nothing stalls the first time it is seen

	function dispose() {

		if ( RT ) Object.values( RT ).flat().forEach( r => { r.depthTexture?.dispose(); r.dispose(); } ); silRT?.dispose();
		scene.traverse( o => { o.geometry?.dispose(); const m = o.material; if ( m ) { for ( const u of Object.values( m.uniforms ) ) if ( u.value?.isTexture ) u.value.dispose(); m.dispose(); } if ( o.isInstancedMesh ) o.dispose(); } ); Object.values( M ).forEach( m => m.dispose() ); osd.dispose(); quad.geometry.dispose();

	}

	return { renderer, scene, camera, U, row, vis, ghost, double, torchAt, cars, stool, form, wall: wallM?.uniforms, place, paneX, dispose, tape: M.tape.uniforms, post, osd, drawMark, drawFoot, writeOnGlass, clearMarks, resize, render, rowZ, get baseFov() { return base; }, get tier() { return tier; }, get size() { return [ W, H ]; } };

}
