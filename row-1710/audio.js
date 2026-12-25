// Row 1710's sound. Every effect is a field recording in the public domain (CC0), cut and layered for this game: sounds/CREDITS.md
// lists them all. The echo of each place was computed from its size and surfaces. The first engine, which synthesized everything,
// is synth.js: a recording that has not arrived yet is played by its synthesized version, and #synth in the address plays the
// whole tape that way, to compare the two.

import { Synth } from './synth.js';

// how many takes there are of each sound, so nothing is heard twice in a row
const TAKES = { bell: 4, breath_in: 3, breath_out: 4, chalk: 8, chalk_w: 3, click: 2, clink: 4, clunk: 4, creak: 8, cry: 2, drip: 2, drop: 2, fear_in: 4, fear_out: 4, gull: 3, hinge: 2, knock_door: 5, knock_glass: 5, lampoff: 3, lampon: 2, latch: 4, other: 3, palm: 2, pop: 2, reel: 4, relay: 4, scrape: 3, screech: 2, shatter: 3, skitter: 3, slam: 3, slap: 4, slide: 2, snap: 3, splash: 2, squeak: 4, static: 3, step_asph: 10, step_rug: 10, step_tile: 10, step_wood: 10, sting: 2, thump: 4, tick: 2, tube: 4, wheel: 3, whisper: 4, whoosh: 2 };
// the length of each bed, in seconds: where it loops
const LOOP = { hiss_loop: 8.1, hum_loop: 6.9, near_loop: 12.0, strain_loop: 5.6, air_loop: 9.3, wind_loop: 10.0, bugs_loop: 7.6, sea_loop: 11.0, room4_loop: 9.3, room5_loop: 9.3, gas_loop: 3.9 };
// where the firm strokes begin in each stretch of chalk on the board, in seconds
const CHALK = { chalk_w_1: [ 0.4, 0.75, 1.25, 2.44 ], chalk_w_2: [ 0.2, 0.61, 1.91, 2.29 ], chalk_w_3: [ 0.22, 0.5 ] };
// what every tape needs, and what each place adds
const BEDS = [ 'air_loop', 'wind_loop', 'hiss_loop', 'hum_loop', 'near_loop', 'strain_loop' ];
const COMMON = [ 'click', 'relay', 'breath_in', 'breath_out', 'fear_in', 'fear_out', 'heart', 'static', 'rewind', 'good', 'lampoff', 'blackout', 'lampon', 'flood', 'creak', 'other', 'whisper', 'sting', 'drop', 'skitter', 'whoosh', 'scrape', 'squeak', 'cry', 'drag', 'dawn' ];
const TAPE = {
	1: { ir: 'ir_lot', wet: - 17, step: 'step_asph', more: [ 'knock_glass' ] },
	2: { ir: 'ir_road', wet: - 19, step: 'step_asph', bed: { bugs: 'bugs_loop' }, more: [ 'knock_glass', 'ring', 'snap', 'printer' ] },
	3: { ir: 'ir_pier', wet: - 19, step: 'step_wood', bed: { sea: 'sea_loop' }, more: [ 'slap', 'drip', 'thump', 'tick', 'splash', 'crash', 'reel', 'turnstile', 'bell', 'horn', 'gull', 'pour' ] },
	4: { ir: 'ir_hall', wet: - 12, step: 'step_rug', bed: { room: 'room4_loop' }, more: [ 'knock_door', 'latch', 'slam', 'thump', 'ding', 'hinge', 'wheel', 'slide', 'motor', 'tv', 'palm', 'ring' ] },
	5: { ir: 'ir_lab', wet: - 10, step: 'step_tile', bed: { room: 'room5_loop', jet: 'gas_loop' }, more: [ 'chalk', 'chalk_w', 'tube', 'pop', 'clink', 'clunk', 'slam', 'thump', 'palm', 'snap', 'screech', 'shatter', 'tap' ] }
};
// the mix, in decibels. Every sound was rendered through the first engine and through this one, both weighted the way hearing is, and set between the two results:
// a recording has more in the middle of the range than a synthesized thump does, so matching the meter alone would have made it too loud
const MIX = {
	air_loop: - 8, wind_loop: - 8, hiss_loop: - 9, hum_loop: 18.7, near_loop: 6.6, strain_loop: 11.3, bugs_loop: 33.9, sea_loop: 9.2, room4_loop: 1.4, room5_loop: 2.4, gas_loop: 27.6,
	step_asph: - 3, step_wood: - 6, step_rug: - 13, step_tile: - 4, click: - 7, good: - 9, rewind: - 11, dawn: - 7, static: - 3, breath_in: - 9, breath_out: - 9, fear_in: - 9, fear_out: - 9, heart: - 5,
	relay: - 6, lampoff: - 6, blackout: - 5.5, lampon: - 18, flood: - 3, tube: - 6,
	knock_glass: 2, knock_door: 5.5, drag: - 6, palm: - 2, other: 3.5, creak: 3, whisper: - 1, sting: 1.5, drop: 14, skitter: - 12, whoosh: - 12, scrape: 1, cry: - 10.5, squeak: - 15, thump: 10, slam: 6, snap: 14, ring: 20, printer: - 13,
	slap: 4, drip: - 1, tick: 11.5, splash: 8, crash: - 1, reel: 12, turnstile: 20, bell: 18, horn: - 4, gull: - 14.5, pour: - 9,
	ding: 1.5, latch: 6, hinge: 3.5, wheel: 6, slide: - 15, motor: 0, tv: 5,
	chalk: - 6, chalk_w: - 3, screech: - 2, pop: - 2, clink: 0, shatter: 12, tap: 6, clunk: 4.5
};

const db = x => 10 ** ( x / 20 ), clamp = ( x, a, b ) => Math.min( b, Math.max( a, x ) );
const files = n => TAKES[ n ] ? Array.from( { length: TAKES[ n ] }, ( _, i ) => `${ n }_${ i + 1 }` ) : [ n ];

export class Sound extends Synth {

	constructor() { super(); this.buf = {}; this.last = {}; this.synth = /synth/.test( location.hash ); }

	// fetch and decode a tape's recordings, before the first tap. all: every tape's, for the tests
	load( tape = 1, progress, all = false ) {

		if ( this.loading && tape === this.tape ) return this.loading; this.tape = tape; this.loaded = this.bedsIn = false; this.all = all; const O = window.OfflineAudioContext || window.webkitOfflineAudioContext;
		if ( this.synth || ! O ) { this.synth = true; return this.loading = Promise.resolve(); }
		const T = TAPE[ tape ] || TAPE[ 1 ], use = all ? Object.values( TAPE ) : [ T ], first = [ ...BEDS ], groups = [];
		for ( const t of use ) { first.push( ...Object.values( t.bed || {} ), t.ir ); groups.push( t.step ); } groups.push( ...COMMON ); for ( const t of use ) groups.push( ...t.more );
		const want = a => [ ...new Set( a.flatMap( files ) ) ].filter( f => ! this.buf[ f ] ), A = want( first ), B = want( groups ).filter( f => ! A.includes( f ) ), total = A.length + B.length, dec = this.dec ||= new O( 2, 1, 48000 ); let done = 0; this.missing ||= [];
		const get = async f => {

			try { const r = await fetch( new URL( `sounds/${ f }.mp3`, import.meta.url ) ); if ( ! r.ok ) throw new Error( r.status ); const a = await r.arrayBuffer(); this.buf[ f ] = await new Promise( ( ok, no ) => { const p = dec.decodeAudioData( a, ok, no ); if ( p?.catch ) p.catch( no ); } ); }
			catch ( e ) { this.missing.push( f ); }
			progress?.( ++ done / total );

		};
		const pool = q => Promise.all( Array.from( { length: 6 }, async () => { while ( q.length ) await get( q.shift() ); } ) );
		// the beds and the place's echo come first, and are connected as soon as they are in: a slow connection gets its night air before its doors
		const mine = this.loading = pool( A ).then( () => { if ( this.loading !== mine ) return; this.bedsIn = true; if ( this.ctx ) this.plumb(); return pool( B ); } ).then( () => { if ( this.loading === mine ) this.loaded = true; } ); return mine; // choosing another tape before this one is in starts again

	}

	start( ctx ) {

		if ( this.ctx ) { this.ctx.resume(); return; } if ( ! this.core( ctx ) ) return; if ( ! this.loading ) this.load( this.tape || 1 ); if ( this.synth ) { this.beds(); return; }
		const c = this.ctx; for ( const [ n, to ] of [ [ 'hum', this.bed ], [ 'near', this.out ], [ 'bugs', this.bed ], [ 'sea', this.bed ], [ 'room', this.bed ], [ 'strain', this.out ] ] ) this.ctl( n, to );
		const f = this.strainF = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 300; f.Q.value = 1.2; f.connect( this.strain );
		// a limiter after the compressor: the loudest moments (the hit, a knock and the drone together) went past full scale and were clipped
		const lim = c.createDynamicsCompressor(), trim = c.createGain(); lim.threshold.value = - 4; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.001; lim.release.value = 0.09; trim.gain.value = db( - 1.5 ); this.comp.disconnect(); this.comp.connect( lim ).connect( trim ).connect( c.destination );
		this.wet = c.createGain(); this.wet.gain.value = 0; this.verb = c.createConvolver(); this.verb.normalize = false; this.wet.connect( this.verb ).connect( this.out ); // the place's echo
		if ( this.bedsIn ) this.plumb(); // otherwise load() does it when they are in

	}

	// connect the recorded beds to the levels the game sets. If one of them never arrived, the synthesized beds take over, all together
	plumb() {

		if ( this.done || ! this.ctx || this.synth ) return; this.done = true; const c = this.ctx, T = TAPE[ this.tape ] || TAPE[ 1 ], bed = { ...( this.all ? { bugs: 'bugs_loop', sea: 'sea_loop', room: 'room4_loop', jet: 'gas_loop' } : T.bed ) }, gas = bed.jet; delete bed.jet;
		if ( [ ...BEDS, ...Object.values( bed ) ].some( n => ! this.buf[ n ] ) ) this.beds(); // this also covers a burner: gas() synthesizes its own
		else {

			this.run( 'air_loop', this.bed ); this.wind = this.run( 'wind_loop', this.bed ); this.hiss = this.run( 'hiss_loop', this.bed ); this.run( 'hum_loop', this.hum ); this.run( 'near_loop', this.near );
			for ( const [ k, n ] of Object.entries( bed ) ) this.run( n, this[ k ] );
			this.run( 'strain_loop', this.strainF );
			if ( gas && this.buf[ gas ] && ! this.jet ) { this.ctl( 'jet', this.out ); this.run( gas, this.jet ); const a = c.createGain(); a.gain.value = 0.5; this.jet.connect( a ).connect( this.wet ); this.burner = true; }

		}
		this.echoing = this.echo( T );

	}
	settle() { return this.echoing || Promise.resolve(); }

	// a bed: a recording that loops for as long as the tape runs
	run( n, to ) { const c = this.ctx, s = c.createBufferSource(), a = c.createGain(); s.buffer = this.buf[ n ]; s.loop = true; s.loopStart = 0.12; s.loopEnd = 0.12 + LOOP[ n ]; a.gain.value = db( MIX[ n ] || 0 ); s.connect( a ).connect( to ); s.start( 0, 0.12 + Math.random() * LOOP[ n ] * 0.8 ); return a; }

	// the echo of the place. The convolver wants the response at the context's own rate, and its level is set from the response's energy, so every place sits where TAPE says
	async echo( T ) {

		let b = this.buf[ T.ir ]; const c = this.ctx; if ( ! b ) return;
		if ( b.sampleRate !== c.sampleRate ) { const O = window.OfflineAudioContext || window.webkitOfflineAudioContext, o = new O( 2, Math.ceil( b.duration * c.sampleRate ), c.sampleRate ), s = o.createBufferSource(); s.buffer = b; s.connect( o.destination ); s.start(); b = await new Promise( ok => { o.oncomplete = e => ok( e.renderedBuffer ); const p = o.startRendering(); if ( p?.catch ) p.catch( () => ok( null ) ); } ); if ( ! b ) return; }
		let e = 0; for ( let ch = 0; ch < b.numberOfChannels; ch ++ ) { const d = b.getChannelData( ch ); for ( let i = 0; i < d.length; i ++ ) e += d[ i ] * d[ i ]; } e /= b.numberOfChannels;
		try { this.verb.buffer = b; this.wet.gain.value = db( T.wet ) / Math.sqrt( e || 1 ); } catch ( err ) { this.wet.gain.value = 0; }

	}

	has( n ) { return ! this.synth && !! this.ctx && files( n ).some( f => this.buf[ f ] ); }
	take( n ) { const have = files( n ).filter( f => this.buf[ f ] ); if ( ! have.length ) return null; let f; do f = have[ Math.random() * have.length | 0 ]; while ( have.length > 1 && f === this.last[ n ] ); this.last[ n ] = f; return this.buf[ f ]; }

	// play one recording. r: a place around your head, in metres. pan and sweep: left to right. g: gain. rate: tape speed. at: seconds from now. off and dur: which part.
	// fi and fo: fades. lp: a low-pass, for things that are far off or soft. wet: how much of it goes to the place's echo
	play( n, o = {} ) {

		const c = this.ctx, b = this.take( n ); if ( ! c || ! b ) return null;
		const t = c.currentTime + 0.005 + ( o.at || 0 ), s = c.createBufferSource(), v = c.createGain(), rate = o.rate || 1, off = typeof o.off === 'function' ? o.off( this.last[ n ], b ) : o.off || 0, full = ( b.duration - off ) / rate, len = Math.min( o.dur ?? full, full ), g = ( o.g ?? 1 ) * db( MIX[ n ] || 0 ), fi = o.fi || 0, fo = Math.min( o.fo ?? 0.08, len * 0.5 );
		s.buffer = b; s.playbackRate.value = rate; v.gain.setValueAtTime( fi ? 0 : g, t ); if ( fi ) v.gain.linearRampToValueAtTime( g, t + Math.min( fi, len * 0.5 ) );
		if ( len < full - 0.01 ) { v.gain.setValueAtTime( g, t + len - fo ); v.gain.linearRampToValueAtTime( 0, t + len ); }
		let from = s; if ( o.lp ) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.lp; f.Q.value = 0.5; s.connect( f ); from = f; } from.connect( v );
		let far = 1;
		if ( o.r ) { v.connect( this.at( o.r ) ); far = Math.sqrt( 1.6 / Math.max( 1.6, Math.hypot( ...o.r ) ) ); } // the echo falls away more slowly than the sound itself
		else if ( ( o.pan || o.sweep != null ) && c.createStereoPanner ) { const p = c.createStereoPanner(); p.pan.setValueAtTime( o.pan || 0, t ); if ( o.sweep != null ) p.pan.linearRampToValueAtTime( o.sweep, t + len ); v.connect( p ).connect( this.out ); }
		else v.connect( this.out );
		const w = ( o.wet ?? 1 ) * far; if ( w && this.wet ) { const a = c.createGain(); a.gain.value = w; v.connect( a ).connect( this.wet ); }
		s.start( t, off ); if ( len < full - 0.01 ) s.stop( t + len + 0.03 ); return s;

	}

	// ---------- the camcorder, and you ----------

	step( far = false ) { const n = this.tile ? 'step_tile' : this.rug ? 'step_rug' : this.wood ? 'step_wood' : 'step_asph'; if ( ! this.has( n ) ) return super.step( far ); this.play( n, { g: ( far ? 0.42 : 1 ) * ( 0.85 + Math.random() * 0.3 ), rate: 0.95 + Math.random() * 0.1, lp: far ? 2400 : 0, wet: far ? 1.6 : 1 } ); }
	click() { if ( ! this.has( 'click' ) ) return super.click(); this.play( 'click', { wet: 0 } ); }
	good() { if ( ! this.has( 'good' ) ) return super.good(); this.play( 'good', { wet: 0 } ); }
	rewind( s = 1.6 ) { if ( ! this.has( 'rewind' ) ) return super.rewind( s ); this.play( 'rewind', { dur: s + 0.15, fo: 0.12, wet: 0 } ); }
	dawn() { if ( ! this.has( 'dawn' ) ) return super.dawn(); this.play( 'dawn', { wet: 0 } ); }
	static( s = 0.25, g = 0.10 ) { if ( ! this.has( 'static' ) ) return super.static( s, g ); this.play( 'static', { g: g / 0.10, off: Math.random() * 0.3, dur: s + 0.05, fo: 0.04, wet: 0 } ); }
	// your own breath on the camcorder's microphone; f is fear, 0 to 1
	breath( f, len ) { const k = f > 0.45 ? 'fear' : 'breath'; if ( ! this.has( k + '_in' ) || ! this.has( k + '_out' ) ) return super.breath( f, len ); const g = 0.35 + 0.65 * f; this.play( k + '_in', { g, wet: 0 } ); this.play( k + '_out', { g, at: len * 0.47, wet: 0 } ); }
	heart( f ) { if ( ! this.has( 'heart' ) ) return super.heart( f ); this.play( 'heart', { g: f, wet: 0 } ); }

	// ---------- lamps ----------

	relay( pan = 0 ) { if ( ! this.has( 'relay' ) ) return super.relay( pan ); this.play( 'relay', { pan } ); }
	lampOff( near = 1, sharp = false ) { const n = sharp ? 'blackout' : 'lampoff'; if ( ! this.has( n ) ) return super.lampOff( near, sharp ); this.play( n, { g: ( 0.05 + 0.13 * near ) / 0.18, lp: near < 0.6 ? 3200 : 0, wet: near < 0.6 ? 1.5 : 1 } ); }
	lampOn() { if ( ! this.has( 'lampon' ) ) return super.lampOn(); this.play( 'lampon' ); }
	flood() { if ( ! this.has( 'flood' ) ) return super.flood(); this.play( 'flood', { wet: 1.3 } ); }
	tube( near = 1 ) { if ( ! this.has( 'tube' ) ) return super.tube( near ); this.play( 'tube', { g: near } ); }

	// ---------- it ----------

	knock( force = 1, pan = 0 ) { const n = this.rug ? 'knock_door' : 'knock_glass'; if ( ! this.has( n ) ) return super.knock( force, pan ); this.play( n, { g: force, pan, lp: force < 0.5 ? 2200 : 0, rate: force > 1.2 ? 0.96 : 1 } ); }
	drag( pan = 0 ) { if ( ! this.has( 'drag' ) ) return super.drag( pan ); this.play( 'drag', { pan } ); }
	palm() { if ( ! this.has( 'palm' ) ) return super.palm(); this.play( 'palm' ); }
	other( r, g = 0.5 ) { if ( ! this.has( 'other' ) ) return super.other( r, g ); this.play( 'other', { r, g: g / 0.8 } ); }
	creak( r, g = 0.4, pitch = 1 ) { if ( ! this.has( 'creak' ) ) return super.creak( r, g, pitch ); this.play( 'creak', { r, g: g / 0.6, rate: clamp( pitch, 0.6, 1.5 ) } ); }
	whisper( r, n = 6, g = 0.5 ) { if ( ! this.has( 'whisper' ) ) return super.whisper( r, n, g ); const d = n * 0.16 + 0.15; this.play( 'whisper', { r, g: g / 0.75, dur: Math.min( d, 1.3 ), fi: 0.03, fo: 0.12 } ); if ( d > 1.45 ) this.play( 'whisper', { r, g: g / 0.75, at: 1.15, dur: d - 1.15, fi: 0.08, fo: 0.12 } ); }
	sting( k = 1 ) { if ( ! this.has( 'sting' ) ) return super.sting( k ); this.play( 'sting', { g: k, wet: 0.6 } ); }
	drop( r ) { if ( ! this.has( 'drop' ) ) return super.drop( r ); this.play( 'drop', { r } ); }
	skitter( pan0, pan1, s = 1.1 ) { if ( ! this.has( 'skitter' ) ) return super.skitter( pan0, pan1, s ); this.play( 'skitter', { pan: pan0, sweep: pan1, rate: clamp( 1.5 / s, 0.8, 1.4 ), dur: s + 0.2, fo: 0.15 } ); }
	whoosh( s = 1.5 ) { if ( ! this.has( 'whoosh' ) ) return super.whoosh( s ); this.play( 'whoosh', { rate: clamp( 1.8 / s, 0.75, 1.5 ), wet: 0.5 } ); }
	scrape( r, s = 1.8 ) { if ( ! this.has( 'scrape' ) ) return super.scrape( r, s ); this.play( 'scrape', { r, dur: s + 0.2, fo: 0.2 } ); }
	cry( pan = 0 ) { if ( ! this.has( 'cry' ) ) return super.cry( pan ); this.play( 'cry', { pan, lp: 5000, wet: 2 } ); }
	squeak( pan = 0 ) { if ( ! this.has( 'squeak' ) ) return super.squeak( pan ); this.play( 'squeak', { pan } ); }
	thump( r ) { if ( ! this.has( 'thump' ) ) return super.thump( r ); this.play( 'thump', { r } ); }
	slam( r, k = 1 ) { if ( ! this.has( 'slam' ) ) return super.slam( r, k ); this.play( 'slam', { r, g: k, wet: 1.3 } ); }
	snap( r ) { if ( ! this.has( 'snap' ) ) return super.snap( r ); this.play( 'snap', { r } ); }
	ring( r, g = 0.6, d = 1.4, at = 0 ) { if ( ! this.has( 'ring' ) ) return super.ring( r, g, d, at ); this.play( 'ring', { r, g: g / 0.9, at, dur: d + 0.55, fo: 0.5 } ); }
	printer() { if ( ! this.has( 'printer' ) ) return super.printer(); this.play( 'printer', { wet: 0.6 } ); }

	// ---------- the pier ----------

	slap( r, k = 1 ) { if ( ! this.has( 'slap' ) ) return super.slap( r, k ); this.play( 'slap', { r, g: k } ); }
	drip() { if ( ! this.has( 'drip' ) ) return super.drip(); this.play( 'drip' ); }
	tick( r ) { if ( ! this.has( 'tick' ) ) return super.tick( r ); this.play( 'tick', { r } ); }
	splash( r, k = 1 ) { if ( ! this.has( 'splash' ) ) return super.splash( r, k ); this.play( 'splash', { r, g: k } ); }
	crash() { if ( ! this.has( 'crash' ) ) return super.crash(); this.play( 'crash' ); }
	reel( r, s = 0.8 ) { if ( ! this.has( 'reel' ) ) return super.reel( r, s ); this.play( 'reel', { r, dur: s + 0.1, fo: 0.08 } ); }
	turnstile( r ) { if ( ! this.has( 'turnstile' ) ) return super.turnstile( r ); this.play( 'turnstile', { r } ); }
	bell( r, k = 1 ) { if ( ! this.has( 'bell' ) ) return super.bell( r, k ); this.play( 'bell', { r, g: k } ); }
	horn() { if ( ! this.has( 'horn' ) ) return super.horn(); this.play( 'horn', { pan: 0.2, wet: 2 } ); }
	gull( pan = 0 ) { if ( ! this.has( 'gull' ) ) return super.gull( pan ); this.play( 'gull', { pan, wet: 1.5 } ); }
	pour() { if ( ! this.has( 'pour' ) ) return super.pour(); this.play( 'pour' ); }

	// ---------- the motel ----------

	ding( k = 1, pan = 0 ) { if ( ! this.has( 'ding' ) ) return super.ding( k, pan ); this.play( 'ding', { g: k, pan } ); }
	latch( r, k = 1 ) { if ( ! this.has( 'latch' ) ) return super.latch( r, k ); this.play( 'latch', { r, g: k } ); }
	hinge( r, s = 1.4 ) { if ( ! this.has( 'hinge' ) ) return super.hinge( r, s ); this.play( 'hinge', { r, rate: clamp( 1.6 / s, 0.8, 1.3 ) } ); }
	wheel( r, s = 1 ) { if ( ! this.has( 'wheel' ) ) return super.wheel( r, s ); this.play( 'wheel', { r, dur: s + 0.1, fo: 0.15 } ); }
	slide( s = 1.5 ) { if ( ! this.has( 'slide' ) ) return super.slide( s ); this.play( 'slide', { rate: clamp( 2.2 / s, 0.8, 1.5 ) } ); }
	motor( s = 4 ) { if ( ! this.has( 'motor' ) ) return super.motor( s ); this.play( 'motor', { dur: s, fi: s * 0.25, fo: s * 0.3, wet: 0.5 } ); }
	tvOn( r, s = 5 ) { if ( ! this.has( 'tv' ) ) return super.tvOn( r, s ); this.play( 'tv', { r, dur: s, fo: 0.3 } ); }

	// ---------- the lab ----------

	// chalk on the board: as much real writing as the line being drawn takes, starting on a stroke
	chalk( n = 1, pan = 0 ) { if ( n > 1 && this.has( 'chalk_w' ) ) { const d = n * 0.17 + 0.12; this.play( 'chalk_w', { pan, off: ( f, b ) => { const on = ( CHALK[ f ] || [ 0 ] ).filter( t => t + 0.25 < b.duration ); return Math.max( 0, on[ Math.random() * on.length | 0 ] - 0.012 ); }, dur: d, fo: 0.06 } ); return; } if ( ! this.has( 'chalk' ) ) return super.chalk( n, pan ); for ( let i = 0; i < n; i ++ ) this.play( 'chalk', { pan, at: i * 0.17 + Math.random() * 0.03 } ); }
	screech( pan = 0 ) { if ( ! this.has( 'screech' ) ) return super.screech( pan ); this.play( 'screech', { pan } ); }
	gas( on ) { if ( ! this.ctx ) return; if ( ! this.burner ) return super.gas( on ); this.to( this.jet, on ? 0.022 * on : 0, on ? 0.25 : 0.05 ); }
	pop( pan = 0 ) { if ( ! this.has( 'pop' ) ) return super.pop( pan ); this.play( 'pop', { pan } ); }
	clink( r, k = 1 ) { if ( ! this.has( 'clink' ) ) return super.clink( r, k ); this.play( 'clink', { r, g: k } ); }
	shatter( r, k = 1 ) { if ( ! this.has( 'shatter' ) ) return super.shatter( r, k ); this.play( 'shatter', { r, g: k } ); }
	tap( r, s = 3 ) { if ( ! this.has( 'tap' ) ) return super.tap( r, s ); this.play( 'tap', { r, dur: s, fi: 0.1, fo: 0.4 } ); }
	clunk( r, k = 1 ) { if ( ! this.has( 'clunk' ) ) return super.clunk( r, k ); this.play( 'clunk', { r, g: k } ); }

}
