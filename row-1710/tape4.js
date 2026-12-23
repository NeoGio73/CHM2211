// Tape 4: Motel. The molecule has a mirror image, so the thing shows up in the mirrors first. Then there are two of it,
// and nothing you recorded can tell them apart.

import * as THREE from 'three';

export function tape4( A ) {

	const { G, P, seen, wait, tween, until, say, goal, dim, place, gone, around, glitch, walkTo, read, ask, hold, wide, snd, aim, rand, pick, lampOf, pathX, soft, amb, drawTrace, rowGoal, rowRate, interpRow, setFF, intro, outro, finish, show, EVENTS, W, U, T, vis, ghost, cam } = A;
	const L = W.place, { doors, cart, tv, led, lift, spare, bars, head } = L, lerp = THREE.MathUtils.lerp, clamp = THREE.MathUtils.clamp, Q = Math.PI / 2, GZ = T.glass.z, PZ = - 43.9; // PZ: where the two of them wait
	const at = v => T.ROWS.indexOf( v ), dimRow = ( v, s, sharp ) => dim( at( v ), lampOf( T.ROW_T[ at( v ) ] ), s, sharp ), here = () => pathX( P.z );

	// ---------------------------------------------------------------- lights that aren't rows. One can shine at a time

	const flood = ( x, y, z, k, [ r, g, b ] = [ 1, 0.60, 0.235 ], port = null ) => { U.uFloodP.value.set( x, y, z ); U.uFloodC.value.setRGB( r, g, b ); if ( port ) U.uPort.value.set( ...port ); else U.uPort.value.set( 0, 0, 0, 0 ); U.uFlood.value = k; };
	const lamp = ( i, k = 1 ) => { spare.forEach( ( q, j ) => { q.k.value = j === i ? 7 * k : 0; } ); for ( const q of L.pics ) q.k.value = 0; L.car.value = 0; if ( i < 0 ) U.uFlood.value = 0; else flood( 0, 2.36, spare[ i ].z, ( i ? 9 : 15 ) * k ); };
	const picture = ( i, k ) => { const q = L.pics[ i ]; q.k.value = 5 * k; if ( k ) flood( q.x, 2.30, q.z + 0.3, 9 * k ); else U.uFlood.value = 0; };
	const car = k => { L.car.value = 3 * k; flood( 0, 2.28, - 165.6, 6.5 * k, [ 1, 0.95, 0.82 ], [ 2, - 164.04, 0, 0.74 ] ); };
	const side = p => around( { x: p.s * 1.75, y: - 0.4, z: p.z } ); // where a door sounds from

	// facing: toMe looks at you, mirror faces the elevator glass
	const reflect = ( x, z, s = 1, ry ) => { place( x, z, s, { only: 2, face: ry === undefined } ); if ( ry !== undefined ) vis.group.rotation.y = ry; };
	// the other one: the same shape, reflected
	const twin = ( x, z, only = 0, k = - 1, s = 1 ) => { const g = ghost.group, f = T.fit * s; g.visible = true; g.position.set( x, 0, z ); g.scale.set( f, f, f * k ); g.rotation.set( 0, - Q, 0 ); ghost.rate = [ 0, 0, 0 ]; W.seenIn( ghost, only ); return g; };
	const twinOff = () => { ghost.group.visible = false; };
	const hit = k => { if ( ! soft() ) { snd.sting( k ); G.shake = Math.min( 1, k + 0.1 ); } };

	// ---------------------------------------------------------------- set pieces

	// the mirror where you should be
	async function notMe() {

		G.quiet = true; G.hold = true; setFF( false ); G.guide = aim( 1.74, 1.52, P.z - 0.1 ); G.guideRate = 2; picture( 1, 0.5 ); snd.relay( 0.5 ); await wait( 1.5 ); say( 'Just me.', 2 ); await wait( 2.3 );
		glitch( 0.2 ); snd.hush( true, 0.05 ); L.you = false; await wait( 1.5 ); say( 'Where did I go?', 2.4 ); await wait( 2.3 );
		if ( ! soft() ) { reflect( here() - 0.1, P.z - 0.12, 0.97, 0 ); snd.palm(); hit( 0.95 ); await wait( 0.85 ); glitch( 0.3 ); await wait( 0.1 ); gone(); }
		L.you = true; await wait( 0.7 ); snd.hush( false ); snd.relay( 0.5 ); picture( 1, 0 ); G.guide = aim( 0, 1.6, P.z - 8 ); G.hold = false; dimRow( 3030, 0.8, true ); await wait( 0.5 ); dimRow( 2965, 0.8, true ); say( '3030 and 2965. C–H, on a ring and off one.', 3.8 ); await wait( 1 ); G.guide = null; G.guideRate = 0; G.quiet = false;

	}

	// every lock in the hall
	async function latches() {

		G.quiet = true; setFF( false ); snd.still = true; const near = doors.filter( d => d.z < P.z + 1 && d.z > P.z - 26 ).sort( ( a, b ) => a.z - b.z ); G.guide = aim( 0, 1.4, P.z - 9 ); say( '[every door in the hall unlocks, one after another]', 3.4 );
		for ( const d of near ) { d.rate = 0.9; d.to = rand( 0.30, 0.44 ); snd.latch( side( d ), 1 ); if ( Math.random() < 0.3 ) snd.hinge( side( d ), 1.1 ); await wait( 0.115 ); }
		await wait( 1.1 ); snd.hush( true, 0.05 ); if ( ! soft() ) snd.whisper( [ - 0.7, 0, 0.3 ], 8, 0.5 ); await wait( 1.9 ); for ( const d of near ) { d.rate = soft() ? 1.2 : 11; d.to = 0; } if ( soft() ) snd.latch( [ 0, 0, - 3 ] ); else { snd.slam( [ - 1.5, 0, - 2 ], 1.3 ); snd.slam( [ 1.5, 0, - 3 ], 1.3 ); G.shake = 0.9; } say( '[they all shut at once]', 2.4 );
		await wait( 1 ); snd.hush( false ); snd.still = false; G.guide = null; G.quiet = false;

	}

	// a television that shows the hall, from behind you, now
	const tvLight = ( k, warm = 0 ) => flood( - 3.35, 1.10, L.tvAt.z, k, [ 0.52 + warm, 0.74, 1 ], [ 1, - 1.75, L.tvAt.z, 0.45 ] );
	async function television() {

		G.quiet = true; G.hold = true; setFF( false ); G.guide = L.tvAt.clone(); G.guideRate = 2; G.zoom = wide() ? 2.5 : 2.0; await wait( 2.4 );
		L.view = { pos: new THREE.Vector3( 1.05, 2.25, P.z + 4.4 ), look: new THREE.Vector3( here() - 0.25, 1.02, P.z ), fov: 46 }; tv.value = 2; tvLight( 2.6, 0.2 ); glitch( 0.15 ); await wait( 1.4 ); say( 'That’s me. That’s now.', 3 ); await wait( 3.0 );
		snd.hush( true, 0.05 ); if ( ! soft() ) { place( here() + 0.62, P.z + 1.25, 1, { only: 2 } ); snd.other( [ 0.3, 0.3, 1.3 ], 1 ); await wait( 1.7 ); hit( 0.6 ); G.zoom = wide() ? 3.4 : 2.6; await wait( 1.7 ); }
		tv.value = 1; tvLight( 5 ); snd.tvOn( [ - 2.4, 0, - 0.2 ], 0.7 ); gone(); await wait( 0.7 ); tv.value = 0; L.view = null; lamp( - 1 ); snd.relay( - 0.6 ); G.zoom = 1; await wait( 0.7 ); snd.hush( false ); G.guide = null; G.guideRate = 0; G.hold = false; G.quiet = false; G.behind = true; say( '[breathing, right behind you]', 3 ); snd.other( [ 0.2, 0.3, 1.6 ], 0.8 ); G.guide = aim( 0, 1.6, P.z - 8 ); tween( 1.6, () => {} ).then( () => { G.guide = null; } );

	}

	// it walks down the hall toward you, and past you. In the mirror
	async function passing() {

		G.quiet = true; G.hold = true; G.behind = false; setFF( false ); G.guide = aim( - 1.74, 1.30, P.z - 3.0 ); G.guideRate = 2; snd.still = true; await wait( 1.6 ); reflect( 0.55, P.z - 9.5, 1, - Q );
		say( '[heavy footsteps, coming down the hall]', 3 ); const z0 = P.z - 9.5, z1 = P.z - 2.2; let k0 = 0; await tween( 3.6, k => { vis.group.position.z = lerp( z0, z1, k ); vis.group.position.y = Math.abs( Math.sin( k * 9 * Math.PI ) ) * 0.05; const s = Math.floor( k * 9 ); if ( s > k0 ) { k0 = s; snd.thump( around( { x: 0.5, y: - 1.4, z: vis.group.position.z } ) ); if ( ! soft() ) G.shake = Math.max( G.shake || 0, 0.12 + 0.03 * s ); } } );
		await wait( 0.5 ); say( 'There’s nobody in the hall.', 2.6 ); G.guide = aim( 0.4, 1.3, P.z - 6 ); await wait( 2 ); gone(); snd.still = false; G.guide = null; G.guideRate = 0; G.hold = false; G.quiet = false; G.behind = true;

	}

	async function cartRun() {

		G.quiet = true; setFF( false ); const z0 = P.z - 24, z1 = P.z + 7; cart.position.set( - 0.95, 0, z0 ); G.guide = aim( - 0.7, 0.9, P.z - 8 ); say( '[wheels, coming fast]', 2.6 ); let k0 = - 1;
		await tween( soft() ? 6 : 3.1, k => { cart.position.z = lerp( z0, z1, k ); cart.rotation.y = Math.sin( k * 31 ) * 0.03; const s = Math.floor( k * 6 ); if ( s > k0 ) { k0 = s; snd.wheel( around( { x: - 0.95, y: - 1, z: cart.position.z } ), 0.7 ); } if ( k > 0.70 && k < 0.8 && ! soft() ) G.shake = Math.max( G.shake || 0, 0.5 ); } );
		snd.slam( [ - 0.6, - 0.5, 7 ], 0.9 ); G.guide = null; await wait( 0.7 ); G.quiet = false;

	}

	// the display runs up through the masses and stops at every piece the spectrum has
	async function floors() {

		const O = T.scan.order, rel = m => T.MASS.find( q => q.mz === m ).rel; let from = 10; snd.motor( 9 );
		for ( const [ i, mz ] of O.entries() ) {

			let shown = 0; await tween( clamp( ( mz - from ) * 0.028, 0.35, 1.1 ), k => { const n = Math.round( lerp( from, mz, k ) ); if ( n !== shown ) { shown = n; led( n, 0.10 ); if ( n % 3 === 0 ) snd.click(); } } );
			const r = Math.sqrt( rel( mz ) / 100 ); led( mz, 0.25 + 0.75 * r ); snd.ding( 0.22 + 0.78 * r, 0 ); tween( 0.3, k => { seen.ms = i + k; } ); if ( mz === 106 && ! soft() ) G.shake = 0.4; await wait( mz === 106 ? 2.7 : mz === 121 ? 0.4 : 0.85 ); from = mz;

		}
		for ( let i = 0; i < 3; i ++ ) { led( 121, 0.05 ); await wait( 0.18 ); led( 121, 0.34 ); await wait( 0.3 ); }

	}

	// somebody on the other side of the glass draws the spectrum in the steam
	const step = p => p.m ? 0.075 : T.spread;
	const draw = ( p, k ) => W.drawFinger( p.ppm + ( ( p.lines.length - 1 ) / 2 - k ) * step( p ), p.show[ k ] );
	async function writing() {

		W.clearMarks(); seen.nmr = 0; seen.part = 0; G.quiet = true;
		for ( const [ i, p ] of T.PROTONS.entries() ) {

			const x = W.paneX( p.ppm ), n = p.lines.length, pan = clamp( x / 2, - 1, 1 ); G.guide = aim( x * 0.75, 1.42, GZ ); reflect( clamp( x * 0.9, - 1, 1 ), GZ + 0.62, 0.98, Q ); await wait( i ? 0.7 : 1 ); say( p.says, 3 );
			for ( let k = 0; k < n; k ++ ) { const v = p.ppm + ( ( n - 1 ) / 2 - k ) * step( p ); snd.squeak( pan ); let q0 = - 1; await tween( p.m ? 0.28 : 0.5, q => { const s = Math.ceil( q * 5 ); if ( s > q0 ) { q0 = s; W.drawFinger( v, p.show[ k ], s / 5 ); } } ); seen.part = k + 1; drawTrace(); await wait( 0.06 ); }
			W.writeOnGlass( p.ppm, `${ p.H } H`, Math.max( ...p.show ) ); seen.nmr = i + 1; seen.part = 0; drawTrace(); await wait( 0.6 );

		}
		gone(); G.guide = null;

	}
	async function shoulder() {

		if ( soft() ) return; G.hold = true; snd.relay(); snd.hush( true, 0.03 ); snd.still = true; car( 0 ); G.torch = 0; G.guide = aim( 0.22, 1.5, GZ ); say( '[the light goes out]', 2 ); await wait( 2.6 ); snd.other( [ 0.35, 0.3, 0.5 ], 0.9 ); await wait( 1.3 );
		U.uPalm.value = 1; U.uPalmAt.value.set( 0.60, 0.52 ); reflect( 0.40, - 164.78, 1, Q ); snd.palm(); car( 1 ); hit( 1 ); await wait( 1.25 ); car( 0 ); snd.relay(); await wait( 0.8 ); gone(); car( 1 ); snd.relay(); G.torch = 4; await wait( 0.6 ); tween( 5, k => { U.uPalm.value = 1 - k; } ); snd.hush( false ); snd.still = false; G.guide = null; G.hold = false;

	}

	// light through each of them. It comes out turned, one way and then the other
	async function polarized( z ) {

		G.quiet = true; const keep = rowGoal.slice(); for ( let r = 0; r < T.ROWS.length; r ++ ) { rowGoal[ r ] = 0; rowRate[ r ] = 5; } snd.lampOff( 1, true ); snd.hush( true, 0.1 ); G.torch = 16; say( '[every light goes out but two]', 3 ); await wait( 1.4 );
		[ vis.group, ghost.group ].forEach( ( g, i ) => { const b = bars[ i ]; b.mesh.visible = true; b.mesh.rotation.z = 0; b.mesh.position.set( g.position.x, 1.87, z + 0.02 ); } ); snd.relay( - 0.4 ); snd.relay( 0.4 ); await tween( 0.6, k => { for ( const b of bars ) b.k.value = 2.6 * k; } ); await wait( 1.6 );
		say( 'Polarized light. It goes in straight up and down.', 3.6 ); await wait( 3.4 ); snd.creak( [ - 0.6, 0.3, - 3 ], 0.7, 0.7 ); snd.creak( [ 0.6, 0.3, - 3 ], 0.7, 0.8 );
		await tween( 2.6, k => { bars[ 0 ].mesh.rotation.z = 0.68 * k; bars[ 1 ].mesh.rotation.z = - 0.68 * k; } ); say( 'It comes out turned. One of them turns it right, and one turns it left, by the same angle.', 5.4 ); await wait( 5.2 );
		await tween( 0.8, k => { for ( const b of bars ) b.k.value = 2.6 * ( 1 - k ); } ); for ( const b of bars ) b.mesh.visible = false; for ( let r = 0; r < T.ROWS.length; r ++ ) { rowGoal[ r ] = keep[ r ]; rowRate[ r ] = 2; } snd.lampOn(); snd.hush( false ); G.torch = 8;

	}

	// ---------------------------------------------------------------- the script

	async function script() {

		await intro(); say( 'Monday, 2:51 in the morning. I took a room. I only came out for ice.', 5 );
		await walkTo( 1.6, 'Walk down the hall' ); say( 'There’s fog in here. Indoors.', 3.4 );
		await walkTo( - 7, 'Keep walking' ); G.quiet = true; await wait( 0.3 ); snd.lampOff( 1, true ); await tween( 0.25, k => { spare[ 0 ].k.value = 7 * ( 1 - k ); U.uFlood.value = 15 * ( 1 - k ); } ); say( '[the light behind you goes out]', 3 ); G.quiet = false;
		await walkTo( - 13, 'Keep walking' ); say( 'My room is number 12. These start at 3800.', 4 );
		await walkTo( - 20.6, 'Keep walking' );

		// ---- two narrow bands, and a hall that's empty in only one of two places
		G.quiet = true; dimRow( 3370, 0.9, true ); await wait( 1.1 ); dimRow( 3290, 0.9, true ); say( '[two lights go out. The one between them stays on]', 3.6 ); await wait( 2 );
		let there = false; await read( aim( 0, 1.75, - 39 ), 3.4, 'Hold the frame on the two dark rows', p => { seen.ir = lerp( 4000, 3160, p ); if ( p > 0.5 && ! there ) { there = true; reflect( - 0.2, - 33, 1 ); snd.creak( [ - 0.8, 0.4, - 5 ], 0.6, 0.8 ); } } );
		say( 'There’s nothing in the hall.', 2.6 ); await wait( 2.2 ); G.guide = aim( - 1.74, 1.42, - 26.0 ); G.guideRate = 1.4; reflect( - 0.45, - 30.4, 1 ); await wait( 0.9 ); snd.relay( - 0.5 ); picture( 0, 1.7 ); await wait( 0.7 ); snd.creak( [ - 0.9, 0.3, - 4 ], 0.8, 0.7 ); say( 'It’s in the mirror.', 3 ); await wait( 2.6 ); G.guideRate = 0;
		hold( - 1.74, 1.42, - 25.9, 1.15, 1.45 ); await ask( 'nh', n => { reflect( [ - 0.65, - 0.90, - 1.05 ][ n - 1 ], [ - 29.2, - 27.9, - 26.9 ][ n - 1 ] ); snd.creak( [ - 0.8, 0.3, - 3 ], 0.8, 0.8 ); hit( 0.10 + 0.12 * n ); } );
		glitch( 0.25 ); await wait( 0.1 ); gone(); picture( 0, 0 ); snd.relay( - 0.5 ); say( 'An amine, with two H on its nitrogen. It’s real. It’s just not out here.', 4.6 ); G.torch = 8;
		let floor = 2880, walking = true; until( () => { if ( walking ) seen.ir = Math.min( seen.ir, clamp( interpRow( P.z - 5 ), floor, 3160 ) ); return ! walking; } );
		G.quiet = false; await walkTo( - 43, 'Keep walking' ); G.quiet = true; for ( let i = 0; i < 3; i ++ ) { snd.knock( 0.9, - 0.7 ); await wait( 0.42 ); } say( '[three knocks, from inside a room]', 3 ); await wait( 0.6 ); G.quiet = false;
		await walkTo( - 57, 'Keep walking' ); say( '3150 is lit. Nothing there.', 2.6 );
		await walkTo( - 70.3, 'Keep walking' ); await notMe(); G.torch = 9; floor = 1960;
		await walkTo( - 79, 'Keep walking' ); await latches();
		tv.value = 1; tvLight( 5 ); snd.tvOn( [ - 1.6, 0, - 8 ], 6 ); say( '[a television comes on in one of the rooms]', 3.4 ); floor = 1960;
		await walkTo( - 87.7, 'Go to the open door' ); await television();
		await walkTo( - 91.6, 'Keep walking' ); say( '2250 is lit. No triple bond.', 2.8 );
		await walkTo( - 95.4, 'Keep walking' ); L.cola.value = 0.1; snd.relay( 0.6 ); await wait( 0.25 ); L.cola.value = 0.85; snd.slam( [ 1.2, - 1.2, - 0.6 ], 0.5 ); snd.relay( 0.6 ); say( '[the drink machine drops a can]', 2.8 );
		await walkTo( - 102.6, 'Keep walking' ); await passing(); floor = 1660; await walkTo( - 109, 'Keep walking' ); say( '1710 is lit. No C=O.', 3 );
		await walkTo( - 114, 'Keep walking' ); floor = 1440; dimRow( 1600, 1.0 ); await wait( 0.7 ); dimRow( 1490, 1.0 ); say( '1600 and 1490. That’s a benzene ring.', 3.8 ); cart.position.set( - 0.95, 0, - 131 );
		await walkTo( - 125, 'Keep walking' ); say( 'That cart was behind me.', 3 ); floor = 640; await walkTo( - 133.5, 'Keep walking' ); await cartRun(); dimRow( 1370, 1.4 );
		await walkTo( - 140, 'Keep walking' ); dimRow( 760, 0.9, true ); await wait( 0.6 ); dimRow( 700, 0.9, true ); say( '760 and 700. A ring with one thing attached to it.', 4 );

		// ---- the elevator
		await walkTo( - 150, 'Go to the elevator' ); G.behind = false; walking = false; seen.ir = 640; for ( let r = 0; r < T.ROWS.length; r ++ ) if ( rowGoal[ r ] > 0.01 ) { dim( r, 0, 1 ); await wait( 0.1 ); }
		await wait( 0.8 ); lamp( 1, 1 ); snd.lampOn(); say( '[one light comes on, by an elevator]', 3 ); await walkTo( - 160.2, 'Go to the elevator' ); G.quiet = true; snd.still = true; L.call.value = 3; snd.click(); await wait( 0.8 );
		seen.mode = 'ms'; seen.ms = 0; drawTrace(); G.guide = aim( 0, 2.02, head ); G.guideRate = 2; say( 'It isn’t counting floors.', 3.4 ); await floors(); G.guideRate = 0;
		await read( aim( 0, 2.25, head ), 2.8, 'Hold the frame on the display', null, wide() ? 1.7 : 1.4 ); tween( 0.6, k => { seen.ms = 6 + k; } ); reflect( 0.95, - 151, 1, Q ); G.guide = aim( 0.1, 1.5, head ); for ( const r of [ 12, 13, 14, 15, 16 ] ) { rowGoal[ r ] = 0.8; rowRate[ r ] = 2.5; } snd.lampOn(); lamp( 1, 0.62 ); say( '[the lights come back on, behind you]', 3 ); await wait( 1.6 );
		const nearer = zs => n => { reflect( [ 1.12, 1.08, 0.95 ][ n - 1 ], zs[ n - 1 ], 1, Q ); lamp( 1, 0.62 - 0.16 * n ); snd.thump( [ 0.5, - 1, 4 - n ] ); hit( 0.10 + 0.10 * n ); };
		hold( 0, wide() ? 1.72 : 2.05, head, 1.35, wide() ? 1 : 0.86 ); await ask( 'odd', nearer( [ - 155.4, - 157, - 158 ] ) ); lamp( 1, 0.62 ); led( 106, 1 ); snd.ding( 1 ); await wait( 0.5 ); hold( 0, wide() ? 1.72 : 2.05, head, 1.35, wide() ? 1 : 0.86 ); await ask( 'alpha', nearer( [ - 156.8, - 158, - 158.9 ] ) );
		gone(); G.guide = null; say( 'A nitrogen and a CH₃, on the same carbon.', 3.6 ); await wait( 3 ); G.guide = aim( 0, 1.5, head ); snd.lampOff( 1, true ); lamp( - 1 ); for ( const r of [ 12, 13, 14, 15, 16 ] ) { rowGoal[ r ] = 0; rowRate[ r ] = 5; } led( '' ); await wait( 1 ); snd.ding( 1 ); L.call.value = 0.2; U.uSteam.value = 1; W.clearMarks(); car( 1 ); lift.to = 1; lift.rate = 1.5; snd.slide( 1.5 ); say( '[the doors open]', 2.4 ); await wait( 2.2 ); say( 'It’s empty.', 2.4 ); G.guide = null;
		await walkTo( - 165.25, 'Get in' ); G.hold = true; lift.to = 0; snd.slide( 1.5 ); say( '[the doors close behind you]', 2.6 ); G.torch = 4; await wait( 1.9 );

		// ---- the spectrum, written from inside the mirror
		seen.mode = 'nmr'; seen.nmr = 0; seen.gone = - 1; drawTrace(); document.fonts?.load( '80px "Permanent Marker"' ).catch( () => {} ); G.guide = aim( 0, 1.45, GZ ); say( 'The mirror is fogged up. There’s a scale along the bottom.', 4 ); await wait( 3 ); goal( 'Watch the mirror' ); await writing(); await wait( 0.4 ); await shoulder();
		A.replay( 'See it written again', writing ); await read( aim( W.paneX( 4.06 ), 1.28, GZ ), 1.8, 'Hold the frame on the four lines', null, wide() ? 2.1 : 1.6 ); await read( aim( W.paneX( 1.42 ), 1.5, GZ ), 1.8, 'Now the two tall ones', null, wide() ? 2.1 : 1.6 );
		await until( () => ! G.knocking ); A.replay( null ); G.quiet = true; hold( W.paneX( 2.9 ), 1.42, GZ, wide() ? 0.62 : 0, wide() ? 1.12 : 1.25 );
		await ask( 'nmr', n => { reflect( [ 0.62, 0.52, 0.42 ][ n - 1 ], [ - 164.5, - 164.7, - 164.9 ][ n - 1 ], 1, Q ); U.uPalmAt.value.set( 0.62, 0.5 ); U.uPalm.value = 0.45 + 0.18 * n; snd.squeak( 0.3 ); hit( 0.10 + 0.12 * n ); } ); gone(); tween( 2, k => { U.uPalm.value *= 1 - k; } );
		G.guide = null; say( 'CH₃ on a CH. The ring and the nitrogen are on that same carbon.', 4.6 ); await wait( 3.6 );
		snd.motor( 4.6 ); say( '[the elevator moves]', 2.8 ); if ( ! soft() ) G.shake = 0.6; for ( let i = 0; i < 4; i ++ ) { await wait( 0.7 ); car( i % 2 ? 1 : 0.55 ); } await wait( 1 ); snd.ding( 1 ); await wait( 0.5 ); snd.slide( 1.4 ); say( '[the doors open, behind you]', 2.6 ); await wait( 1.6 );

		// ---- the same hall, the other way round
		await tween( 0.5, k => { W.tape.uFade.value = 1 - k; } ); glitch( 0.4 ); lamp( - 1 ); lift.to = lift.open = 0; U.uSteam.value = 0; W.clearMarks(); L.you = false; G.flip = true; G.hold = false; G.torch = 5; cart.position.set( - 0.95, 0, - 60 ); P.z = P.limit = - 7.5; P.back = - 7.5; P.yaw = P.pitch = 0; for ( let r = 0; r < T.ROWS.length; r ++ ) { rowGoal[ r ] = 1; A.rowNow[ r ] = 1; rowRate[ r ] = 1.2; } snd.still = false; seen.mode = 'ir'; drawTrace();
		await wait( 0.4 ); await tween( 0.8, k => { W.tape.uFade.value = k; } ); say( 'It let me out where I started.', 3 ); await walkTo( - 13, 'Walk down the hall' ); say( 'No. The numbers are backward.', 3.4 );
		await walkTo( - 22.3, 'Keep walking' ); G.quiet = true; dimRow( 3370, 0.8, true ); await wait( 0.7 ); dimRow( 3290, 0.8, true ); await wait( 1.2 ); say( 'The same two rows.', 2.6 ); snd.still = true; await wait( 1.8 );
		seen.mode = 'ir'; seen.twin = 0.001; goal( 'Watch the recorder' ); await tween( 3.4, k => { seen.twin = Math.max( 0.001, k ); } ); say( 'All of it is the same.', 2.6 ); await wait( 1.4 ); seen.twin = 0.001; seen.mode = 'ms'; drawTrace(); await tween( 1.8, k => { seen.twin = Math.max( 0.001, k ); } ); await wait( 1.5 ); seen.twin = 0.001; seen.mode = 'nmr'; drawTrace(); await tween( 1.8, k => { seen.twin = Math.max( 0.001, k ); } ); await wait( 1.4 ); goal( '' );
		G.guide = aim( - 1.25, 1.35, - 28 ); G.guideRate = 1.5; await wait( 1 ); place( - 0.60, - 29.0, 1, { face: false } ); vis.group.rotation.y = - Q + 0.20; picture( 0, 1.0 ); { const a = U.uSigma.value, b = U.uMist.value; tween( 2.5, k => { U.uSigma.value = lerp( a, Math.min( a, 0.018 ), k ); U.uMist.value = b * ( 1 - k ); } ); } snd.relay( 0.5 ); hit( 0.55 ); for ( let r = 0; r < T.ROWS.length; r ++ ) { rowGoal[ r ] = 1; rowRate[ r ] = 2.4; } snd.lampOn(); say( '[every light comes back on]', 2.6 ); await wait( 2.4 ); say( 'It’s out here now. And it’s still in there.', 3.8 ); await wait( 3.2 ); G.guideRate = 0;
		hold( - 1.42, wide() ? 1.30 : 1.75, - 28.6, 1.55, wide() ? 1.22 : 0.86 ); await ask( 'hand', n => { place( - 0.60, [ - 28.2, - 27.4, - 26.7 ][ n - 1 ], 1, { face: false } ); vis.group.rotation.y = - Q + 0.20; snd.thump( [ 0.4, - 1, - 4 ] ); hit( 0.10 + 0.12 * n ); } );

		// ---- the reflection stops copying it
		{ const p = vis.group.position; W.seenIn( vis, 3 ); const g = twin( p.x, p.z, 2, 1 ); g.rotation.y = vis.group.rotation.y; G.guide = aim( - 1.5, 1.35, - 26.6 ); G.hold = true; await wait( 1.6 ); snd.creak( [ 0.6, 0.3, - 3 ], 1, 0.7 ); const z0 = p.z, a = g.rotation.y, z1 = Math.max( z0, - 27.6 ) + 0.9; await tween( 1.8, k => { g.rotation.y = lerp( a, a - 0.5, k ); g.position.x = lerp( p.x, - 0.95, k ); g.position.z = lerp( z0, z1, k ); } ); say( 'Its reflection just moved.', 2.8 ); await wait( 1.6 );
			if ( ! soft() ) { hit( 0.9 ); await tween( 0.35, k => { g.position.z = lerp( z1, - 25.1, k ); g.position.x = lerp( - 0.95, - 1.30, k ); } ); await wait( 0.45 ); } snd.relay( 0.5 ); picture( 0, 0 ); gone(); twinOff(); G.hold = false; await wait( 1.6 ); }
		seen.twin = 1; seen.mode = 'ir'; drawTrace(); snd.still = false; G.torch = 8; G.guide = null; W.form.visible = true; say( '[two sets of footsteps, going away]', 3 ); for ( let i = 0; i < 6; i ++ ) { snd.step( i % 2 === 1 ); await wait( 0.28 ); }

		// ---- two of them
		await walkTo( - 38.3, 'Follow them' ); G.quiet = true; G.guide = aim( 0, 1.45, PZ ); place( - 0.74, PZ, 1, { face: false } ); vis.group.rotation.y = - Q; twin( 0.74, PZ ); hit( 0.5 ); snd.creak( [ - 0.5, 0.4, - 5 ], 0.7, 0.8 ); say( 'There are two of it.', 2.8 ); await wait( 2.8 ); await polarized( PZ ); await wait( 1 );
		// ---- the name
		G.guide = aim( - 1.74, 1.40, - 42.35 ); G.guideRate = 1.8; G.torch = 26; G.zoom = wide() ? 4.4 : 3.4; say( 'A registration card. Two guests, one room.', 4.2 ); await wait( 4.6 ); G.guideRate = 0; G.torch = 9;
		const both = ( z, s = 1 ) => { place( - 0.74, z, s, { face: false } ); vis.group.rotation.y = - Q; twin( 0.74, z, 0, - 1, s ); };
		hold( 0, 1.34, PZ, 2.3, 1.12 ); await ask( 'name', n => { both( [ PZ + 0.8, PZ + 1.5, PZ + 2.1 ][ n - 1 ] ); snd.thump( [ - 0.4, - 1, - 4 ] ); snd.thump( [ 0.4, - 1, - 4 ] ); hit( 0.10 + 0.12 * n ); } );
		await ending();

	}

	async function ending() {

		await outro(); // dark, then the right way round again
		G.flip = false; seen.twin = 0; L.you = true; W.form.visible = false; P.z = - 38.6; P.yaw = 0; P.pitch = 0.02; U.uSigma.value = 0.014; U.uMist.value = 0.1; for ( let r = 0; r < T.ROWS.length; r ++ ) { rowGoal[ r ] = 0; rowRate[ r ] = 1.6; } flood( 0.3, 2.2, - 38.2, 7, [ 1, 0.93, 0.80 ] );
		place( - 0.80, - 44, 1.05, { face: false } ); vis.group.rotation.y = - Q; twin( 0.80, - 44, 0, - 1, 1.05 ); vis.reveal.value = ghost.reveal.value = 0; amb.a.setRGB( 0.075, 0.066, 0.056 ); amb.b.setRGB( 0.050, 0.046, 0.044 );
		let on = true, t = 0; until( dt => { t += dt; vis.group.rotation.y = - Q + 0.62 * Math.sin( t * 0.42 ); ghost.group.rotation.y = - Math.PI - vis.group.rotation.y; return ! on; } ); // each one turns as the other's reflection would
		await tween( 1.8, k => { W.tape.uFade.value = k; } ); G.guide = aim( 0, wide() ? 1.0 : 1.2, - 44 ); G.guideRate = 1.1; await wait( 2.6 ); snd.dawn(); say( 'It’s only a molecule.', 3.2 ); tween( 5, k => { vis.reveal.value = ghost.reveal.value = k; } ); for ( let r = 0; r < T.ROWS.length; r ++ ) { rowGoal[ r ] = 1; if ( r % 3 === 0 ) snd.lampOn(); await wait( 0.2 ); }
		say( 'And its mirror image.', 3 ); await wait( 3.6 ); say( 'Everything I recorded fits both of them. The name on the card fits both, too.', 6 ); await wait( 6.4 );
		snd.ding( 0.8 ); W.tape.uFlipOsd.value = 1; await wait( 2.2 ); on = false; finish();

	}

	// ---------------------------------------------------------------- things that happen around you

	const ahead = ( a, b ) => doors.filter( d => d.z < P.z - a && d.z > P.z - b && ! d.to );
	const events = {
		// a door swings open, and when you get near it, it shuts
		door() { const d = pick( ahead( 5, 12 ) ); if ( ! d ) return null; d.rate = 0.7; d.to = 0.95; snd.latch( side( d ) ); snd.hinge( side( d ), 1.5 ); let t = 0; return dt => { t += dt; if ( d.to && ( t > 6 || d.z > P.z - 4.6 ) ) { d.rate = 9; d.to = 0; snd.slam( side( d ), 0.9 ); if ( ! soft() ) G.shake = Math.max( G.shake || 0, 0.35 ); } return ! d.to && d.a < 0.02; }; },
		// from one room to the one across from it
		cross() { const a = pick( ahead( 6.5, 13.5 ) ), b = a && doors.find( d => d.s === - a.s && Math.abs( d.z - a.z ) < 0.6 ); if ( ! b ) return null; for ( const d of [ a, b ] ) { d.rate = 4; d.to = 1; snd.latch( side( d ) ); } const g = show( a.s * 2.3, 0, a.z, 0.92, [ 9, - 7, 11 ] ); ghost.group.visible = false; let t = - 0.5, ran = false; return dt => { t += dt; if ( t > 0 && ! ran ) { ran = true; g.visible = true; snd.skitter( a.s * 0.5, - a.s * 0.5, 0.6 ); } g.position.x = lerp( a.s * 2.3, - a.s * 2.3, clamp( t / 0.62, 0, 1 ) ); g.position.y = Math.abs( Math.sin( t * 17 ) ) * 0.10; g.rotation.y = - Q + a.s * 0.45; if ( t > 0.62 ) g.visible = false; if ( t > 1 && a.to ) { a.to = b.to = 0; a.rate = b.rate = 8; snd.slam( side( b ), 0.8 ); } return t > 1.4; }; },
		// knocking that keeps pace with you, from inside the rooms
		knocks() { let k = 0, t = 0; const s = pick( [ - 1, 1 ] ); return dt => { t += dt; if ( t > k * 0.55 ) { snd.knock( 0.7, s * 0.75 ); k ++; } return k > 4; }; },
		phone() { snd.ring( [ pick( [ - 1, 1 ] ) * 5, 0, rand( - 9, 3 ) ], 0.16, 1.2 ); snd.ring( [ 5, 0, - 4 ], 0.0001, 0.1 ); say( '[a phone rings in one of the rooms]', 2.6 ); return () => true; },
		latch() { const d = pick( ahead( 2, 9 ) ); if ( ! d ) return null; snd.latch( side( d ), 1 ); return () => true; }
	};

	return { script, events, looks: [ 'door', 'cross', 'over', 'door', 'cross', 'door' ], hears: [ 'phone', 'knocks', 'whisper' ], pieces: { notMe, latches, television, passing, cartRun, floors, writing, shoulder, polarized } };

}
