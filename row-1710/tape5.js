// Tape 5: the lab. It is made of five pieces, and it can't decide what order they go in. There are no names to choose from:
// you put it together. Then it comes apart, goes back together another way, and you do it again.

import * as THREE from 'three';

export function tape5( A ) {

	const { G, P, seen, wait, tween, until, say, goal, dim, place, gone, around, glitch, walkTo, read, ask, build, hold, wide, snd, aim, rand, pick, lampOf, pathX, soft, amb, drawTrace, rowGoal, rowRate, rowNow, interpRow, setFF, intro, outro, finish, show, W, U, T, vis, ghost, cam } = A;
	const L = W.place, { hoods, burners, board, stools, old, bench } = L, lerp = THREE.MathUtils.lerp, clamp = THREE.MathUtils.clamp, Q = Math.PI / 2, HEAD = L.head, V = () => new THREE.Vector3();
	const at = v => T.ROWS.indexOf( v ), dimRow = ( v, s, sharp ) => dim( at( v ), lampOf( T.ROW_T[ at( v ) ] ), s, sharp ), here = () => pathX( P.z );
	const hit = k => { if ( ! soft() ) { snd.sting( k ); G.shake = Math.min( 1, k + 0.1 ); } };
	// this tape changes samples halfway through, so put the first one back in
	const sample = S => { T.MASS = S.mass; T.scan.order = S.order; T.PROTONS = S.protons.map( p => ( { ...p, lines: [ 1 ] } ) ); }; sample( T.A );

	// ---------------------------------------------------------------- lights that aren't rows. One can shine at a time

	const flood = ( x, y, z, k, [ r, g, b ] = [ 0.86, 1, 0.92 ] ) => { U.uFloodP.value.set( x, y, z ); U.uFloodC.value.setRGB( r, g, b ); U.uPort.value.set( 0, 0, 0, 0 ); U.uFlood.value = k; };
	const hoodLight = ( i, k ) => { hoods.forEach( ( h, j ) => { h.k.value = j === i ? 4 * k : 0; } ); flood( - 5.1, 1.98, hoods[ i ].z, 5.5 * k ); };
	// lit from your side of the room, so you can see what it is made of
	const work = k => { L.spare.value = 1.2 * k; flood( - 1.7, 2.85, - 163.6, 24 * k ); };
	const front = k => { L.spare.value = 5 * k; for ( const h of hoods ) h.k.value = 0; flood( 0, 2.95, - 169.7, 16 * k ); };

	// ---------------------------------------------------------------- the five pieces

	const R = [ 'COK', 'CKO', 'KOC', 'OKC', 'KCO', 'OCK' ], to = vis.move.map( V ), tied = [ 1, 1, 1, 1 ]; let pull = 5; // R: the six orders. to: where each piece is headed
	const air = [ [ 0, 0, 0 ], [ 0.6, - 3.2, 3.6 ], [ - 0.4, - 5.4, - 3.4 ], [ 0.3, - 1.6, - 4.6 ], [ 0, - 7.4, 2.8 ] ].map( p => new THREE.Vector3( ...p ) ); // where each piece hangs when it isn't joined, from the ring
	until( dt => { const k = 1 - Math.exp( - dt * pull ); vis.move.forEach( ( m, q ) => m.lerp( to[ q ], k ) ); vis.join.forEach( ( j, i ) => { vis.join[ i ] = j + ( tied[ i ] - j ) * k; } ); return false; } );
	const loose = q => to[ q ].copy( air[ q ] ).sub( vis.mids[ vis.a ][ q ] ), whole = ( now = false ) => { to.forEach( v => v.set( 0, 0, 0 ) ); tied.fill( 1 ); vis.drift = 0; if ( now ) { vis.move.forEach( m => m.set( 0, 0, 0 ) ); vis.join.fill( 1 ); } };
	const apart = ( now = false ) => { for ( let q = 1; q < 5; q ++ ) loose( q ); to[ 0 ].set( 0, 0, 0 ); tied.fill( 0 ); vis.drift = 1; if ( now ) { vis.move.forEach( ( m, q ) => m.copy( to[ q ] ) ); vis.join.fill( 0 ); } };
	const form = i => { vis.move.forEach( ( m, q ) => m.add( vis.mids[ vis.a ][ q ] ).sub( vis.mids[ i ][ q ] ) ); vis.a = i; vis.k = 0; };
	const crack = ( k = 1 ) => { if ( vis.group.visible ) snd.snap( around( vis.group.position ) ); if ( ! soft() ) G.shake = Math.max( G.shake || 0, 0.22 * k ); };
	async function morph( i, s = 0.7 ) { if ( i === vis.a ) return; vis.b = i; vis.k = 0; crack(); await tween( s, k => { vis.k = k; } ); vis.a = i; vis.k = 0; crack( 0.7 ); }
	const stand = ( x, z, s = 1 ) => { vis.only = - 1; vis.spin = 0; place( x, z, s ); };
	const alone = ( q, x, y, z, s = 1 ) => { place( x, z, s, { y, face: false } ); vis.only = q; vis.spin = 0; vis.group.rotation.set( 0, - Q, 0 ); };

	// what you have put in the five places, as the thing in front of you sees it
	const KEY = 'RCKOM'; let was = '';
	function follow( slots ) {

		const now = slots.join(); if ( now === was ) return; was = now; const s = slots[ 0 ] === 'M' || slots[ 4 ] === 'R' ? [ ...slots ].reverse() : slots, mid = s.slice( 1, 4 ); let best = 0, top = - 1;
		R.forEach( ( k, i ) => { const n = [ 0, 1, 2 ].reduce( ( a, j ) => a + ( mid[ j ] === k[ j ] ), 0 ) + ( i === vis.a ? 0.1 : 0 ); if ( n > top ) { top = n; best = i; } } ); if ( best !== vis.a ) form( best );
		const ok = [ s[ 0 ] === 'R', ...[ 0, 1, 2 ].map( j => mid[ j ] === R[ best ][ j ] ), s[ 4 ] === 'M' ]; for ( let q = 1; q < 5; q ++ ) loose( q );
		ok.forEach( ( o, j ) => { if ( o ) to[ KEY.indexOf( s[ j ] ) ].set( 0, 0, 0 ); } ); let new_ = false; for ( let j = 0; j < 4; j ++ ) { const t = ok[ j ] && ok[ j + 1 ] ? 1 : 0; if ( t && ! tied[ j ] ) new_ = true; tied[ j ] = t; } vis.drift = ok.every( o => o ) ? 0 : 1; if ( new_ ) crack( 0.8 );

	}

	// ---------------------------------------------------------------- set pieces

	async function lightsUp() { G.quiet = true; say( '[the lights come on by themselves, one row after another]', 4 ); for ( let r = 0; r < T.ROWS.length; r ++ ) { rowGoal[ r ] = 1; rowRate[ r ] = 7; snd.tube( clamp( 1 - r / 14, 0.12, 1 ) ); await wait( 0.17 ); } G.quiet = false; }

	// a stool gets out of the way of something
	async function stool() {

		G.quiet = true; setFF( false ); const q = stools.filter( q => q.x > 0 && q.z < P.z - 5 ).sort( ( a, b ) => b.z - a.z )[ 0 ], x0 = q.x; G.guide = aim( 1.1, 0.7, q.z ); await wait( 0.7 ); snd.scrape( around( { x: 1.2, y: - 1.4, z: q.z } ), 1.5 ); say( '[a stool slides out, across the tile]', 3 );
		await tween( 1.5, k => { q.x = lerp( x0, 0.80, k ); q.a += 0.02; L.setStools(); } ); await wait( 1.6 ); say( 'Nobody sat on it. I hope.', 2.6 ); G.guide = null; await wait( 0.6 ); G.quiet = false;

	}

	// it puts itself together, wrong, and again, and again
	async function assemble() {

		G.quiet = G.hold = true; setFF( false ); const z = P.z - 10.8; stand( 0.1, z ); vis.a = 4; apart( true ); G.guide = aim( 0.05, 1.5, z ); G.guideRate = 2; G.zoom = wide() ? 1.35 : 1.15; say( '[something is moving, past the dark lights]', 3 ); await wait( 2.6 );
		pull = 3.4; whole(); await wait( 0.45 ); crack(); await wait( 0.3 ); crack(); hit( 0.45 ); await wait( 1.1 ); say( 'It put itself together.', 2.6 ); await wait( 1.4 ); await morph( 2 ); await wait( 0.5 ); await morph( 5, 0.5 ); await wait( 0.35 ); await morph( 3, 0.4 ); say( 'It can’t decide how it goes.', 3 ); await wait( 2.2 );
		pull = 7; apart(); to[ 0 ].set( 0.3, - 7.2, - 1.5 ); to[ 1 ].y -= 4.4; to[ 2 ].y -= 2.6; to[ 3 ].y -= 5.6; to[ 4 ].y -= 0.8; vis.drift = 0; snd.drop( around( { x: 0, y: - 1, z } ) ); say( '[it falls apart]', 2.2 ); await wait( 0.75 ); snd.skitter( - 0.7, 0.8, 1.1 ); glitch( 0.3 ); await wait( 0.12 ); gone(); whole( true ); vis.a = 0; pull = 5;
		G.zoom = 1; G.guide = null; G.guideRate = 0; G.hold = G.quiet = false;

	}

	// the ones you have already named, put away
	async function hood( i, a, b, t = 3 ) {

		G.quiet = G.hold = true; setFF( false ); G.guide = aim( - 5.1, 1.45, hoods[ i ].z ); G.guideRate = 2.6; await wait( 1.1 ); snd.relay( - 0.7 ); hoodLight( i, 1 ); G.zoom = wide() ? 1.35 : 1.15; if ( ! i ) hit( 0.5 ); await wait( 0.7 ); say( a, t ); await wait( t ); if ( b ) { say( b, t ); await wait( t ); }

	}
	function leave() { for ( const h of hoods ) h.k.value = 0; U.uFlood.value = 0; snd.relay( - 0.7 ); G.zoom = 1; G.guide = null; G.guideRate = 0; G.hold = G.quiet = false; }

	// a ring comes rolling down the aisle
	async function roll() {

		G.quiet = G.hold = true; G.behind = false; setFF( false ); snd.still = true; snd.hush( true, 0.1 ); G.torch = 15; G.guide = aim( 0, 0.95, P.z - 9 ); G.guideRate = 2; await wait( 1.3 ); say( '[something is rolling. It has corners]', 3.4 );
		const z0 = P.z - 25, z1 = P.z - 2.6, r = 0.60; alone( 0, 0, 0, z0 ); const g = vis.group; let n = 0;
		await tween( 4.4, k => { const z = lerp( z0, z1, k ); g.position.set( here() - 0.5 + 0.35 * Math.sin( z * 0.35 ), 0, z ); g.rotation.set( 0, 0.62 * Math.cos( z * 0.35 ), 0.05 * Math.sin( z * 0.8 ) ); vis.spin = ( z - z0 ) / r; const s = Math.floor( vis.spin / ( Math.PI / 3 ) ); if ( s > n ) { n = s; snd.clunk( around( { x: g.position.x, y: - 1.4, z } ), lerp( 2.2, 0.8, k ) ); if ( ! soft() && k > 0.6 ) G.shake = Math.max( G.shake || 0, 0.16 ); } } );
		G.guide = aim( here() - 0.7, 0.35, z1 ); let w = 0; await tween( 1.5, k => { g.rotation.z = 1.46 * k + 0.12 * ( 1 - k ) * Math.sin( k * 34 ); const s = Math.floor( k * k * 13 ); if ( s > w ) { w = s; snd.clunk( [ - 0.4, - 1.3, - 2 ], 0.5 ); } } ); snd.clunk( [ - 0.4, - 1.3, - 2 ], 1.2 ); G.torch = 22; await wait( 1.5 ); say( 'It’s only a ring.', 2.6 ); await wait( 1.8 ); G.torch = 8; G.guide = aim( here() + 0.1, 1.5, P.z - 9 ); G.guideRate = 2.6; await wait( 1.7 );
		if ( ! soft() ) { const c = Math.cos( P.pitch ); G.torch = 5; g.rotation.set( 0, - Q + P.yaw + 0.12, 0 ); g.position.set( cam.position.x - Math.sin( P.yaw ) * c * 1.45, cam.position.y + Math.sin( P.pitch ) * 1.45 - 0.72, cam.position.z - Math.cos( P.yaw ) * c * 1.45 ); snd.palm(); hit( 1 ); await wait( 0.42 ); glitch( 0.35 ); await wait( 0.1 ); } else await wait( 0.4 );
		gone(); vis.only = - 1; vis.spin = 0; G.torch = 6; snd.hush( false ); snd.still = false; G.guide = null; G.guideRate = 0; G.hold = G.quiet = false; G.behind = true;

	}

	// the chalk draws a mass spectrum. Nobody is holding it
	async function chalkUp( side, name, S ) {

		const b = board, x = m => b.x( side, m ), up = r => b.base - 292 * r / 100, pan = side ? 0.3 : - 0.3, big = S.order; b.text( name, x( 26 ), 84, 72, 'left' ); snd.chalk( 5, pan ); await wait( 1.1 );
		b.line( x( 24 ), b.base, x( 167 ), b.base, 7 ); snd.chalk( 2, pan ); for ( const m of [ 50, 100, 150 ] ) { b.line( x( m ), b.base, x( m ), b.base + 12, 5 ); b.text( String( m ), x( m ), b.base + 62, 46 ); } b.text( 'm/z', x( 125 ), b.base + 62, 42 ); snd.chalk( 5, pan ); await wait( 1.0 );
		for ( const [ i, mz ] of big.entries() ) { const y = up( S.mass.find( q => q.mz === mz ).rel ), n = Math.max( 1, Math.round( ( b.base - y ) / 60 ) ); snd.chalk( n, pan ); if ( S.mass.find( q => q.mz === mz ).rel > 90 ) snd.screech( pan ); for ( let j = 0; j < n; j ++ ) { b.line( x( mz ), lerp( b.base, y, j / n ), x( mz ), lerp( b.base, y, ( j + 1 ) / n ), 12 ); seen.ms = i + ( j + 1 ) / n; await wait( 0.17 ); } b.text( String( mz ), x( mz ), y - 14, 64 ); snd.chalk( 2, pan ); await wait( 0.5 ); }
		for ( const m of S.mass ) if ( ! big.includes( m.mz ) ) b.line( x( m.mz ), b.base, x( m.mz ), up( m.rel ), 6 ); snd.chalk( 6, pan ); tween( 0.8, k => { seen.ms = big.length + k; } ); await wait( 0.9 );

	}

	// the gas comes on, and the burners light themselves
	const lit = async ( i, says ) => { const b = burners[ i ], x = b.group.position.x; G.guide = aim( x * 0.8, 1.3, bench.z ); await wait( 0.7 ); snd.pop( clamp( x / 2, - 1, 1 ) ); tween( 0.35, k => { b.k.value = b.tall * k * ( 1.35 - 0.35 * k ); } ); seen.nmr = i + 1; drawTrace(); await wait( 0.4 ); say( says, 3.6 ); await wait( 3.3 ); };
	async function gasOut() {

		if ( soft() ) return; const f = L.spare.value / 5; G.hold = true; snd.gas( 0 ); for ( const b of burners ) b.k.value = 0; snd.lampOff( 1, true ); front( 0 ); for ( let r = 0; r < T.ROWS.length; r ++ ) { rowGoal[ r ] = 0; rowRate[ r ] = 9; } snd.hush( true, 0.03 ); snd.still = true; G.torch = 0; G.guide = aim( 0.15, 1.5, bench.z ); say( '[the flames go out. So does the light]', 2.4 ); await wait( 2.2 ); say( '[the gas is still on]', 2.4 ); snd.gas( 1.6 ); await wait( 1.7 ); snd.other( [ 0.3, 0.2, - 1.0 ], 0.9 ); await wait( 1.5 );
		stand( 0.15, - 166.35, 0.86 ); vis.a = 0; snd.gas( 0 ); snd.pop( 0 ); snd.palm(); flood( 0.1, 1.35, - 165.2, 10, [ 0.45, 0.62, 1 ] ); for ( const b of burners ) b.k.value = b.tall * 1.5; hit( 1 ); await wait( 0.42 ); await morph( 2, 0.3 ); await wait( 0.45 ); glitch( 0.3 ); U.uFlood.value = 0; for ( const b of burners ) b.k.value = 0; await wait( 0.12 ); gone(); await wait( 1.0 );
		front( f ); snd.lampOn(); snd.gas( 1 ); for ( const b of burners ) { snd.pop( clamp( b.group.position.x / 2, - 1, 1 ) ); tween( 0.4, k => { b.k.value = b.tall * k; } ); await wait( 0.16 ); } snd.hush( false ); snd.still = false; G.torch = 5; G.guide = null; G.hold = false;

	}

	// ---------------------------------------------------------------- the script

	// the figure stands in front of the bench while you build it, and you step back to make room
	const FZ = - 166.3, stepBack = z => { const a = P.z; P.limit = Math.min( a, z ); P.back = Math.max( a, z ); return tween( 1.6, k => { P.z = lerp( a, z, k ); } ); };
	const nearer = ( zs, xs = [ 0.05, 0.05, 0.05 ] ) => n => { const i = Math.min( n, 3 ) - 1; stand( xs[ i ], zs[ i ] ); snd.thump( [ 0.2, - 1, - 3 ] ); hit( 0.12 + 0.13 * i ); };
	async function assembleIt( which, zs ) {

		goal( '' ); G.quiet = G.hold = true; await stepBack( - 161.3 ); was = ''; vis.a = 5; whole( true ); stand( 0.05, FZ, 0.84 ); apart( true ); vis.drift = 1; pull = 6; snd.creak( [ 0, 0.3, - 5 ], 0.8, 0.8 ); G.guide = aim( 0.05, 1.45, FZ ); await wait( 1.8 );
		hold( 0.05, wide() ? 1.45 : 1.75, FZ, 1.75, wide() ? 0.98 : 0.72 );
		await build( which, { change: follow, closer: n => { const i = Math.min( n, 3 ) - 1; vis.group.position.z = zs[ i ]; snd.thump( [ 0.2, - 1, - 3 ] ); hit( 0.12 + 0.13 * i ); } } );

	}

	async function script() {

		for ( let r = 0; r < T.ROWS.length; r ++ ) { rowGoal[ r ] = 0; rowNow[ r ] = 0; } G.torch = 9;
		await intro(); say( 'Tuesday, 4:12 in the morning. The building was unlocked.', 4.4 ); await wait( 3.6 ); say( 'It’s never unlocked.', 2.6 );
		await walkTo( 1.4, 'Walk into the lab' ); await lightsUp(); G.torch = 6; say( 'I have worked in here all year. It isn’t this long.', 4 );
		let floor = 3140, walking = true; seen.ir = 3960; until( () => { if ( walking ) seen.ir = Math.min( seen.ir, clamp( interpRow( P.z - 5 ), floor, 3960 ) ); return ! walking; } );
		await walkTo( - 7.5, 'Keep walking' ); snd.slam( [ 0, - 0.4, 11 ], 1.2 ); if ( ! soft() ) G.shake = 0.35; say( '[the doors shut, behind you]', 2.8 );
		await walkTo( - 14, 'Keep walking' ); say( 'The lights have numbers. 3800.', 3.2 );
		await walkTo( - 19.5, 'Keep walking' ); await stool();
		await walkTo( - 29, 'Keep walking' ); say( '3500 and 3200 are lit. No O–H, and no N–H.', 4 );

		// ---- C–H on a ring and off one, and the first look at it
		await walkTo( - 34.5, 'Keep walking' ); dimRow( 3030, 0.9, true ); await wait( 1.1 ); await assemble(); dimRow( 2955, 0.9, true );
		floor = 2720;
		await walkTo( - 43, 'Keep walking' ); say( '3030 and 2955. C–H on a ring, and C–H off one.', 4 ); G.behind = true;
		await walkTo( - 49.6, 'Keep walking' ); await hood( 0, 'That’s the thing from the parking lot.', '2-Bromopropanoic acid. It isn’t moving.', 3.2 ); leave(); floor = 2260;
		await walkTo( - 62, 'Keep walking' ); say( '2700 and 2500 are lit. It isn’t an acid this time.', 4 );
		await walkTo( - 67.6, 'Keep walking' ); await hood( 1, 'The one from the road. 4′-Methylacetophenone.', '', 3.4 ); leave(); floor = 1920;
		await walkTo( - 77, 'Keep walking' ); say( '2250 is lit. No triple bond.', 2.8 );
		await walkTo( - 85.6, 'Keep walking' ); await hood( 2, 'The pier. 3-Methyl-3-pentanol. I never even saw that one.', 'They all have names now. The ones with names don’t move.', 4 ); leave();

		// ---- the carbonyl
		await walkTo( - 89.4, 'Keep walking' ); floor = 1660; G.quiet = true; dimRow( 1740, 0.8, true ); await wait( 1.2 ); say( '1740. All the way out. That’s a C=O.', 3.8 ); vis.a = 0; whole( true ); await wait( 1.2 ); stand( - 0.15, - 100.5 ); G.guide = aim( - 0.1, 1.5, - 100.5 ); snd.creak( [ 0, 0.4, - 6 ], 0.7, 0.8 ); await wait( 1.6 ); await morph( 1, 0.6 ); await wait( 0.6 ); await morph( 4, 0.5 ); hit( 0.3 ); await wait( 0.7 ); glitch( 0.3 ); await wait( 0.1 ); gone(); G.guide = null; G.quiet = false;
		await walkTo( - 103.6, 'Keep walking' ); await hood( 3, 'The motel. One of each.', '', 2.8 ); await wait( 0.3 ); if ( ! soft() ) { L.setSash( hoods[ 3 ].i, 0.95 ); snd.scrape( [ - 1, 0, - 1.5 ], 0.5 ); await wait( 0.7 ); L.setSash( hoods[ 3 ].i, 0 ); snd.slam( [ - 1.2, 0, - 1.4 ], 1.4 ); snd.clink( [ - 1.2, 0, - 1.4 ], 1 ); hit( 0.55 ); say( '[the glass comes down]', 2.4 ); await wait( 1.2 ); } leave();
		await walkTo( - 107, 'Keep walking' ); floor = 1400; dimRow( 1497, 0.9, true ); await wait( 0.8 ); say( '1497. That’s a benzene ring.', 3 ); await wait( 1.4 ); await roll(); goal( '' );
		await walkTo( - 116.5, 'Keep walking' ); floor = 1250; dimRow( 1380, 1.0 ); say( '1380. There’s a CH₃ on it somewhere.', 3.4 );

		// ---- the empty hood
		await walkTo( - 122.4, 'Go to the open hood' ); L.setSash( hoods[ 4 ].i, 0.95 ); await hood( 4, 'This one’s empty. It has a tag.', '', 2.6 ); G.behind = false; { const h = hoods[ 4 ].z; await read( aim( - 4.7, 2.24, h ), 2.4, 'Hold the frame on the tag', null, wide() ? 2.6 : 1.9 ); G.quiet = G.hold = true;
			G.guide = aim( - 5.1, wide() ? 1.62 : 1.05, h - ( wide() ? 1.45 : 0 ) ); G.zoom = wide() ? 1.12 : 1; await ask( 'dbe', n => { const q = [ 4, 2, 0 ][ n - 1 ]; alone( q, hoods[ 4 ].x + 0.1, q ? 0.95 : 0.93, h, q ? 0.9 : 0.78 ); snd.clink( [ - 1.4, 0, - 0.8 ], 1 ); hit( 0.10 + 0.14 * n ); } );
			if ( ! soft() ) { alone( 0, hoods[ 4 ].x + 0.1, 0.93, h, 0.78 ); G.guide = aim( - 5.1, 1.5, h ); G.zoom = 1.3; hoodLight( 4, 1 ); snd.other( [ - 1.2, 0, - 0.6 ], 0.8 ); await wait( 1.3 ); hoodLight( 4, 0 ); L.setSash( hoods[ 4 ].i, 0 ); snd.slam( [ - 1.2, 0, - 1 ], 1.4 ); hit( 0.7 ); say( 'It isn’t empty.', 2.6 ); await wait( 0.4 ); }
			gone(); vis.only = - 1; leave(); }

		// ---- what kind of thing it is
		await walkTo( - 127, 'Keep walking' ); floor = 1040; dimRow( 1230, 0.8, true ); await wait( 1 ); say( '1230 is all the way out, too.', 3 ); await walkTo( - 134, 'Keep walking' ); floor = 960; dimRow( 1030, 0.9, true ); await wait( 0.8 ); say( 'And 1030. Two C–O bands.', 3 );
		await walkTo( - 143.5, 'Keep walking' ); floor = 640; walking = false; tween( 2.5, k => { seen.ir = lerp( 960, 640, k ); } ); dimRow( 750, 0.8, true ); await wait( 0.7 ); dimRow( 698, 0.8, true ); await wait( 1 ); say( '750 and 698. A ring with one thing attached to it.', 3.8 ); await wait( 2.2 );
		G.quiet = true; for ( let r = 0; r < T.ROWS.length; r ++ ) if ( rowGoal[ r ] > 0.01 ) { dim( r, 0, 1 ); await wait( 0.1 ); } G.guide = aim( 0, 1.5, - 158.5 ); await wait( 1.3 ); vis.a = 0; whole( true ); stand( 0, - 158.5 );
		snd.tube( 1 ); front( 0.6 ); await wait( 0.12 ); front( 0.1 ); await wait( 0.35 ); front( 2.4 ); say( '[one light comes on, at the front of the room]', 3.4 ); await wait( 0.7 ); hit( 0.55 ); await wait( 1.6 ); hold( 0, 1.5, - 158, 3.0, wide() ? 1.35 : 1.05 ); await ask( 'ester', n => { vis.a = [ 2, 5, 1 ][ n - 1 ]; nearer( [ - 154.5, - 152.2, - 150.4 ], [ 0, 0, 0 ] )( n ); } ); await morph( 3, 0.35 ); glitch( 0.3 ); await wait( 0.1 ); gone(); vis.a = 0; G.guide = null; say( 'An ester. The O is next to the C=O.', 3.4 ); await wait( 2.4 ); front( 1 ); stand( - 1.25, - 171.0, 0.9 ); G.quiet = false;

		// ---- the board
		await walkTo( - 153, 'Go to the front of the room' ); G.quiet = true; G.guide = aim( - 1.1, 1.6, HEAD ); G.zoom = wide() ? 1.7 : 1.4; say( 'There’s somebody at the board.', 2.6 ); snd.chalk( 5, - 0.2 ); await wait( 1.5 ); snd.chalk( 4, - 0.2 ); await morph( 3, 0.4 ); await wait( 0.8 ); snd.hush( true, 0.05 ); glitch( 0.35 ); await wait( 0.12 ); gone(); vis.a = 0; await wait( 0.9 ); snd.hush( false ); G.zoom = 1; G.guide = null; G.quiet = false; await walkTo( - 164.4, 'Go to the bench' ); G.quiet = true; say( 'No. There’s just the chalk.', 3 ); seen.mode = 'ms'; seen.ms = 0; drawTrace(); document.fonts?.load( '72px "Permanent Marker"' ).catch( () => {} ); const BX = side => - 1.35 + side * 2.5;
		G.guide = aim( BX( 0 ), 1.76, HEAD ); G.guideRate = 1.6; G.zoom = wide() ? 1.9 : 1.15; await wait( 1.4 ); goal( 'Watch the chalk' ); await chalkUp( 0, 'A', T.A ); G.guideRate = 0; await read( aim( BX( 0 ) + 0.1, 1.80, HEAD ), 2.6, 'Hold the frame on the board', null, wide() ? 1.9 : 1.2 );
		hold( BX( 0 ) + 0.1, wide() ? 1.76 : 1.95, HEAD, 1.7, wide() ? 1.35 : 0.95 ); await ask( 'frag', n => { vis.a = [ 4, 3, 0 ][ n - 1 ]; stand( [ 1.9, 1.1, 0.35 ][ n - 1 ], - 170.4 ); front( 1 - 0.2 * n ); snd.chalk( 3, 0.3 ); hit( 0.10 + 0.14 * n ); } ); front( 1 ); gone(); goal( '' ); say( 'CH₃ on the C=O. And ring, CH₂, O, all in a row.', 4 );

		// ---- the burners
		await wait( 2.6 ); seen.mode = 'nmr'; seen.nmr = 0; seen.part = 0; seen.gone = - 1; drawTrace(); front( 0.35 ); snd.lampOff( 0.7, true ); G.guide = aim( bench.x, 1.2, bench.z ); say( '[gas, hissing]', 3 ); snd.gas( 1 ); await wait( 2.4 ); say( 'There’s a ruler on the bench. It’s in ppm.', 3.4 ); await wait( 2.8 );
		await lit( 0, '7.35 ppm, 5 H. That’s the ring.' ); await lit( 1, '5.11 ppm, 2 H. A CH₂ that far over has something pulling on it.' ); await lit( 2, '2.11 ppm, 3 H. A CH₃.' ); G.guide = aim( bench.x, 1.25, bench.z ); say( 'One flame each. The CH₂ and the CH₃ aren’t neighbors.', 4.2 ); await wait( 3.6 ); await gasOut();
		await read( aim( L.bx( 5.11 ), 1.2, bench.z ), 1.8, 'Hold the frame on 5.11 ppm', null, wide() ? 1.7 : 1.4 ); await read( aim( L.bx( 2.11 ), 1.2, bench.z ), 1.8, 'Now 2.11 ppm', null, wide() ? 1.7 : 1.4 );

		// ---- put it together
		G.quiet = true; for ( const r of [ 14, 15, 16 ] ) { rowGoal[ r ] = 0.8; rowRate[ r ] = 3; } snd.tube( 1 ); work( 1 ); G.torch = 16; say( 'It’s here. All five pieces of it.', 3.4 ); await assembleIt( 'A', [ - 165.8, - 165.3, - 164.9 ] );
		G.guide = aim( 0.05, 1.45, vis.group.position.z ); whole(); crack(); snd.dawn(); say( 'Benzyl acetate.', 3 ); work( 1.3 ); board.text( 'benzyl acetate', board.x( 0, 26 ) + 90, 84, 62, 'left' ); snd.chalk( 8, - 0.3 ); await tween( 2.4, k => { vis.reveal.value = k; } ); await wait( 1.6 ); say( 'It smells like jasmine in here.', 3 ); await wait( 3.4 ); say( 'It has a name. It’s supposed to stop.', 3.4 ); await wait( 3.6 );
		snd.hush( true, 0.1 ); snd.still = true; await wait( 1.2 ); crack(); await wait( 0.9 ); crack(); await wait( 0.5 ); await tween( 0.5, k => { vis.reveal.value = 1 - k; } ); front( 0.35 ); snd.lampOff( 1, true ); hit( 0.8 ); vis.b = 1; await tween( 1.5, k => { vis.k = k; } ); vis.a = 1; vis.k = 0; crack( 2 ); say( 'It went back together. Not the same way.', 3.8 ); await wait( 2.6 );
		if ( ! soft() ) { const z = vis.group.position.z; hit( 0.9 ); await tween( 0.4, k => { vis.group.position.z = lerp( z, P.z - 1.9, k ); } ); await wait( 0.3 ); } glitch( 0.4 ); await wait( 0.12 ); gone(); for ( const r of [ 14, 15, 16 ] ) { rowGoal[ r ] = 0; rowRate[ r ] = 5; } snd.hush( false ); snd.still = false; G.guide = null; await wait( 1 );

		// ---- the same formula again
		sample( T.B ); G.torch = 6; await stepBack( - 164.4 ); front( 1 ); snd.tube( 1 ); seen.mode = 'ms'; seen.ms = 0; drawTrace(); G.guide = aim( BX( 1 ), 1.76, HEAD ); G.guideRate = 1.6; G.zoom = wide() ? 1.9 : 1.15; await wait( 1.2 ); goal( 'Watch the chalk' ); await chalkUp( 1, 'B', T.B ); G.guideRate = 0; await read( aim( BX( 1 ) + 0.1, 1.80, HEAD ), 2.2, 'Hold the frame on the board', null, wide() ? 1.9 : 1.2 ); goal( '' ); say( 'It still weighs 150. But 43 and 108 are gone.', 4 ); await wait( 3.6 );
		seen.mode = 'nmr'; seen.nmr = 1; drawTrace(); front( 0.35 ); G.guide = aim( bench.x + 0.15, 1.2, bench.z ); G.guideRate = 1.6; G.quiet = true; await wait( 1.2 ); say( '[the burners are sliding along the bench]', 3.4 ); snd.scrape( [ 0.2, - 0.3, - 3 ], 2.6 );
		{ const g = burners.map( b => b.group.position ), x = g.map( p => p.x ), z = g[ 1 ].z, end = [ L.bx( 7.27 ), L.bx( 3.50 ), L.bx( 3.75 ) ]; await tween( 3, k => { g.forEach( ( p, i ) => { p.x = lerp( x[ i ], end[ i ], k ); } ); g[ 1 ].z = z - 0.16 * Math.sin( Math.PI * k ); } ); } snd.clunk( [ 0.2, - 0.3, - 3 ], 0.7 ); seen.nmr = 3; drawTrace(); say( '3.65 ppm, 3 H. And 3.60 ppm, 2 H, right beside it.', 4 ); G.guideRate = 0; await wait( 3 ); await read( aim( L.bx( 3.62 ), 1.2, bench.z ), 2, 'Hold the frame on the two flames', null, wide() ? 1.8 : 1.5 );
		G.quiet = true; hold( L.bx( 3.62 ), 1.25, bench.z, wide() ? 1.0 : 0, wide() ? 1.2 : 1.3 ); await ask( 'shift', n => { vis.a = 1; stand( [ 2.3, 1.7, 1.3 ][ n - 1 ], - 170.3 ); snd.creak( [ 0.5, 0.3, - 3 ], 0.8, 0.8 ); hit( 0.12 + 0.14 * n ); } ); gone(); G.guide = null; say( 'The O and the C=O traded places.', 3.4 ); await wait( 2 );
		for ( const r of [ 14, 15, 16 ] ) { rowGoal[ r ] = 0.8; rowRate[ r ] = 3; } snd.tube( 1 ); work( 1 ); G.torch = 16; say( 'Again.', 2 ); await assembleIt( 'B', [ - 165.5, - 164.9, - 164.3 ] );
		G.guide = aim( 0.05, 1.45, vis.group.position.z ); whole(); crack(); snd.gas( 0 ); for ( const b of burners ) b.k.value = 0; say( 'Methyl phenylacetate.', 3.2 ); board.text( 'methyl phenylacetate', board.x( 1, 26 ) + 90, 84, 54, 'left' ); snd.chalk( 9, 0.3 ); work( 1.4 ); snd.dawn(); await tween( 3, k => { vis.reveal.value = k; } ); await wait( 1.6 ); say( 'Now it smells like honey.', 3 ); await wait( 3.6 ); snd.hush( true, 0.3 ); say( 'Stay.', 2.4 ); await wait( 3.4 ); snd.hush( false );
		await ending();

	}

	// everything you have named, on one bench. Then you go home, and the camcorder doesn't
	async function ending() {

		await outro(); gone(); snd.still = false; for ( const b of burners ) b.group.position.y = - 5; board.wipe(); L.ruler.visible = false; L.spare.value = 3; flood( 0.3, 2.8, - 165.2, 13 ); document.getElementById( 'side' ).style.visibility = 'hidden'; amb.a.setRGB( 0.070, 0.078, 0.076 ); amb.b.setRGB( 0.046, 0.050, 0.050 ); U.uSigma.value = 0.016; U.uMist.value = 0.25; for ( let r = 0; r < T.ROWS.length; r ++ ) { rowGoal[ r ] = 1; rowNow[ r ] = 1; }
		const X = i => bench.x - 1.62 + i * 0.54; P.z = - 165.3; P.limit = P.back = P.z; P.yaw = 0; P.pitch = - 0.12;
		old.forEach( ( m, i ) => { const s = 0.50; m.group.position.set( X( i ), bench.y, bench.z - 0.05 ); m.group.scale.setScalar( s ); m.group.rotation.y = - Q; m.reveal.value = 1; } ); [ vis, ghost ].forEach( ( v, i ) => { v.a = i; v.k = 0; v.only = - 1; v.spin = 0; v.drift = 0; v.join.fill( 1 ); v.move.forEach( m => m.set( 0, 0, 0 ) ); v.face = false; v.reveal.value = 1; const g = v.group; g.visible = true; g.position.set( X( 5 + i ), bench.y, bench.z - 0.05 ); g.scale.setScalar( 0.053 ); g.rotation.set( 0, - Q, 0 ); W.seenIn( v, 0 ); } ); whole( true );
		L.names.forEach( ( o, i ) => { o.visible = true; o.position.set( X( i ), bench.y + 0.055, bench.z + 0.36 ); } ); let on = true, sway = 0; until( dt => { sway += dt; [ ...old, vis, ghost ].forEach( ( m, i ) => { m.group.rotation.y = - Q + 0.55 * Math.sin( sway * 0.55 + i * 0.9 ); } ); return ! on; } );
		G.guide = aim( wide() ? bench.x - 0.75 : X( 0 ), 1.22, bench.z ); P.yaw = Math.atan2( here() - G.guide.x, - bench.z + P.z ); G.guideRate = 6; G.zoom = wide() ? 1.12 : 1.25; await wait( 0.6 ); await tween( 1.8, k => { W.tape.uFade.value = k; } ); G.guideRate = 1.4; snd.dawn(); say( 'They’re only molecules. They always were.', 4.4 );
		await tween( 9, k => { G.guide.x = wide() ? lerp( bench.x - 0.75, bench.x + 0.2, k ) : lerp( X( 0 ), X( 6 ), k ); } ); say( 'Every one of them has a name now.', 3.4 ); await wait( 3.8 ); say( 'I’m going home.', 3 ); await wait( 2.6 );

		// ---- the camcorder, left on the bench
		await tween( 0.8, k => { W.tape.uFade.value = 1 - k; } ); on = false; for ( const v of [ vis, ghost ] ) v.group.visible = false; L.names.forEach( o => { o.visible = false; } ); old.forEach( m => { m.group.position.y = - 9; } ); front( 0.45 ); G.torch = 0; amb.a.setRGB( 0.010, 0.010, 0.011 ); amb.b.setRGB( 0.005, 0.005, 0.007 ); U.uSigma.value = 0.026; U.uMist.value = 0.8; G.guide = null; G.zoom = 1; W.torchAt.set( 0, - 60, 0 ); W.torchAt.on = true;
		const me = W.double, eye = aim( 0.75, 1.14, - 167.75 ), look = aim( - 0.1, 1.25, - 150 ); G.cut = { pos: eye, look, torch: 0, gain: 1.15 }; me.visible = true; me.position.set( 0.1, 0, - 164.6 ); me.rotation.y = Math.PI; snd.clunk( [ 0, - 0.2, - 0.4 ], 0.8 ); await tween( 0.9, k => { W.tape.uFade.value = k; } );
		let n = 0; await tween( 10.5, k => { me.position.z = lerp( - 164.6, - 136, k ); me.position.x = 0.1 + 0.05 * Math.sin( k * 40 ); me.position.y = 0.03 * Math.abs( Math.sin( k * 40 ) ); const s = Math.floor( k * 40 / Math.PI ); if ( s > n ) { n = s; snd.clunk( [ 0, - 1, - 2 - 24 * k ], 0.35 ); } } ); me.visible = false; snd.slam( [ 0, 0, - 30 ], 1 ); say( '[a door closes, a long way off]', 3 ); await wait( 2.8 );
		for ( let r = 0; r < T.ROWS.length; r ++ ) { dim( r, 0, 0.5, true ); await wait( 0.22 ); } await wait( 0.6 ); front( 0 ); snd.lampOff( 1, true ); await wait( 1.6 ); snd.hush( true, 0.2 ); await wait( 1.6 ); snd.other( [ 0.1, 0.1, 0.4 ], 0.9 ); say( '[breathing, close to the microphone]', 3 ); await wait( 2.2 );
		snd.scrape( [ 0, - 0.2, 0.2 ], 0.3 ); const p0 = eye.clone(), l0 = look.clone(), p1 = aim( 0.2, 1.62, - 167.2 ), l1 = aim( - 0.1, 1.76, HEAD ); await tween( 2.6, k => { eye.lerpVectors( p0, p1, k ); const a = lerp( 0, Math.PI, k ), d = lerp( 17, 4.8, k ); look.set( eye.x + Math.sin( a ) * d * 0.8 + lerp( l0.x - p0.x, l1.x - p1.x, k ), lerp( l0.y, l1.y, k ), eye.z + Math.cos( a ) * d ); } );
		snd.tube( 1 ); front( 0.35 ); await wait( 0.15 ); front( 0.08 ); await wait( 0.35 ); front( 0.55 ); await wait( 1.2 ); document.fonts?.load( '190px "Permanent Marker"' ).catch( () => {} );
		{ const c = [ ...'YOUR TURN' ], w = 178; for ( const [ i, ch ] of c.entries() ) { if ( ch === ' ' ) { await wait( 0.3 ); continue; } snd.chalk( 2, ( i - 4 ) * 0.1 ); board.text( ch, 1024 + ( i - 4 ) * w, 350, 210 ); await wait( 0.36 ); } } snd.screech( 0.3 ); await wait( 2.6 ); snd.static( 0.5 ); W.tape.uRew.value = 1; glitch( 0.5 ); await wait( 0.4 ); W.tape.uBlue.value = 1; await wait( 1.4 ); W.tape.uBlue.value = 0;
		G.cut = null; W.torchAt.on = false; P.z = - 164; P.limit = - 164; P.back = 5; P.yaw = P.pitch = 0; front( 0.8 ); for ( let r = 0; r < T.ROWS.length; r ++ ) { rowGoal[ r ] = 1; rowRate[ r ] = 2; } snd.hush( false ); L.inHoods(); L.ruler.visible = true; for ( const b of burners ) b.group.position.y = bench.y; for ( const m of old ) m.reveal.value = 1; document.getElementById( 'side' ).style.visibility = ''; finish();

	}

	// ---------------------------------------------------------------- things that happen around you

	const events = {
		// one piece of it goes from under one bench to under the other
		scuttle() { const d = pick( [ - 1, 1 ] ), z = P.z - rand( 5, 10 ), g = show( - 2.1 * d, 0, z, 1.7, [ 0, 0, 0 ] ); ghost.only = pick( [ 1, 2, 3, 4 ] ); ghost.move.forEach( m => m.set( 0, 0, 0 ) ); snd.skitter( - 0.6 * d, 0.6 * d, 0.8 ); let t = 0; return dt => { t += dt / 0.85; g.position.x = lerp( - 2.1 * d, 2.1 * d, t ); g.position.y = Math.abs( Math.sin( t * 19 ) ) * 0.12; g.rotation.y += dt * 9; return t >= 1; }; },
		// a hood lights up by itself, and what's in it is standing there
		glow() { const i = hoods.findIndex( h => h.z < P.z - 6 && h.z > P.z - 24 ); if ( i < 0 ) return null; snd.relay( - 0.7 ); hoodLight( i, 1 ); let t = 0; return dt => { t += dt; if ( t > 1.0 && t < 1.1 ) hoodLight( i, 0.2 ); if ( t > 1.1 && t < 1.7 ) hoodLight( i, 1 ); if ( t > 1.7 || G.quiet ) { hoodLight( i, 0 ); snd.relay( - 0.7 ); return true; } return false; }; },
		// a stool moves
		stool() { const q = pick( stools.filter( q => q.z < P.z - 5 && q.z > P.z - 15 && Math.abs( q.x ) > 1.5 ) ); if ( ! q ) return null; const x0 = q.x, x1 = Math.sign( q.x ) * rand( 0.9, 1.2 ); snd.scrape( around( { x: q.x, y: - 1.4, z: q.z } ), 0.8 ); let t = 0; return dt => { t += dt / 0.8; const k = Math.min( 1, t ); q.x = lerp( x0, x1, k * k * ( 3 - 2 * k ) ); q.a += dt * 1.2; L.setStools(); return t >= 1; }; },
		clink() { snd.clink( [ pick( [ - 1, 1 ] ) * 3, - 0.2, rand( - 7, 2 ) ], 1 ); return () => true; },
		shatter() { snd.shatter( [ pick( [ - 1, 1 ] ) * 4, - 1, rand( - 12, - 5 ) ], 1 ); say( '[glass breaks, somewhere ahead]', 2.6 ); return () => true; },
		tap() { snd.tap( [ pick( [ - 1, 1 ] ) * 3, - 0.4, rand( - 8, 3 ) ], 2.6 ); say( '[water runs in one of the sinks]', 2.6 ); return () => true; }
	};

	return { script, events, looks: [ 'scuttle', 'stool', 'glow', 'scuttle', 'over', 'scuttle', 'stool' ], hears: [ 'clink', 'tap', 'whisper', 'shatter' ], pieces: { lightsUp, stool, assemble, hood, leave, roll, chalkUp, gasOut, ending, follow, morph, apart, whole, stand, alone, front, hoodLight, lit, sample } };

}
