// Tape 2: Weigh Station. Same rules as Tape 1 (a guided walk, and every scare is also a reading), a new place, and a molecule that is flat.
// Flat is the point: the ring and the C=O share electrons, which moves the C=O row from 1710 to 1685 and keeps the whole thing in one plane.
// So when it turns its edge to you, you can't see it. The insects can: they stop.

import * as THREE from 'three';

export function tape2( A ) {

	const { G, P, seen, wait, tween, until, say, goal, dim, place, gone, turnTo, around, glitch, vanish, walkTo, read, ask, hold, wide, snd, aim, rand, pick, lampOf, pathX, soft, amb, opt, drawTrace, cutaway, rowGoal, rowRate, interpRow, setWalk, setFF, intro, outro, finish, seenBy, show, bearing, wake, W, U, T, vis, ghost, cam } = A;
	const { setLED, phones, beams, gantry, window: win, house, scaleZ: SZ } = W.place, F = - 196, lerp = THREE.MathUtils.lerp, clamp = THREE.MathUtils.clamp;
	const at = v => T.ROWS.indexOf( v ), zOf = v => W.rowZ( at( v ) ), dimRow = ( v, s, sharp ) => dim( at( v ), lampOf( T.ROW_T[ at( v ) ] ), s, sharp );
	const PH = aim( house.x, 1.62, - 172.3 ); // the middle of the row of phones

	// ---------------------------------------------------------------- set pieces

	// it was one of the trees
	async function trunk() {

		if ( soft() ) { await walkTo( - 76, 'Keep walking' ); return; }
		G.quiet = true; place( 5.5, - 80.5, 0.95, { edge: 1 } ); await walkTo( - 75.4, 'Keep walking' );
		setFF( false ); G.hold = true; G.guide = aim( 5.3, 3.0, - 80.5 ); G.guideRate = 6; snd.hush( true, 0.04 ); await wait( 0.55 );
		snd.sting( 0.95 ); G.shake = 1; snd.creak( around( vis.group.position ), 0.9, 0.7 ); turnTo( 0, 0.16 ); say( '[a deep, sudden boom]', 2 ); await wait( 0.85 );
		turnTo( 1, 0.12 ); await wait( 0.22 ); glitch( 0.3 ); gone(); await wait( 0.6 ); snd.hush( false ); G.guide = null; G.guideRate = 0; G.hold = false; say( 'That wasn’t a tree.', 3 ); await wait( 0.6 ); G.quiet = false;

	}

	// two headlights, no engine
	async function headlights() {

		if ( soft() ) return; G.quiet = true; G.hold = true; setFF( false ); const z0 = P.z - 78, z1 = P.z - 5; beams.visible = true; beams.position.set( - 1.4, 0, z0 ); G.guide = aim( - 0.6, 1.6, P.z - 30 ); G.guideRate = 2;
		snd.relay(); say( '[headlights. No engine.]', 3.4 ); const put = z => { beams.position.z = z; U.uFloodP.value.set( - 1.4, 0.85, z + 0.4 ); };
		put( z0 ); tween( 0.4, k => { U.uFlood.value = 900 * k; } ); await tween( 2.6, k => put( lerp( z0, P.z - 34, k ) ) ); await wait( 0.5 );
		place( - 0.5, P.z - 15, 0.98, { edge: 1 } ); turnTo( 0, 0.5 ); snd.creak( around( vis.group.position ), 0.8, 0.8 ); await wait( 1.5 ); // it is standing in the road, between you and them
		snd.whoosh( 0.9 ); await tween( 0.75, k => { put( lerp( P.z - 34, z1, k ) ); if ( k > 0.55 ) gone(); } ); U.uFlood.value = 0; beams.visible = false; G.shake = 0.7; glitch( 0.35 ); snd.hush( true, 0.03 ); await wait( 1.5 ); snd.hush( false );
		G.guide = null; G.guideRate = 0; say( 'There was no car.', 3 ); await wait( 0.8 ); G.hold = false; G.quiet = false;

	}

	// a piece comes off and runs. It carries no charge, so the scale never sees it
	async function drop( i, reads ) {

		const o = new THREE.Vector3(); snd.snap( around( vis.group.position ) ); vis.off[ i ] = o; const d = i ? - 1 : 1; await wait( 0.2 ); snd.drop( around( vis.group.position ) );
		setLED( '- - -' ); await wait( 0.35 ); setLED( reads ); snd.relay();
		snd.skitter( 0, d * 0.9, 1.3 ); await tween( 1.25, k => { o.x = ( i ? 5 : 19 ) * k * k; o.z = d * ( i ? 15 : 5 ) * k * k; o.y = Math.abs( Math.sin( k * 26 ) ) * 0.4 * ( 1 - k * 0.4 ); } ); o.gone = true;

	}
	const whole = () => { vis.off.forEach( ( _, i ) => { vis.off[ i ] = null; } ); vis.low = null; };

	async function knocks( first ) {

		W.clearMarks(); seen.nmr = 0; seen.part = 0; G.quiet = true; const y = 1.30, s = 0.345;
		place( - 7.4, F - 1.5, s, { y, edge: 1 } ); await wait( 0.4 );
		for ( const [ i, p ] of T.PROTONS.entries() ) {

			const x = W.paneX( p.ppm ), n = p.lines.length, one = p.H / n, pan = clamp( x / 9, - 1, 1 ); G.guide = aim( x * 0.75, 2.5, F );
			await tween( i === 2 ? 2.4 : i === 3 ? 0.8 : 1.4, k => { vis.group.position.x = lerp( vis.group.position.x, x, k ); } ); snd.creak( around( vis.group.position ), 0.5 ); turnTo( 0, 0.35 ); await wait( 0.75 );
			say( p.says, 2.6 );
			for ( let k = 0; k < n; k ++ ) { snd.knock( n > 1 ? 0.62 : 1.45, pan ); if ( ! soft() ) G.shake = Math.max( G.shake || 0, 0.12 * one ); W.drawMark( p.ppm + ( ( n - 1 ) / 2 - k ) * 0.15, n > 1 ? 0.46 : 1, 0.030 ); seen.part = k + 1; drawTrace(); if ( ! soft() ) U.uLobby.value = Math.max( 0.42, U.uLobby.value - 0.06 * one ); await wait( 0.6 ); }
			await wait( 0.25 ); // the two CH3 marks stand close together, so their labels go on either side
			W.writeOnGlass( p.ppm + ( i === 2 ? 0.27 : i === 3 ? - 0.27 : 0 ), `${ p.H } H`, i > 1 ? 0.72 : 0.46 ); snd.squeak( pan ); seen.nmr = i + 1; seen.part = 0; drawTrace(); await wait( 0.6 ); turnTo( 1, 0.3 ); await wait( 0.4 );

		}
		G.guide = null; if ( first ) await wait( 0.3 ); gone(); await tween( 1.2, k => { U.uLobby.value = lerp( U.uLobby.value, 0.9, k ); } );

	}

	// one phone for each kind of carbon, from 198 ppm down to 22
	async function ring( first ) {

		seen.mode = 'c13'; seen.c = 0; drawTrace(); G.quiet = true; phones.forEach( p => { p.on = 0; } ); U.uFloodP.value.set( house.x, 2.3, - 174.6 );
		if ( first ) { await wait( 0.4 ); snd.ring( around( phones[ 0 ].pos ), 0.55, 1.5 ); phones[ 0 ].ringing = 1.5; say( '[behind you, a pay phone rings]', 3.4 ); U.uFlood.value = 4; await wait( 1.4 ); G.guide = PH; G.guideRate = 1.5; await wait( 1.6 ); } else { G.guide = PH; G.guideRate = 3; await wait( 1.2 ); }
		G.zoom = wide() ? 1.35 : 1.1;
		for ( const [ i, p ] of phones.entries() ) {

			const h = T.CARBONS[ i ].h, len = first ? 1.25 - 0.07 * i : 0.8; p.ringing = len; p.on = 1.5; snd.ring( around( p.pos ), 0.35 + 0.65 * h, len ); seen.c = i + 1; drawTrace();
			if ( i === 1 && first ) say( '[then the next one]', 2.4 ); if ( i === 3 && first ) say( '[this one is louder]', 2.2 ); tween( 0.2, k => { U.uFlood.value = 4 + 3 * ( i + k ); } ); await wait( len + ( first ? 0.35 : 0.12 ) );

		}
		await wait( 0.8 ); say( 'Seven. Then nothing.', 3 ); if ( ! first ) { G.guide = null; G.guideRate = 0; }

	}

	// every phone at once, and then the dark
	async function allRing() {

		const p = phones[ 3 ]; await wait( 1.2 ); G.guide = p.pos; G.guideRate = 2; G.zoom = wide() ? 2.4 : 1.8;
		p.ringing = 0.9; snd.ring( around( p.pos ), 0.9, 0.9 ); await wait( 1.5 ); snd.drop( around( p.pos ) ); tween( 0.35, k => { p.drop = k; } ); say( '[a receiver falls off its hook]', 3 ); await wait( 1.7 );
		snd.whisper( [ - 0.5, 0, 0.2 ], 10, 0.75 ); say( '[somebody is talking on the line]', 3 ); await wait( 2.9 );
		if ( ! soft() ) {

			G.zoom = 1; say( '[all seven ring at once]', 2 ); phones.forEach( ( q, i ) => { q.ringing = 1.75; snd.ring( around( q.pos ), 1, 1.7, i * 0.03 ); } ); U.uFlood.value = 60; G.shake = 0.5; await wait( 1.75 );
			phones.forEach( q => { q.ringing = 0; q.on = 0; q.lamp.value = q.sign.value = 0; } ); U.uFlood.value = 0; G.torch = 0; G.torchNow = 0; snd.hush( true, 0.02 ); G.batt = true; await wait( 1.9 );
			const d = new THREE.Vector3( PH.x - cam.position.x, 0, PH.z - cam.position.z ).normalize(); place( cam.position.x + d.x * 5.6, cam.position.z + d.z * 5.6, 0.62 ); G.guide = aim( cam.position.x + d.x * 5.6, 2.5, cam.position.z + d.z * 5.6 ); G.guideRate = 5;
			snd.relay(); G.torch = 20; phones.forEach( q => { q.on = 2.2; q.lamp.value = q.sign.value = 2.2; } ); U.uFlood.value = 75; await wait( 0.10 ); snd.sting( 1 ); G.shake = 1; await wait( 1.05 ); turnTo( 1, 0.12 ); await wait( 0.25 ); snd.click(); G.torch = 0; U.uFlood.value = 0; phones.forEach( q => { q.on = 0; q.lamp.value = q.sign.value = 0; } ); await wait( 0.15 ); gone(); await wait( 1.6 ); snd.hush( false ); G.torch = 5; G.batt = false;

		} else { phones.forEach( q => { q.on = 0; } ); await tween( 0.8, k => { U.uFlood.value = 25 * ( 1 - k ); } ); }
		p.drop = 0; G.zoom = 1; G.guideRate = 0; G.guide = null;

	}

	// ---------------------------------------------------------------- the script

	async function script() {

		await intro(); say( 'Saturday, 3:40 in the morning. The car just quit. There’s a weigh station up ahead.', 5 );
		await walkTo( - 6, 'Walk up the road' ); say( 'The numbers are out here, too.', 3.6 );
		await walkTo( - 15, 'Keep walking' ); say( 'It smells like flowers. Nothing out here is in bloom.', 4.4 ); G.quiet = false;
		await walkTo( - 26, 'Keep walking' ); say( '3500 and 3300, still lit. No O–H. It isn’t the one from the parking lot.', 5 );
		await walkTo( - 32, 'Keep walking' );

		// ---- first sight of it, and the first time it turns
		G.quiet = true; await wait( 0.5 ); snd.still = true; say( '[the insects stop]', 3 ); await wait( 1.5 ); glitch( 0.3 ); await wait( 0.1 ); place( 0.5, - 57, 1 );
		dimRow( 3050, 2.4 ); await wait( 0.8 ); dimRow( 2950, 2.4 ); await wait( 0.9 );
		let turned = false; await read( aim( 0.5, 3.4, - 57 ), 3.6, 'Hold the frame on it', p => { seen.ir = lerp( 4000, 2600, p ); if ( p > 0.42 && ! turned ) { turned = true; snd.creak( [ 0, 1, - 5 ], 0.7, 0.8 ); turnTo( 1, 1.5 ); } } );
		await wait( 0.9 ); snd.creak( [ 0, 1, - 5 ], 0.5 ); await tween( 1.6, k => { vis.group.position.x = lerp( 0.5, - 8.8, k * k ); } ); gone(); snd.still = false;
		say( 'It turned sideways, and I couldn’t see it. It’s flat.', 4.4 );
		let floor = 1735, walking = true; until( () => { if ( walking ) seen.ir = Math.min( seen.ir, clamp( interpRow( P.z - 5 ), floor, 2600 ) ); return ! walking; } );
		G.quiet = false; await walkTo( - 60, 'Keep walking' ); await trunk();
		await walkTo( - 87, 'Keep walking' ); await headlights();

		// ---- the C=O that isn't where it should be
		await walkTo( - 97, 'Keep walking' ); G.quiet = true; gone(); await wait( 0.4 ); say( '1710. In the parking lot, this is the one that went out.', 4 ); await wait( 3.4 );
		dimRow( 1685, 0.9, true ); say( '[the next row goes out with a heavy clunk]', 2.8 ); await wait( 1.8 ); place( 0.3, zOf( 1685 ) - 0.6, 1, { edge: 1 } ); await wait( 0.8 ); say( 'Not 1710. The one after it.', 3 );
		let opened = false; await read( aim( 0.3, 3.2, zOf( 1685 ) - 0.6 ), 3.4, 'Hold the frame on the one dark row', p => { seen.ir = lerp( 1735, 1655, p ); if ( p > 0.5 && ! opened ) { opened = true; snd.creak( [ 0, 1, - 5 ], 0.9, 0.7 ); if ( ! soft() ) { snd.sting( 0.35 ); G.shake = 0.4; } turnTo( 0, soft() ? 1.2 : 0.3 ); } } );
		hold( 0.3, 3.0, zOf( 1685 ) - 0.6, 6, 1.1 ); await ask( 'co', n => place( [ 0.2, 0, - 0.2 ][ n - 1 ], P.z - [ 10.4, 8.2, 6.4 ][ n - 1 ], 1 ) );
		turnTo( 1, 0.5 ); await wait( 0.7 ); await vanish(); say( 'It shares electrons with whatever it’s next to. That’s what keeps it flat.', 4.8 ); floor = 640; G.quiet = false; G.behind = true;
		await walkTo( - 107, 'Keep walking' ); dimRow( 1605, 1.6 ); await walkTo( - 118, 'Keep walking' ); dimRow( 1450, 2 );
		await walkTo( - 123, 'Keep walking' ); await cutaway( aim( 8.8, 2.3, P.z - 6.5 ), aim( pathX( P.z ) - 0.2, 2.1, P.z + 2.2 ), 2.3, true, () => { place( pathX( P.z ) + 0.2, P.z + 5.4, 0.9, { edge: 1 } ); turnTo( 0, 1.2 ); } ); await wait( 0.5 ); say( 'There’s somebody in the trees.', 3 );
		dimRow( 1265, 1.8 ); await walkTo( - 132, 'Keep walking' ); dimRow( 1100, 2 ); await walkTo( - 141, 'Keep walking' );

		// ---- the ring
		G.behind = false; G.quiet = true; gone(); await wait( 0.5 ); dimRow( 815, 1.6 ); await wait( 1.6 ); U.uFloodP.value.set( 0, 6.4, - 171 ); snd.relay(); gantry.value = 5; tween( 1.6, k => { U.uFlood.value = 340 * k; } ); await wait( 0.8 );
		place( 0.2, zOf( 815 ) - 0.5, 1, { edge: 1 } ); turnTo( 0, 1.8 ); snd.creak( [ 0, 1, - 5 ], 0.7 ); await wait( 1.9 ); say( 'There’s a hole through the middle of it.', 3.6 );
		walking = false; await read( aim( 0.2, 4.1, zOf( 815 ) - 0.5 ), 3.2, 'Hold the frame on the hole', p => { seen.ir = Math.min( seen.ir, lerp( 900, 610, p ) ); } );
		hold( 0.2, 3.6, zOf( 815 ) - 0.5, 5, 1.05 ); await ask( 'ring', n => place( [ 0.1, 0, - 0.1 ][ n - 1 ], P.z - [ 12, 9.4, 7.2 ][ n - 1 ], 1 ) );
		turnTo( 1, 0.4 ); await wait( 0.6 ); await vanish(); snd.relay(); gantry.value = 0; U.uFlood.value = 0; say( 'A ring, and something on each side of it.', 3.6 );

		// ---- the scale
		await walkTo( - 151, 'Go to the weigh station' ); snd.relay( 0.6 ); win.value = 0.012; say( '[the light in the window goes off]', 3 );
		for ( let r = 0; r < T.ROWS.length; r ++ ) if ( rowGoal[ r ] > 0.01 ) { dim( r, 0, 1.2 ); await wait( 0.12 ); }
		await walkTo( - 163.5, 'Go to the weigh station' ); snd.still = true; snd.hush( true, 0.4 ); await wait( 2.0 );
		seen.mode = 'ms'; seen.ms = 0; setLED( '134 u' ); place( 0, SZ, 0.9 ); snd.flood(); if ( ! soft() ) { snd.sting( 0.5 ); G.shake = 0.6; } say( '[a floodlight slams on]', 2.4 ); snd.hush( false ); U.uFloodP.value.set( 0, 7.4, SZ ); gantry.value = 30; await tween( 0.3, k => { U.uFlood.value = 560 * k; } );
		await wait( 1.6 ); say( 'It’s standing on the scale.', 3 );
		await read( aim( 0, 5.4, SZ ), 2.8, 'Hold the frame on the scale', p => { seen.ms = p; } ); G.guide = aim( 0, 4.7, SZ );
		await wait( 0.4 ); drop( 0, '119 u' ); say( '[something snaps off it, and runs]', 3 ); await wait( 0.7 ); tween( 0.4, k => { seen.ms = 1 + k; } ); await wait( 2.5 );
		drop( 1, '91 u' ); say( '[another piece]', 2.6 ); await wait( 0.7 ); tween( 0.4, k => { seen.ms = 2 + k; } ); await wait( 2.4 );
		say( 'The scale reads only what’s charged. The loose pieces aren’t. They could be anywhere.', 5 ); await wait( 3.6 ); tween( 0.6, k => { seen.ms = 3 + k; } );
		hold( 0, 5.0, SZ, 6, 1 ); await ask( 'ms', n => { place( 0, P.z - [ 13.5, 10.8, 8.4 ][ n - 1 ], 0.9 ); snd.skitter( - 0.9, 0.9, 0.9 ); } );
		snd.lampOff( 1, true ); gantry.value = 0; tween( 0.4, k => { U.uFlood.value = 560 * ( 1 - k ); } ).then( () => { gone(); whole(); } ); setLED( '- - -' ); G.torch = 13; G.dark = 1; await wait( 0.8 ); say( 'Two pieces, loose in the dark. Keep moving.', 3.6 );
		let loose = 2.2; until( dt => { if ( ( loose -= dt ) < 0 && ! soft() ) { loose = rand( 2.6, 4.6 ); const d = pick( [ - 1, 1 ] ); snd.skitter( - 0.9 * d, 0.7 * d, rand( 0.4, 0.8 ) ); } return P.z < - 179.5; } );
		await walkTo( - 180, 'Cross the scale' );

		// ---- the scale weighs what is standing on it
		G.hold = true; setFF( false ); snd.drop( [ 0, - 1, - 1 ] ); setLED( '71 kg' ); snd.relay(); G.guide = aim( 3.3, 1.86, - 188.5 ); G.guideRate = 2.2; G.zoom = wide() ? 2.4 : 1.7; say( '[the plate clanks under you]', 2.4 ); await wait( 2.6 );
		setLED( '71 kg + 134 u' ); snd.relay(); await wait( 2.0 ); say( 'I’m the only one standing on it.', 3.4 ); await wait( 1.4 );
		if ( ! soft() ) {

			snd.other( [ 0.2, 0.6, 1.8 ], 1 ); await wait( 2.0 ); place( pathX( P.z ) + 0.2, P.z + 8.4, 0.92, { edge: 1 } ); snd.hush( true, 0.05 ); G.zoom = 1; G.guide = aim( pathX( P.z ) + 0.2, 3.7, P.z + 8.4 ); G.guideRate = 3.4; await wait( 1.5 );
			for ( const r of [ 14, 15, 16 ] ) { rowGoal[ r ] = 1; rowRate[ r ] = 26; } snd.relay(); turnTo( 0, 0.14 ); snd.sting( 0.95 ); G.shake = 1; await wait( 1.0 ); for ( const r of [ 14, 15, 16 ] ) { rowGoal[ r ] = 0; rowRate[ r ] = 14; } turnTo( 1, 0.1 ); await wait( 0.2 ); glitch( 0.4 ); gone(); setLED( '71 kg' ); await wait( 0.8 ); snd.hush( false );

		} else { await wait( 1 ); setLED( '71 kg' ); }
		G.torch = 5; G.dark = 0; G.zoom = 1; G.guide = aim( 0, 2, - 200 ); G.guideRate = 2.6; await wait( 1.6 ); G.guide = null; G.guideRate = 0; G.hold = false;

		// ---- the trailer
		await walkTo( - 183, 'Get off the scale' ); setLED( '- - -' ); seen.mode = 'nmr'; seen.nmr = 0; { const a = U.uSigma.value, b = U.uMist.value; tween( 5, k => { U.uSigma.value = lerp( a, Math.min( a, 0.016 ), k ); U.uMist.value = b * lerp( 1, 0.45, k ); } ); }
		await wait( 0.4 ); snd.relay(); say( '[a trailer lights up, across both lanes]', 3 ); await tween( 0.5, k => { U.uLobby.value = 0.95 * k; } );
		document.fonts?.load( '80px "Permanent Marker"' ).catch( () => {} ); await wait( 1.6 ); say( 'It’s inside.', 2.4 ); goal( 'Listen' ); await wait( 1 ); await knocks( true );
		A.replay( 'Hear the knocks again', () => knocks( false ) );
		await read( aim( W.paneX( 7.535 ), 2.35, F ), 1.8, 'Hold the frame on the two pairs', null, wide() ? 2.3 : 2 );
		await read( aim( W.paneX( 2.46 ), 2.7, F ), 1.8, 'Now the two single marks', null, wide() ? 2.3 : 2 );
		await until( () => ! G.knocking ); A.replay( null ); G.quiet = true;
		hold( W.paneX( 5 ), 2.5, F, 3.6, wide() ? 1.15 : 1.35 ); await ask( 'nmr', n => { place( W.paneX( 5 ), F - 1.6 + 0.3 * n, 0.345, { y: 1.30 } ); snd.knock( 1.2 + n * 0.2, 0 ); U.uLobby.value *= 0.82; } );
		gone(); say( 'Across from each other. The same on both sides.', 3.6 ); await wait( 2.6 );
		snd.relay(); snd.hush( true, 0.05 ); await tween( 0.14, k => { U.uLobby.value *= 1 - k; } ); U.uLobby.value = 0; say( '[the trailer goes dark]', 2.4 ); await wait( 2.6 ); snd.hush( false );

		// ---- the phones
		await ring( true ); A.replay( 'Hear the phones again', () => ring( false ) );
		await read( PH, 2.2, 'Hold the frame on the phones', null, wide() ? 1.5 : 1.15 ); await until( () => ! G.knocking ); A.replay( null ); G.quiet = true;
		hold( PH.x, 1.7, PH.z, - 3.4, wide() ? 1.3 : 1.1 ); await ask( 'c13', n => { place( [ 6.4, 4.6, 3.2 ][ n - 1 ], [ - 174.6, - 176.8, - 178.7 ][ n - 1 ], 0.62 ); } );
		if ( vis.group.visible ) await vanish(); say( 'Two carbons, answering on somebody else’s line.', 3.6 ); await allRing();

		// ---- the name
		G.quiet = true; G.guide = aim( 3.3, 1.55, - 188.5 ); G.guideRate = 2; W.form.visible = true; snd.printer(); say( '[a printer chatters]', 2.6 ); tween( 2.4, k => { U.uLobby.value = 0.55 * k; } ); await wait( 1.4 );
		await walkTo( - 186, 'Go to the printer' ); G.guide = aim( 3.27, wide() ? 1.22 : 1.18, - 188.38 ); G.zoom = wide() ? 5.2 : 4.6; G.torch = 16; say( 'A ticket. NAME OF LOAD, and a blank line.', 4.4 ); await wait( 4 ); G.zoom = 1; G.torch = 5;
		place( - 2.0, F + 0.9, 0.56, { edge: 1 } ); turnTo( 0, 1.1 ); snd.creak( [ - 1, 1, - 5 ], 0.6 ); await wait( 0.9 );
		hold( - 1.6, 2.7, F + 0.9, 3.2, 1 ); await ask( 'name', n => { place( [ - 1.8, - 1.5, - 1.2 ][ n - 1 ], - 186 - [ 7.6, 6.2, 5.0 ][ n - 1 ], [ 0.58, 0.60, 0.62 ][ n - 1 ] ); snd.knock( 1.3, - 0.1 ); } );
		await ending();

	}

	async function ending() {

		await outro(); // dark, then dawn. It is behind you, and it is only a molecule.
		P.z = - 186; W.form.visible = true; whole(); place( - 0.8, - 169.5, 0.92, { face: false } ); vis.group.rotation.y = Math.PI * 0.5 + 0.9; vis.reveal.value = 0; P.yaw = 0; P.pitch = 0; U.uLobby.value = 0.25; win.value = 0.3;
		await tween( 1.8, k => { W.tape.uFade.value = k; } );
		G.guide = new THREE.Vector3( - 0.8, 3.2, - 169.5 ); G.guideRate = 1.1; await wait( 3.8 );
		snd.dawn(); say( 'It’s only a molecule.', 3.4 ); tween( 5, k => { vis.reveal.value = k; } ); await wake();
		say( 'Flat, because its ring and its C=O share electrons.', 5 ); await wait( 5.2 );
		say( 'It still smells like flowers. They put it in soap.', 5 ); await wait( 5 ); finish();

	}

	// ---------------------------------------------------------------- things in the distance

	const events = {
		// a line among the trees. Look straight at it, and it opens
		stand() {

			const d = pick( [ - 1, 1 ] ), g = show( rand( 8.8, 12.5 ) * d, 0, P.z - rand( 15, 24 ), 0.92, [ 0.2, - 0.2 ] ); let t = 0, l = 0, e = 1;
			return dt => { t += dt; if ( seenBy( g.position, 0.20 ) ) l += dt; if ( l > 0.5 ) { if ( e === 1 ) snd.creak( around( g.position ), 0.7, 0.8 ); e = Math.max( 0, e - dt * 5 ); } g.rotation.y = bearing( g.position ) + e * Math.PI / 2; if ( l > 1.3 || t > 10 || g.position.z > P.z - 6 ) { if ( l > 1.3 ) glitch( 0.22 ); return true; } return false; };

		},
		// somebody else's phone, a long way up the road
		far() { snd.ring( [ rand( - 6, 6 ), 0, - 24 ], 0.7, 1.4 ); say( '[a phone, far away]', 2.4 ); return () => true; },
		snap() { snd.snap( [ pick( [ - 1, 1 ] ) * rand( 5, 9 ), 0, rand( - 8, 5 ) ] ); return () => true; }
	};

	return { script, events, looks: [ 'stand', 'dart', 'over', 'stand', 'dome', 'dart', 'stand', 'perch' ], hears: [ 'snap', 'far', 'whisper' ], pieces: { trunk, headlights, allRing, ring, knocks, drop, whole } };

}
