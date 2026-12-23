// Tape 3: Fishing pier. The molecular ion of this alcohol never appears, so neither does the thing itself.
// You find wet prints, and what it left behind. Water shows it: a wave, a jug of D2O. Then it dries, and it's gone again.

import * as THREE from 'three';

export function tape3( A ) {

	const { G, P, seen, wait, tween, until, say, goal, dim, place, gone, around, glitch, walkTo, read, ask, hold, wide, snd, aim, rand, pick, lampOf, pathX, soft, amb, drawTrace, cutaway, rowGoal, interpRow, setFF, setWalk, intro, outro, finish, onLens, W, U, T, vis, cam } = A;
	const { print, wipe, splash, swell, gate, rods, buoys, jug, drawBoard, board, bulb, bulb2 } = W.place, lerp = THREE.MathUtils.lerp, clamp = THREE.MathUtils.clamp;
	const at = v => T.ROWS.indexOf( v ), zOf = v => W.rowZ( at( v ) ), dimRow = ( v, s, sharp ) => dim( at( v ), lampOf( T.ROW_T[ at( v ) ] ), s, sharp );
	const D = - 186.2, here = () => pathX( P.z ), wet = ( k, s ) => { const a = vis.water.value; return tween( s, q => { vis.water.value = lerp( a, k, q ); } ); };

	// ---------------------------------------------------------------- it walks

	const foot = ( x, z, h, s, secs, f = 1 ) => { print( x, z, h, s, secs ); snd.slap( around( { x, y: - 1.4, z } ), f ); };
	// prints along a line, left and right in turn. Nobody is making them
	async function walkPrints( pts, { pace = 0.24, stride = 1.15, s = 0.58, secs = 24, look = false, f = 1, pass } = {} ) {

		let side = 1; for ( let i = 0; i < pts.length - 1; i ++ ) { const [ x0, z0 ] = pts[ i ], [ x1, z1 ] = pts[ i + 1 ], L = Math.hypot( x1 - x0, z1 - z0 ), n = Math.max( 1, Math.round( L / stride ) ), h = Math.atan2( - ( x1 - x0 ), - ( z1 - z0 ) ), nx = ( z1 - z0 ) / L, nz = - ( x1 - x0 ) / L;
			for ( let k = i ? 1 : 0; k <= n; k ++ ) { const q = k / n, x = lerp( x0, x1, q ), z = lerp( z0, z1, q ); side = - side; foot( x + nx * 0.36 * side, z + nz * 0.36 * side, h + 0.10 * side, s, secs, f ); if ( look ) G.guide = aim( x * 0.7, 0.2, z ); vis.group.position.set( x, 0, z ); pass?.( z ); await wait( pace ); } }

	}
	// each wrong answer: one step nearer, and its breath on the lens
	function near( n ) { const z = P.z - [ 2.7, 1.9, 1.2 ][ n - 1 ]; place( here(), z - 1.3, 1 ); for ( const s of [ - 1, 1 ] ) foot( here() + 0.36 * s, z, Math.PI + 0.08 * s, 0.58, 14, 1.2 ); G.fogTo = 0.14 + 0.12 * n; snd.other( [ 0.1, 0.2, - 1.2 ], 0.4 + 0.15 * n ); if ( ! soft() ) snd.sting( 0.12 + 0.10 * n ); }
	const clear = () => { G.fogTo = 0; };

	// ---------------------------------------------------------------- set pieces

	async function tackle() {

		G.quiet = true; setFF( false ); G.guide = aim( 3.6, 2.4, - 71 ); G.guideRate = 2; await wait( 0.7 ); say( '[a reel screams]', 3 );
		for ( let i = 4; i >= 0; i -- ) { rods[ i ].bend = 1.5; snd.reel( around( { x: 3.4, y: 0.6, z: - 66 - i * 2.5 } ), 0.8 ); tween( 0.75, () => {} ).then( () => { rods[ i ].bend = 0; } ); await wait( 0.38 ); }
		await wait( 0.35 ); snd.thump( [ 0, - 2, 0 ] ); if ( ! soft() ) G.shake = 0.7; await wait( 0.7 ); snd.thump( [ 0, - 2, 6 ] ); G.guide = null; G.guideRate = 0; say( 'Something just went under the pier.', 3.2 ); await wait( 0.6 ); G.quiet = false;

	}

	// a wave breaks over the rail. For one second, water is running down something
	async function wave() {

		G.quiet = true; G.hold = true; setFF( false ); G.behind = false; snd.still = true; const z = P.z - 6.2; G.guide = aim( here(), 2.2, z ); G.guideRate = 1.6; await wait( 1.7 );
		snd.crash(); say( '[a wave hits the pier]', 2.6 ); swell.value = 3.4; await wait( 0.45 ); splash( here() - 0.5, z + 1.2 ); if ( ! soft() ) G.shake = 0.7; place( here(), z, 0.95 ); await wait( 0.55 );
		if ( ! soft() ) { snd.sting( 0.95 ); G.shake = 1; } onLens( 'drop', 0.33, 0.42, 26, 4 ); onLens( 'drop', 0.68, 0.30, 34, 4.5 ); await wet( 1, 0.14 ); await wait( 1.35 ); snd.creak( around( vis.group.position ), 0.5, 0.6 ); await wet( 0, 1.5 ); gone();
		for ( const s of [ - 1, 1 ] ) print( here() + 0.5 * s, z, Math.PI, 0.62, 40 ); snd.still = false; await wait( 0.4 ); say( 'I can only see it when it’s wet.', 3.6 ); G.guide = null; G.guideRate = 0; G.hold = false; await wait( 0.8 ); G.quiet = false; G.behind = true;

	}

	// it goes up the depth gauge, and leaves a mark at every piece the spectrum has
	async function climb() {

		const list = []; for ( const [ i, mz ] of T.scan.order.entries() ) {

			const rel = T.MASS.find( m => m.mz === mz ).rel; list.push( [ mz, rel, 0.3 ] ); drawBoard( list ); G.guide = aim( board.x, board.y( mz ) - 0.6, board.z ); snd.slap( around( { x: board.x, y: board.y( mz ) - 1.6, z: board.z } ), 1.5 ); tween( 0.35, k => { seen.ms = i + k; } );
			await tween( i === 2 ? 1.5 : 0.95, k => { if ( k > 0.5 && list.at( - 1 )[ 2 ] < 1 ) { list.at( - 1 )[ 2 ] = 1; drawBoard( list ); } } );

		}

	}
	async function above() {

		snd.drip(); onLens( 'drop', 0.57, 0.36, 30, 5.5 ); await wait( 1.4 ); snd.drip(); onLens( 'drop', 0.42, 0.52, 42, 5.5 ); say( '[water drips on the lens]', 3 ); await wait( 1.9 ); if ( soft() ) return;
		G.hold = true; say( 'It’s above me.', 2.2 ); G.zoom = 1; G.guide = aim( here() + 0.2, 9.5, P.z - 3.2 ); G.guideRate = 2.4; await wait( 2.4 ); snd.hush( true, 0.05 ); await wait( 0.9 );
		snd.drop( [ 0, - 1, 2.2 ] ); snd.thump( [ 0, - 1, 2.2 ] ); snd.sting( 0.8 ); G.shake = 1; say( '[it lands behind you]', 2.4 ); for ( const s of [ - 1, 1 ] ) print( here() + 0.4 * s, P.z + 2.2, 0, 0.62, 24 ); await wait( 1.2 ); snd.hush( false ); G.guideRate = 0; G.hold = false;

	}

	const sp = 0.056, marks = skip => { W.clearMarks(); T.PROTONS.forEach( ( p, i ) => { if ( i === skip || i >= seen.nmr ) return; p.lines.forEach( ( _, k ) => W.drawFoot( p.ppm + ( ( p.lines.length - 1 ) / 2 - k ) * sp, p.show[ k ] ) ); W.writeOnGlass( p.ppm, `${ p.H } H`, Math.max( ...p.show ) ); } ); };
	async function steps() {

		W.clearMarks(); seen.nmr = 0; seen.part = 0; G.quiet = true;
		for ( const [ i, p ] of T.PROTONS.entries() ) {

			const x = W.paneX( p.ppm ), n = p.lines.length, top = Math.max( ...p.show ); G.guide = aim( x * 0.7, 0, D ); place( x, D - 0.5, 0.9 ); await wait( i ? 0.75 : 0.5 ); say( p.says, 2.8 );
			for ( let k = 0; k < n; k ++ ) { W.drawFoot( p.ppm + ( ( n - 1 ) / 2 - k ) * sp, p.show[ k ] ); snd.slap( around( { x, y: - 1.4, z: D } ), 0.5 + 1.1 * p.show[ k ] ); if ( ! soft() ) G.shake = Math.max( G.shake || 0, 0.18 * p.show[ k ] ); seen.part = k + 1; drawTrace(); await wait( 0.55 ); }
			await wait( 0.2 ); W.writeOnGlass( p.ppm, `${ p.H } H`, top ); snd.squeak( clamp( x / 6, - 1, 1 ) ); seen.nmr = i + 1; seen.part = 0; drawTrace(); await wait( 0.55 );

		}
		gone(); G.guide = null;

	}

	// heavy water. The O–H gives its H to it, and that print goes
	async function pour() {

		G.guide = aim( - 3.2, 0.2, - 183.4 ); G.guideRate = 2.2; await wait( 0.7 ); snd.pour(); tween( 0.7, k => { jug.rotation.z = - 1.52 * k; jug.position.y = 0.17 * k; } ); await wait( 0.5 ); U.uWash.value = 0; U.uWashA.value = 1; let washed = false, shown = false;
		G.guide = aim( - 1.4, 0.2, D );
		await tween( 3.6, k => {

			const w = U.uWash.value = 1.3 * k; if ( w > 0.17 && ! washed ) { washed = true; seen.gone = 0; marks( 0 ); drawTrace(); }
			if ( w > 0.62 && ! shown ) { shown = true; place( 0.7, D + 0.3, 0.72 ); wet( 0.95, 0.12 ); G.guide = aim( 0.5, 1.8, D ); if ( ! soft() ) { snd.sting( 0.75 ); G.shake = 0.8; } say( '[the water runs around something]', 3 ); }

		} );
		await wait( 0.5 ); wet( 0, 1.3 ).then( gone ); await tween( 1.6, k => { U.uWashA.value = 1 - k; } ); G.guide = null; G.guideRate = 0;

	}

	async function bells() {

		seen.mode = 'c13'; seen.c = 0; seen.dept = 0; drawTrace(); G.quiet = true;
		for ( const [ i, b ] of buoys.entries() ) { b.on = 1; b.to = 0; snd.bell( around( { x: b.pos.x * 0.6, y: - 2, z: - 214 } ), 0.4 + 0.6 * T.CARBONS[ i ].h ); seen.c = i + 1; drawTrace(); G.guide = aim( b.pos.x * 0.55, - 1.2, - 221 ); if ( ! i ) say( '[a bell, out on the water]', 3 ); await wait( i ? 1.35 : 1.9 ); }
		G.guide = aim( 0, - 1.4, - 221 );

	}
	async function dept() {

		G.guide = aim( - 4, - 1.4, - 221 ); say( '[the bells stop]', 2.4 ); snd.still = true; await wait( 1.9 );
		buoys[ 0 ].on = 0; snd.relay( - 0.5 ); tween( 1, k => { seen.dept = Math.max( seen.dept, 0.34 * k ); } ); say( '[the light on 73 goes out]', 2.6 ); await wait( 2.2 );
		buoys[ 1 ].to = - 7; G.guide = aim( 1, - 1.8, - 221 ); snd.splash( [ 1, - 2, - 13 ], 1 ); if ( ! soft() ) G.shake = 0.4; say( '[34 is pulled under]', 2.6 ); tween( 1.2, k => { seen.dept = 0.34 + 0.66 * k; } ); await wait( 1.4 ); buoys[ 2 ].to = buoys[ 3 ].to = 1.1; await wait( 1.2 ); snd.still = false; G.guide = null;

	}

	// it wants the camera
	async function lens() {

		if ( soft() ) return; G.quiet = true; G.hold = true; for ( const b of buoys ) b.on = 0; G.torch = 0; G.batt = true; snd.hush( true, 0.05 ); snd.still = true; G.guide = aim( here(), 0.4, P.z - 3 ); G.guideRate = 1.4; await wait( 1.5 );
		say( '[wet footsteps, all around you]', 3 ); for ( let i = 0; i < 15; i ++ ) { const a = i / 15 * Math.PI * 2, r = 1.9 - i * 0.03; foot( here() + Math.sin( a ) * r, P.z - Math.cos( a ) * r, - a + Math.PI / 2, 0.50, 18, 0.7 ); if ( i === 3 ) { snd.click(); G.torch = 18; } await wait( 0.15 - i * 0.005 ); }
		await wait( 0.7 ); G.fogTo = 1; snd.other( [ 0, 0.1, - 0.8 ], 1 ); await wait( 1.7 ); onLens( 'print', 0.52, 0.60, 235, 6 ); snd.slap( [ 0, 0, - 0.5 ], 2.6 ); snd.sting( 1 ); G.shake = 1; glitch( 0.25 ); await wait( 1.5 ); say( '[something wet slides down the glass]', 3 ); await wait( 2.4 ); clear(); snd.hush( false ); snd.still = false; G.batt = false; G.guide = null; G.guideRate = 0; G.hold = false;

	}

	// ---------------------------------------------------------------- the script

	async function script() {

		await intro(); say( 'Sunday, 5:05 in the morning. I drove until the road ran out.', 4.8 );
		await walkTo( - 4, 'Walk out on the pier' ); say( 'This pier has numbers, too.', 3.2 );
		await walkTo( - 12, 'Keep walking' ); snd.turnstile( [ 0.2, - 0.4, 17 ] ); tween( 1.5, k => { gate.rotation.y = k * 2.094; } ); say( '[behind you, the turnstile turns]', 3.2 );
		await walkTo( - 21, 'Keep walking' );

		// ---- the wide band, and somebody walking who isn't there
		G.quiet = true; snd.still = true; say( '[the waves stop]', 2.6 ); await wait( 1.6 );
		const gone_ = {}; place( 0.4, - 62, 1 ); say( '[wet footsteps, coming this way]', 3.4 ); G.guideRate = 1.5; await walkPrints( [ [ 0.9, - 61 ], [ - 0.6, - 44 ], [ here(), P.z - 2.9 ] ], { look: true, pace: soft() ? 0.26 : 0.215, secs: 40, pass: z => { for ( const v of [ 3200, 3350, 3450 ] ) if ( ! gone_[ v ] && z > zOf( v ) - 1 ) { gone_[ v ] = true; dimRow( v, 2.2 ); G.torch = 16; } } } ); dim( 1, lampOf( T.ROW_T[ 1 ] ), 3 ); await wait( 0.9 ); say( 'There’s nobody making them.', 3.4 ); G.guideRate = 0; await wait( 1.2 );
		let breathed = false; await read( aim( 0.1, 3.0, - 40 ), 3.6, 'Hold the frame on the dark rows', p => { seen.ir = lerp( 4000, 3080, p ); if ( p > 0.5 && ! breathed ) { breathed = true; G.fogTo = 0.75; snd.other( [ 0, 0.1, - 0.9 ], 0.9 ); say( '[breath, on the lens]', 2.6 ); } } );
		G.fogTo = 0.25; hold( 0.1, 2.9, - 40, 7, 1.1 ); await ask( 'oh', near ); clear();
		say( 'An alcohol. And it’s standing right in front of me.', 3.8 ); await wait( 2.2 ); say( '[it walks around you]', 2.6 ); await walkPrints( [ [ here() + 0.2, P.z - 2.4 ], [ here() + 1.9, P.z - 0.4 ], [ here() + 1.2, P.z + 4 ] ], { pace: 0.34, stride: 0.95 } ); gone(); snd.still = false; G.torch = 7;
		let floor = 1735, walking = true; until( () => { if ( walking ) seen.ir = Math.min( seen.ir, clamp( interpRow( P.z - 5 ), floor, 3080 ) ); return ! walking; } );
		G.quiet = false; G.behind = true;
		await walkTo( - 45, 'Keep walking' ); dimRow( 2970, 0.9, true ); say( '2970. That’s only C–H.', 2.8 );
		await walkTo( - 60, 'Keep walking' ); await tackle();
		await walkTo( - 82, 'Keep walking' ); await wave();
		await walkTo( - 97.5, 'Keep walking' ); floor = 1560; say( '1710 and 1650 are both lit. No C=O, and no C=C.', 4.4 );
		await walkTo( - 109, 'Keep walking' ); floor = 620; dimRow( 1460, 1.4 ); await walkTo( - 116, 'Keep walking' ); dimRow( 1375, 1.4 );
		await walkTo( - 121, 'Keep walking' ); await cutaway( aim( - 13, - 2.7, P.z - 9 ), aim( - 0.4, 0.9, P.z + 1.4 ), 2.4, true, () => { place( - 1.2, P.z + 3.6, 0.8, { water: 1 } ); } ); await wait( 0.5 ); say( 'That was filmed from the water.', 3.2 );
		await walkTo( - 129, 'Keep walking' ); dimRow( 1165, 0.9, true ); say( '1165. There’s the C–O, and it’s a single bond.', 4 ); await walkTo( - 138, 'Keep walking' ); dimRow( 1000, 1.6 ); dimRow( 900, 1.6 );

		// ---- the depth gauge
		await walkTo( - 149, 'Go to the end of the pier' ); G.behind = false; walking = false; seen.ir = 640; for ( let r = 0; r < T.ROWS.length; r ++ ) if ( rowGoal[ r ] > 0.01 ) { dim( r, 0, 1.2 ); await wait( 0.12 ); }
		G.torch = 11; await walkTo( - 161, 'Go to the end of the pier' ); G.quiet = true; snd.still = true; snd.hush( true, 0.4 ); await wait( 1.8 );
		seen.mode = 'ms'; seen.ms = 0; seen.m = false; drawBoard(); snd.relay( - 0.4 ); snd.hush( false ); bulb.value = 16; U.uFloodP.value.set( - 9.9, 6.9, - 168.6 ); tween( 0.25, k => { U.uFlood.value = 150 * k; } ); say( '[a light comes on over a depth gauge]', 3 ); G.guide = aim( board.x, 3.4, board.z ); G.guideRate = 2; await wait( 2.2 );
		say( '[something wet is climbing it]', 3.2 ); await climb(); await wait( 0.9 ); say( 'It stopped at 87.', 2.8 ); G.guideRate = 0;
		await read( aim( board.x, board.y( 79 ), board.z ), 3, 'Hold the frame on the top marks', null, wide() ? 1.7 : 1.35 ); tween( 0.6, k => { seen.ms = 5 + k; } ); await wait( 0.7 ); await above();
		hold( board.x, 5.4, board.z, 6.5, 1 ); await ask( 'ms', n => { onLens( 'drop', 0.3 + 0.17 * n, 0.3 + 0.06 * n, 30 + 12 * n, 6 ); snd.drip(); near( n ); } ); clear(); gone(); seen.m = true; drawTrace(); G.guide = null;
		say( 'It never gets here in one piece.', 3.6 ); await wait( 2.6 ); snd.relay( - 0.4 ); bulb.value = 0; await tween( 0.2, k => { U.uFlood.value = 150 * ( 1 - k ); } ); G.behind = true; snd.still = false;

		// ---- prints on the deck
		await walkTo( - 180.4, 'Go to the numbers on the deck' ); G.behind = false; G.quiet = true; gone(); wipe(); await wait( 0.6 ); snd.relay( 0.4 ); bulb2.value = 16; U.uFloodP.value.set( 1.4, 6.6, - 191.4 ); tween( 0.25, k => { U.uFlood.value = 300 * k; } ); G.torch = 5; seen.mode = 'nmr'; seen.nmr = 0; seen.gone = - 1; drawTrace(); G.guide = aim( 0, 0, D + 1 ); G.guideRate = 1.8;
		say( '[another light comes on]', 2.4 ); document.fonts?.load( '80px "Permanent Marker"' ).catch( () => {} ); await wait( 2 ); goal( 'Watch the deck' ); await steps(); G.guideRate = 0;
		A.replay( 'See the footsteps again', steps );
		await read( aim( W.paneX( 1.49 ), 0, D ), 1.8, 'Hold the frame on the four prints', null, wide() ? 1.9 : 1.7 ); await read( aim( W.paneX( 0.90 ), 0, D ), 1.8, 'Now the three', null, wide() ? 1.9 : 1.7 );
		await until( () => ! G.knocking ); A.replay( null ); G.quiet = true; hold( W.paneX( 1.15 ), 0, D, 2.6, wide() ? 1.15 : 1.2 ); await ask( 'nmr', near ); clear(); gone(); G.guide = null;
		say( 'That leaves two prints with one line each. One of them should be the O–H.', 5 ); await wait( 2.4 ); G.guide = aim( - 3.4, 0.3, - 183.1 ); G.zoom = 1.5; goal( 'Pour the D₂O over the prints' );
		await new Promise( done => A.replay( 'Pour the D₂O', async () => { done(); } ) ); A.replay( null ); goal( '' ); G.zoom = 1; await pour(); await wait( 0.4 );
		hold( W.paneX( 1.5 ), 0, D, 2.6, wide() ? 1.15 : 1.2 ); await ask( 'd2o', near ); clear(); gone(); G.guide = null; say( 'So it has one O–H, and one CH₃ with no neighbors.', 4 ); await wait( 1.6 ); snd.relay( 0.4 ); bulb2.value = 0; tween( 0.2, k => { U.uFlood.value = 300 * ( 1 - k ); } );

		// ---- four bells for six carbons
		{ const a = U.uSigma.value, b = U.uMist.value; tween( 5, k => { U.uSigma.value = lerp( a, Math.min( a, 0.0105 ), k ); U.uMist.value = b * lerp( 1, 0.22, k ); } ); }
		tween( 7, k => { G.pre = 1.6 * k; } ); G.torch = 12; await walkTo( - 199, 'Go to the end rail' ); say( 'The rail is broken here.', 2.8 ); await wait( 2 ); await bells(); await wait( 0.6 ); say( 'Four bells, six carbons. The two matching groups share.', 4.4 ); await wait( 3.4 ); await dept();
		A.replay( 'Ring the bells again', async () => { await bells(); await dept(); } ); await read( aim( 0, - 1.6, - 221 ), 2.4, 'Hold the frame on the buoys', null, 1.1 ); await until( () => ! G.knocking ); A.replay( null ); G.quiet = true;
		hold( - 2, - 1.4, - 221, 11, 1 ); await ask( 'dept', near ); clear(); gone(); G.guide = null; say( 'Tertiary. Three carbons and an O–H on that one, and nothing else.', 4.6 ); await wait( 2.6 ); await lens();

		// ---- the name
		G.quiet = true; W.form.visible = true; G.torch = 26; G.guide = aim( 4.2, 0.92, - 203.9 ); G.guideRate = 2; await walkTo( - 201, 'Read the card on the post' ); G.zoom = wide() ? 4.4 : 3.6; say( 'A catch report. Length: not seen.', 4.2 ); await wait( 4.2 ); G.zoom = 1; G.torch = 9; U.uFloodP.value.set( 3.2, 2.6, - 210 ); tween( 1.5, k => { U.uFlood.value = 70 * k; } );
		for ( const b of buoys ) { b.on = 0.5; b.to = 0; } place( - 1.3, - 207.4, 0.7, { y: - 1.0 } ); snd.splash( [ - 0.5, - 1, - 6 ], 0.6 ); await wait( 0.7 ); wet( 0.9, 0.7 ); say( '[something climbs out of the water]', 3 ); await wait( 1.4 );
		hold( - 1.2, 1.7, - 207.4, 2.3, 1 ); await ask( 'name', n => { place( [ - 1.1, - 0.9, - 0.7 ][ n - 1 ], [ - 206.4, - 205.4, - 204.6 ][ n - 1 ], 0.7, { y: [ - 0.5, 0, 0 ][ n - 1 ], water: 0.95 } ); G.fogTo = 0.12 * n; snd.slap( [ 0, - 1, - 3 ], 1.4 ); if ( ! soft() ) snd.sting( 0.12 + 0.10 * n ); } ); clear();
		await ending();

	}

	async function ending() {

		await outro(); // dark, then the sun
		G.fogged = 0; A.lens.length = 0; P.z = - 195.6; P.yaw = 0; P.pitch = 0.05; W.form.visible = true; wipe(); for ( const b of buoys ) { b.on = 0; b.to = 0; } U.uFlood.value = 0; G.pre = 0; place( 0.4, - 203.2, 0.86, { face: false, water: 0.8 } ); vis.group.rotation.y = - 2.2; vis.reveal.value = 0; U.uSigma.value = 0.0135; U.uMist.value = 0.5; U.uSun.value = 0.05;
		amb.a.setRGB( 0.105, 0.085, 0.115 ); amb.b.setRGB( 0.045, 0.062, 0.125 ); await tween( 1.8, k => { W.tape.uFade.value = k; } );
		G.guide = new THREE.Vector3( 0.4, 2.3, - 203.2 ); G.guideRate = 1.1; tween( 13, k => { U.uSun.value = 0.05 + 0.95 * k; } ); await wait( 3.4 );
		snd.dawn(); say( 'It’s only a molecule.', 3.4 ); tween( 6, k => { vis.reveal.value = k; } ); await wait( 3.2 ); snd.gull( 0.6 ); await wait( 2 );
		say( 'It was here the whole time. It just won’t stay in one piece long enough to weigh.', 6 ); await wait( 3 ); snd.gull( - 0.5 ); await wait( 3.4 ); finish();

	}

	// ---------------------------------------------------------------- things that happen around you

	const events = {
		// something runs across the deck, rail to rail
		run() { const d = pick( [ - 1, 1 ] ), z = P.z - rand( 5.5, 12 ), n = 7; let t = 0, k = 0; return dt => { t += dt; while ( k < n && t > k * 0.085 ) { const x = lerp( - 3.1 * d, 3.1 * d, k / ( n - 1 ) ); foot( x, z + ( k & 1 ? 0.22 : - 0.22 ), - d * Math.PI / 2, 0.52, 15, 0.8 ); k ++; } if ( t > 1.0 ) { snd.splash( around( { x: 5 * d, y: - 3, z } ), 0.7 ); return true; } return false; }; },
		// a hand along the rail, post by post
		rail() { const d = pick( [ - 1, 1 ] ), z0 = P.z - 15; let t = 0, k = 0; return dt => { t += dt; while ( k < 9 && t > k * 0.16 ) { snd.tick( around( { x: 3.6 * d, y: 0.9, z: z0 + k * 2.3 } ) ); k ++; } return k >= 9; }; },
		// something big passes under the boards, toward you
		under() { let k = 0, t = 0; return dt => { t += dt; while ( k < 5 && t > k * 0.42 ) { snd.thump( [ 0, - 2, - 12 + k * 5 ] ); if ( k === 2 && ! soft() ) G.shake = 0.45; k ++; } return k >= 5; }; },
		splash() { snd.splash( [ pick( [ - 1, 1 ] ) * rand( 5, 9 ), - 4, rand( - 9, 5 ) ], 0.8 ); return () => true; },
		gull() { snd.gull( rand( - 0.9, 0.9 ) ); return () => true; },
		horn() { snd.horn(); say( '[a foghorn, far out]', 2.6 ); return () => true; }
	};
	// turn round, and the prints stop a little nearer than last time
	const behind = d => { for ( let i = 0; i < 6; i ++ ) print( here() + ( i & 1 ? 0.36 : - 0.36 ), P.z + d + ( 5 - i ) * 1.05, 0, 0.58, 22 ); snd.slap( [ 0, - 1.2, d ], 1.2 ); };

	return { script, events, behind, looks: [ 'run', 'under', 'run', 'rail', 'run', 'under' ], hears: [ 'horn', 'splash', 'gull' ], pieces: { tackle, wave, climb, above, steps, pour, bells, dept, lens } };

}
