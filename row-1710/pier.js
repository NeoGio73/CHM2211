// Tape 3's place: a fishing pier in sea fog. The deck is dry gray wood, so anything wet that crosses it leaves a mark.

import * as THREE from 'three';
import * as S from './shaders.js';

export function buildPier( C ) {

	const { T, U, scene, lit, glow, mat, add, box, inst, canvasTex, rowZ, addSigns, steel } = C, N = T.ROWS.length, SEA = - 4.4, END = - 204, HEAD = - 158;
	let seed = 7.31; const rnd = () => { seed = Math.sin( seed * 127.1 + 3.3 ) * 43758.5453; seed -= Math.floor( seed ); return seed; }, span = ( a, b ) => a + rnd() * ( b - a );
	const below = o => { o.layers.set( 1 ); return o; }; // things under the deck: seen by you, not by the wet boards
	const put = ( parent, geo, m, x = 0, y = 0, z = 0, row ) => { const o = add( geo, m, x, y, z, row ); parent.add( o ); return o; };
	const boxes = list => { const p = [], n = [], uv = [], ix = []; for ( const [ w, h, d, x, y, z ] of list ) { const b = box( w, h, d ).translate( x, y, z ), o = p.length / 3; p.push( ...b.attributes.position.array ); n.push( ...b.attributes.normal.array ); uv.push( ...b.attributes.uv.array ); ix.push( ...[ ...b.index.array ].map( i => i + o ) ); } const g = new THREE.BufferGeometry(); g.setAttribute( 'position', new THREE.Float32BufferAttribute( p, 3 ) ); g.setAttribute( 'normal', new THREE.Float32BufferAttribute( n, 3 ) ); g.setAttribute( 'uv', new THREE.Float32BufferAttribute( uv, 2 ) ); g.setIndex( ix ); return g; };
	const wood = lit( [ 0.30, 0.27, 0.23 ], { grain: 0.7 } ), pile = lit( [ 0.10, 0.09, 0.08 ], { grain: 0.8 } ), dark = lit( [ 0.03, 0.03, 0.03 ] ), chrome = lit( [ 0.28, 0.28, 0.29 ], { gloss: 0.9, grain: 0.2 } ), white = lit( [ 0.62, 0.60, 0.55 ], { grain: 0.5 } );

	// ---------------------------------------------------------------- the sea

	const swell = { value: 1 }, sea = below( add( new THREE.PlaneGeometry( 420, 420, 110, 130 ).rotateX( - Math.PI / 2 ), mat( S.WATER_VERT, S.WATER_FRAG, { uSwell: swell } ), 0, SEA, - 130 ) ); sea.frustumCulled = false;
	below( inst( new THREE.CylinderGeometry( 0.17, 0.20, 9, 9 ), pile, 60, ( d, i ) => { const r = i >> 1, s = i & 1 ? 1 : - 1; d.position.set( r < 21 ? s * 3.3 : s * [ 11.4, 4.2 ][ r % 2 ], - 4.7, r < 21 ? 24 - r * 9 : HEAD - 4 - ( ( r - 21 ) >> 1 ) * 10 ); d.rotation.z = Math.sin( i * 7.7 ) * 0.03; } ) );
	for ( const s of [ - 1, 1 ] ) { below( add( box( 0.16, 0.36, 190 ), pile, s * 3.62, - 0.22, - 63 ) ); below( add( box( 0.16, 0.36, 46 ), pile, s * 11.9, - 0.22, - 181 ) ); } below( add( box( 24, 0.36, 0.16 ), pile, 0, - 0.22, END + 0.1 ) );

	// ---------------------------------------------------------------- railings, with one section missing at the very end

	const runs = [ [ - 3.6, 30, - 3.6, HEAD ], [ 3.6, 30, 3.6, HEAD ], [ - 3.6, HEAD, - 11.9, HEAD ], [ 3.6, HEAD, 11.9, HEAD ], [ - 11.9, HEAD, - 11.9, END ], [ 11.9, HEAD, 11.9, END ], [ - 11.9, END, - 4.2, END ], [ 4.2, END, 11.9, END ] ], posts = [], rails = [];
	for ( const [ x0, z0, x1, z1 ] of runs ) { const L = Math.hypot( x1 - x0, z1 - z0 ), n = Math.round( L / 2.25 ), along = x0 === x1; for ( let i = 0; i <= n; i ++ ) posts.push( [ x0 + ( x1 - x0 ) * i / n, z0 + ( z1 - z0 ) * i / n ] ); for ( const [ y, h, w ] of [ [ 1.12, 0.05, 0.17 ], [ 0.80, 0.11, 0.035 ], [ 0.48, 0.11, 0.035 ], [ 0.18, 0.11, 0.035 ] ] ) rails.push( along ? [ w, h, L, x0, y, ( z0 + z1 ) / 2 ] : [ L, h, w, ( x0 + x1 ) / 2, y, z0 ] ); }
	inst( box( 0.10, 1.12, 0.10 ), wood, posts.length, ( d, i ) => { d.position.set( posts[ i ][ 0 ], 0.56, posts[ i ][ 1 ] ); d.rotation.x = Math.sin( i * 3.1 ) * 0.02; } );
	add( boxes( rails ), wood );
	{ const g = new THREE.Group(); g.position.set( - 4.1, 0.55, END ); g.rotation.set( 0.5, - 0.75, 0.42 ); scene.add( g ); put( g, boxes( [ [ 2.6, 0.05, 0.17, 1.3, 0.5, 0 ], [ 2.4, 0.11, 0.035, 1.2, 0.2, 0 ], [ 2.0, 0.11, 0.035, 1.0, - 0.1, 0 ] ] ), wood ); }

	// ---------------------------------------------------------------- lamps, one pair per wavenumber

	const side = i => i & 1 ? 1 : - 1, rz = i => rowZ( i >> 1 );
	inst( new THREE.CylinderGeometry( 0.045, 0.07, 5.0, 8 ), steel, N * 2, ( d, i ) => { d.position.set( side( i ) * 3.62, 2.5, rz( i ) ); d.rotation.z = Math.sin( i * 12.9 ) * 0.012; } );
	inst( new THREE.CylinderGeometry( 0.03, 0.03, 1.15, 6 ).rotateZ( Math.PI / 2 ), steel, N * 2, ( d, i ) => { d.position.set( side( i ) * 3.1, 5.08, rz( i ) ); d.rotation.z = side( i ) * - 0.12; } );
	inst( new THREE.CylinderGeometry( 0.09, 0.26, 0.20, 14 ), steel, N * 2, ( d, i ) => d.position.set( side( i ) * 2.6, 5.12, rz( i ) ) );
	inst( new THREE.CylinderGeometry( 0.17, 0.17, 0.06, 14 ), glow( [ 1, 1, 1 ], 30 ), N * 2, ( d, i ) => d.position.set( side( i ) * 2.6, 5.0, rz( i ) ), i => i >> 1 );
	addSigns( 3.42, 2.15, 0.12 );

	// ---------------------------------------------------------------- the turnstile behind you, benches, rods, life rings

	const gate = new THREE.Group(); gate.position.set( 0.6, 1.0, 7.6 ); gate.rotation.z = 0.62; scene.add( gate ); { put( gate, new THREE.CylinderGeometry( 0.09, 0.09, 0.16, 12 ), chrome ); for ( let i = 0; i < 3; i ++ ) { const b = put( gate, new THREE.CylinderGeometry( 0.02, 0.02, 0.95, 8 ).translate( 0, 0.5, 0 ), chrome ); b.rotation.set( 0, i * 2.094, 1.0, 'YXZ' ); } }
	add( box( 0.42, 1.12, 0.9 ), steel, 1.25, 0.56, 7.6 ); for ( const [ x, w ] of [ [ - 1.9, 3.3 ], [ 2.6, 2.0 ] ] ) add( boxes( [ [ w, 0.06, 0.06, 0, 1.1, 0 ], [ w, 0.06, 0.06, 0, 0.6, 0 ], [ 0.07, 1.1, 0.07, - w / 2, 0.55, 0 ], [ 0.07, 1.1, 0.07, w / 2, 0.55, 0 ] ] ), steel, x, 0, 7.6 );
	for ( const [ x, z ] of [ [ - 3.0, - 34 ], [ 3.0, - 52 ], [ - 3.0, - 116 ], [ - 10.8, - 190 ] ] ) add( boxes( [ [ 0.42, 0.05, 1.7, 0, 0.46, 0 ], [ 0.05, 0.12, 1.7, x < 0 ? - 0.24 : 0.24, 0.72, 0 ], [ 0.40, 0.44, 0.06, 0, 0.22, - 0.7 ], [ 0.40, 0.44, 0.06, 0, 0.22, 0.7 ] ] ), wood, x, 0, z );
	for ( const [ x, z ] of [ [ - 3.5, - 25.5 ], [ 3.5, - 97.5 ] ] ) { const r = add( new THREE.TorusGeometry( 0.30, 0.075, 8, 22 ), lit( [ 0.62, 0.17, 0.06 ], { grain: 0.4 } ), x, 1.35, z ); r.rotation.y = Math.PI / 2; }
	const rods = [ 0, 1, 2, 3, 4 ].map( i => {

		const g = new THREE.Group(); g.position.set( 3.30, 0.02, - 66 - i * 2.5 ); g.rotation.z = - 0.34; scene.add( g ); const segs = [];
		put( g, new THREE.CylinderGeometry( 0.018, 0.022, 0.6, 7 ).translate( 0, 0.3, 0 ), dark ); let at = g, y = 0.6; for ( let k = 0; k < 5; k ++ ) { const s = new THREE.Group(); s.position.y = y; at.add( s ); put( s, new THREE.CylinderGeometry( 0.010 - k * 0.0014, 0.012 - k * 0.0014, 0.62, 5 ).translate( 0, 0.31, 0 ), chrome ); segs.push( s ); at = s; y = 0.62; }
		put( g, new THREE.CylinderGeometry( 0.055, 0.055, 0.07, 12 ).rotateX( Math.PI / 2 ), chrome, - 0.06, 0.74, 0 ); return { group: g, segs, bend: 0, now: 0 };

	} );
	add( new THREE.CylinderGeometry( 0.17, 0.14, 0.34, 16, 1, true ), lit( [ 0.55, 0.55, 0.52 ], { side: THREE.DoubleSide } ), 2.75, 0.17, - 69.2 );

	// ---------------------------------------------------------------- the bait shop, closed

	{ const x = 8.6, z = - 169, wall = lit( [ 0.30, 0.34, 0.33 ], { grain: 0.7 } ), name = canvasTex( 512, 128, ( g, w, h ) => { g.fillStyle = '#e4dfcf'; g.fillRect( 0, 0, w, h ); g.fillStyle = '#1c3a4a'; g.font = '700 84px "Arial Narrow", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText( 'BAIT   ICE', w / 2, h / 2 + 5 ); } );
		add( box( 5.2, 2.9, 6 ), wall, x, 1.45, z ); add( box( 6.0, 0.18, 7 ), lit( [ 0.16, 0.15, 0.14 ] ), x, 3.0, z ); add( new THREE.PlaneGeometry( 3.4, 0.85 ), lit( [ 0.9, 0.9, 0.9 ], { map: name } ), x, 2.42, z + 3.02 ); add( box( 2.6, 0.95, 0.06 ), dark, x - 0.6, 1.35, z + 3.0 ); add( box( 3.0, 0.06, 0.5 ), wood, x - 0.6, 0.86, z + 3.2 ); add( box( 0.9, 1.7, 0.7 ), white, x + 1.8, 0.85, z + 3.4 ); }

	// ---------------------------------------------------------------- a depth gauge on a steel tower: it reads m/z, 30 at your feet to 110 at the top

	const TX = - 5.6, TZ = - 175, B0 = 0.35, B1 = 9.35, yOf = mz => B0 + ( mz - 30 ) / 80 * ( B1 - B0 ), leg = [];
	for ( const sx of [ - 1, 1 ] ) for ( const sz of [ 0, - 1.5 ] ) leg.push( [ 0.12, 9.9, 0.12, sx * 0.95, 4.95, sz ] ); for ( let i = 0; i < 6; i ++ ) for ( const sz of [ 0, - 1.5 ] ) leg.push( [ 1.9, 0.07, 0.07, 0, 0.9 + i * 1.75, sz ] ); leg.push( [ 2.6, 0.10, 2.4, 0, 9.95, - 0.75 ] ); add( boxes( leg ), steel, TX, 0, TZ );
	const boardTex = canvasTex( 384, 2048, () => {} ); function drawBoard( list = [], all = 0 ) {

		const { c, g } = boardTex.userData, w = c.width, h = c.height, Y = mz => h - ( mz - 30 ) / 80 * h; g.fillStyle = '#d9d5c6'; g.fillRect( 0, 0, w, h ); g.fillStyle = '#15151a'; g.textBaseline = 'middle'; g.textAlign = 'left';
		for ( let m = 31; m < 110; m ++ ) { const t = m % 10 === 0 ? 74 : m % 5 === 0 ? 50 : 26; g.fillRect( 0, Y( m ) - ( m % 10 ? 2 : 4 ), t, m % 10 ? 4 : 8 ); if ( m % 10 === 0 ) { g.font = '700 74px "Arial Narrow", Arial, sans-serif'; g.fillText( m, 84, Y( m ) + 4 ); } } g.font = '700 40px Arial, sans-serif'; g.fillText( 'm/z', 92, 44 );
		for ( const [ mz, rel, k ] of list ) { // a wet print, as wide as the peak is tall, with the water running down from it
			const y = Y( mz ), L = 70 + 170 * Math.sqrt( rel / 100 ), x = w - 10 - L; g.fillStyle = 'rgba(12,16,20,.90)'; g.beginPath(); g.ellipse( x + L * 0.62, y, L * 0.40, 13 + 12 * rel / 100, 0, 0, 7 ); g.fill(); for ( let i = 0; i < 4; i ++ ) { g.beginPath(); g.ellipse( x + L * ( 0.12 + 0.02 * ( i % 2 ) ), y - 18 + i * 12, L * 0.17, 5.4, 0.06 * ( i - 1.5 ), 0, 7 ); g.fill(); }
			g.fillStyle = 'rgba(12,16,20,.55)'; for ( let i = 0; i < 5; i ++ ) g.fillRect( x + L * ( 0.3 + i * 0.14 ), y, 3.5, ( 26 + ( mz * 37 + i * 53 ) % 90 ) * ( k ?? 1 ) );
			g.fillStyle = '#8c1c10'; g.font = '700 46px "Arial Narrow", Arial, sans-serif'; if ( mz > 60 && x > 170 ) g.fillText( mz, x - 58, y + 2 ); }
		boardTex.needsUpdate = true;

	}
	drawBoard(); add( new THREE.PlaneGeometry( 1.69, B1 - B0 ), lit( [ 0.95, 0.95, 0.95 ], { map: boardTex, grain: 0.15 } ), TX, ( B0 + B1 ) / 2, TZ + 0.09 ); add( box( 1.76, B1 - B0 + 0.1, 0.05 ), dark, TX, ( B0 + B1 ) / 2, TZ + 0.05 );
	const bulb = glow( [ 1, 0.97, 0.88 ], 0 ); add( box( 0.5, 0.14, 0.3 ), steel, - 10.4, 7.2, - 169 ); add( box( 0.42, 0.05, 0.24 ), bulb, - 10.4, 7.11, - 169, - 2 ); add( box( 0.12, 7.2, 0.12 ), steel, - 11.0, 3.6, - 169 ); add( box( 0.7, 0.07, 0.07 ), steel, - 10.7, 7.26, - 169 );
	const bulb2 = glow( [ 1, 0.97, 0.88 ], 0 ); add( box( 0.5, 0.14, 0.3 ), steel, 1.4, 6.9, - 192 ); add( box( 0.42, 0.05, 0.24 ), bulb2, 1.4, 6.81, - 192, - 2 ); add( box( 0.14, 7.0, 0.14 ), steel, 6.6, 3.5, - 192 ); add( box( 5.3, 0.09, 0.09 ), steel, 4.0, 6.98, - 192 );

	// ---------------------------------------------------------------- the ppm scale painted on the boards, and a jug of D2O

	const GL = T.glass, zN = GL.z + GL.h / 2, scale = canvasTex( 1024, 64, ( g, w, h ) => { g.fillStyle = '#000'; g.clearRect( 0, 0, w, h ); g.fillStyle = '#fff'; g.font = '700 50px "Arial Narrow", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; for ( let p = 0; p <= 20; p += 2 ) { const x = THREE.MathUtils.clamp( ( 20 - p ) / 20 * w, 22, w - 22 ); g.fillText( ( p / 10 ).toFixed( 1 ), x, h / 2 + 4 ); } } );
	add( new THREE.PlaneGeometry( GL.w, 0.95 ).rotateX( - Math.PI / 2 ), mat( S.LIT_VERT, S.PAINT_FRAG, { uMap: { value: scale } }, { transparent: true, depthWrite: false } ), 0, 0.012, zN + 0.58 );
	const jug = new THREE.Group(); jug.position.set( - 4.5, 0, zN + 1.0 ); scene.add( jug ); { const body = lit( [ 0.24, 0.34, 0.42 ], { gloss: 1.2, grain: 0.1 } ), tag = canvasTex( 256, 160, ( g, w, h ) => { g.fillStyle = '#f0eee2'; g.fillRect( 0, 0, w, h ); g.fillStyle = '#12304a'; g.textAlign = 'center'; g.font = '700 96px Arial, sans-serif'; g.fillText( 'D₂O', w / 2, 92 ); g.font = '700 30px Arial, sans-serif'; g.fillText( '99.9 % D', w / 2, 138 ); } );
		put( jug, new THREE.CylinderGeometry( 0.17, 0.17, 0.40, 20 ), body, 0, 0.21, 0 ); put( jug, new THREE.CylinderGeometry( 0.06, 0.17, 0.10, 20 ), body, 0, 0.46, 0 ); put( jug, new THREE.CylinderGeometry( 0.05, 0.05, 0.08, 14 ), white, 0, 0.54, 0 ); put( jug, new THREE.PlaneGeometry( 0.27, 0.17 ), lit( [ 0.95, 0.95, 0.95 ], { map: tag } ), 0, 0.24, 0.175 ); }

	// ---------------------------------------------------------------- four bell buoys, one for each kind of carbon

	const buoys = T.CARBONS.map( ( c, i ) => {

		const g = new THREE.Group(); g.position.set( [ - 7.5, - 2.1, 2.4, 7.0 ][ i ], SEA, - 221 ); scene.add( g ); const red = lit( i % 2 ? [ 0.10, 0.22, 0.12 ] : [ 0.34, 0.05, 0.03 ], { grain: 0.4 } ), lamp = glow( [ 0.85, 1, 0.90 ], 0 ), sign = glow( [ 0.90, 1, 0.94 ], 0, canvasTex( 160, 96, ( q, w, h ) => { q.fillStyle = '#000'; q.fillRect( 0, 0, w, h ); q.fillStyle = '#fff'; q.font = '700 92px "Arial Narrow", Arial, sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText( c.ppm, w / 2, h / 2 + 6 ); } ) );
		put( g, new THREE.CylinderGeometry( 1.05, 0.85, 0.9, 18 ), red, 0, 0.1, 0 ); for ( let k = 0; k < 4; k ++ ) { const a = k * Math.PI / 2 + 0.78, l = put( g, new THREE.CylinderGeometry( 0.05, 0.05, 2.9, 6 ), red, Math.cos( a ) * 0.42, 1.9, Math.sin( a ) * 0.42 ); l.rotation.set( - Math.sin( a ) * 0.20, 0, Math.cos( a ) * 0.20 ); } put( g, new THREE.CylinderGeometry( 0.16, 0.34, 0.42, 14 ), chrome, 0, 1.6, 0 );
		put( g, new THREE.PlaneGeometry( 2.3, 1.38 ), sign, 0, 3.0, 0.5, - 2 ); put( g, new THREE.SphereGeometry( 0.20, 12, 9 ), lamp, 0, 4.0, 0, - 2 ); g.traverse( o => o.layers.set( 1 ) );
		return { group: g, lamp: lamp.uniforms.uK, sign: sign.uniforms.uK, on: 0, y: 0, to: 0, pos: new THREE.Vector3( g.position.x, SEA + 1.6, - 221 ) };

	} );

	// ---------------------------------------------------------------- wet prints: a pool of them, each drying at its own pace

	const footTex = canvasTex( 128, 256, ( g, w, h ) => { g.fillStyle = '#000'; g.fillRect( 0, 0, w, h ); g.fillStyle = '#fff'; const e = ( x, y, a, b, r = 0 ) => { g.beginPath(); g.ellipse( x, y, a, b, r, 0, 7 ); g.fill(); }; e( 64, 212, 21, 27 ); e( 60, 168, 12, 40 ); e( 64, 118, 31, 34 ); for ( const [ x, y, l, r ] of [ [ 34, 64, 34, - 0.30 ], [ 56, 48, 40, - 0.08 ], [ 79, 50, 38, 0.10 ], [ 100, 72, 30, 0.34 ] ] ) e( x, y, 6.5, l, r ); for ( const [ x, y, a ] of [ [ 22, 150, 4 ], [ 106, 178, 5 ], [ 98, 28, 3 ], [ 16, 98, 3 ] ] ) e( x, y, a, a ); } );
	const MAXP = 72, foot = new THREE.PlaneGeometry( 1, 2 ).rotateX( - Math.PI / 2 ), fade = new THREE.InstancedBufferAttribute( new Float32Array( MAXP ), 1 ); foot.setAttribute( 'aRow', fade );
	const prints = new THREE.InstancedMesh( foot, mat( S.LIT_VERT, S.PRINT_FRAG, { uMap: { value: footTex } }, { transparent: true, depthWrite: false, side: THREE.DoubleSide } ), MAXP ); prints.frustumCulled = false; prints.renderOrder = 2; scene.add( prints ); const life = new Float32Array( MAXP ), dry = new Float32Array( MAXP ).fill( 1 ), D = new THREE.Object3D(); let next = 0; D.scale.setScalar( 0 ); D.updateMatrix(); for ( let i = 0; i < MAXP; i ++ ) prints.setMatrixAt( i, D.matrix );
	// heading: the way the foot points, 0 is toward the end of the pier
	function print( x, z, heading = 0, s = 0.36, seconds = 26 ) { const i = next ++ % MAXP; D.position.set( x, 0.015 + ( i % 9 ) * 0.0012, z ); D.rotation.set( 0, heading, 0 ); D.scale.set( s * ( i & 1 ? 1 : - 1 ), 1, s ); D.updateMatrix(); prints.setMatrixAt( i, D.matrix ); prints.instanceMatrix.needsUpdate = true; life[ i ] = 1; dry[ i ] = seconds; }
	const wipe = () => { life.fill( 0 ); };

	// ---------------------------------------------------------------- spray

	const SP = 2600, sg = new THREE.BufferGeometry(), sv = new Float32Array( SP * 3 ), so = new Float32Array( SP * 3 ); for ( let i = 0; i < SP; i ++ ) { so.set( [ span( - 5, 5 ), - 0.6, span( - 1.6, 1.6 ) ], i * 3 ); sv.set( [ span( - 1.8, 1.8 ), span( 4.5, 12.5 ), span( - 1.2, 2.6 ) ], i * 3 ); }
	sg.setAttribute( 'position', new THREE.BufferAttribute( so, 3 ) ); sg.setAttribute( 'aV', new THREE.BufferAttribute( sv, 3 ) ); const burst = { value: 9 }, sprayAt = { value: new THREE.Vector3() }, spray = new THREE.Points( sg, mat( S.SPRAY_VERT, S.SPRAY_FRAG, { uBurst: burst, uFrom: sprayAt }, { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending } ) ); spray.frustumCulled = false; spray.visible = false; scene.add( spray );
	function splash( x, z ) { sprayAt.value.set( x, 0, z ); burst.value = 0; spray.visible = true; }

	// ---------------------------------------------------------------- the catch report, nailed to the last post

	const card = canvasTex( 256, 320, ( g, w, h ) => { g.fillStyle = '#e9e6d6'; g.fillRect( 0, 0, w, h ); g.fillStyle = '#23201c'; g.font = '700 31px "Arial Narrow", Arial, sans-serif'; g.fillText( 'CATCH REPORT', 20, 44 ); g.font = '23px Arial, sans-serif'; [ 'Weight:  102 u', 'Length:  not seen', 'Name:' ].forEach( ( t, i ) => g.fillText( t, 20, 104 + i * 50 ) ); g.fillRect( 20, 258, w - 40, 2.5 ); } );
	const form = add( box( 0.30, 0.375, 0.008 ), lit( [ 0.95, 0.95, 0.95 ], { map: card, grain: 0 } ), 4.2, 0.90, END + 0.12 ); form.rotation.y = - 0.62; form.visible = false;

	function live( dt, t, z ) {

		swell.value += ( 1 - swell.value ) * ( 1 - Math.exp( - dt * 0.5 ) ); burst.value += dt; if ( burst.value > 3.2 ) spray.visible = false;
		for ( const r of rods ) { r.now += ( r.bend - r.now ) * ( 1 - Math.exp( - dt * 9 ) ); r.segs.forEach( ( s, k ) => { s.rotation.z = - r.now * ( 0.10 + 0.07 * k ) * ( 1 + 0.10 * Math.sin( t * 31 + k ) * r.now ); } ); }
		for ( const [ i, b ] of buoys.entries() ) { b.group.visible = z < - 150 || b.on > 0; b.y += ( b.to - b.y ) * ( 1 - Math.exp( - dt * 1.6 ) ); b.group.position.y = SEA + b.y + 0.22 * Math.sin( t * 0.9 + i * 1.7 ); b.group.rotation.set( 0.10 * Math.sin( t * 0.8 + i ), 0, 0.12 * Math.sin( t * 0.67 + i * 2.1 ) ); const k = 1 - Math.exp( - dt * 5 ); b.lamp.value += ( b.on * 9 - b.lamp.value ) * k; b.sign.value += ( b.on * 1.9 - b.sign.value ) * k; }
		let live_ = false; for ( let i = 0; i < MAXP; i ++ ) if ( life[ i ] > 0 ) { life[ i ] = Math.max( 0, life[ i ] - dt / dry[ i ] ); fade.array[ i ] = Math.min( 1, life[ i ] * 2.2 ); live_ = true; } else fade.array[ i ] = 0; if ( live_ ) fade.needsUpdate = true;

	}

	return { cars: [], stool: new THREE.Group(), form, wallM: null, silRT: null, live, print, wipe, splash, swell, gate, rods, buoys, jug, drawBoard, board: { x: TX, z: TZ, y: yOf }, bulb: bulb.uniforms.uK, bulb2: bulb2.uniforms.uK, end: END, sea: SEA };

}
