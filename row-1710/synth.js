// The first sound engine: everything synthesized with Web Audio. It is still here for two reasons. A recording that has not arrived yet is
// played by its synthesized version, so the tape is never silent; and #synth in the address plays the whole tape this way, to compare.

export class Synth {

	start( ctx ) { if ( this.ctx ) { this.ctx.resume(); return; } if ( this.core( ctx ) ) this.beds(); }

	// the output chain, and the two noises every synthesized sound is cut from
	core( ctx ) {

		const AC = window.AudioContext || window.webkitAudioContext; if ( ! AC && ! ctx ) return false;
		const c = this.ctx = ctx || new AC(), comp = c.createDynamicsCompressor(); comp.threshold.value = - 16; comp.ratio.value = 4;
		this.out = c.createGain(); this.out.gain.value = 0.9; this.out.connect( comp ).connect( c.destination ); this.comp = comp;
		this.bed = c.createGain(); this.bed.connect( this.out ); // everything that should fall silent before something happens
		const mk = brown => { const n = c.sampleRate * 4, b = c.createBuffer( 1, n, c.sampleRate ), d = b.getChannelData( 0 ); let l = 0; for ( let i = 0; i < n; i ++ ) { const w = Math.random() * 2 - 1; if ( brown ) { l = ( l + 0.02 * w ) / 1.02; d[ i ] = l * 3.4; } else d[ i ] = w; } for ( let i = 0; i < 3000; i ++ ) { const t = i / 3000; d[ n - 3000 + i ] = d[ n - 3000 + i ] * ( 1 - t ) + d[ i ] * t; } return b; };
		this.white = mk( false ); this.brown = mk( true ); return true;

	}
	// a level the game sets: made once, so the recorded bed and the synthesized one answer to the same knob
	ctl( n, to ) { if ( ! this[ n ] ) { this[ n ] = this.ctx.createGain(); this[ n ].gain.value = 0; this[ n ].connect( to ); } return this[ n ]; }

	beds() {

		const c = this.ctx;
		this.loop( this.brown, 'lowpass', 190, 0.6, 0.24 );              // far-off air
		this.wind = this.loop( this.white, 'bandpass', 420, 0.8, 0.014 ); // wind across the lot
		this.hiss = this.loop( this.white, 'highpass', 5200, 0.3, 0.006 ); // tape hiss
		// ballast buzz: lamps run on 60 Hz mains, so they hum at 120 Hz
		this.ctl( 'hum', this.bed ); const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 620; lp.connect( this.hum );
		for ( const [ f, g ] of [ [ 120, 0.5 ], [ 240, 0.22 ], [ 360, 0.16 ], [ 480, 0.08 ] ] ) { const o = c.createOscillator(), a = c.createGain(); o.type = f === 120 ? 'sawtooth' : 'sine'; o.frequency.value = f; a.gain.value = g; o.connect( a ).connect( lp ); o.start(); }
		// the visitor: two low tones that beat against each other as it gets near
		this.ctl( 'near', this.out );
		for ( const f of [ 46, 47.3, 69.4, 92.9 ] ) { const o = c.createOscillator(), a = c.createGain(); o.frequency.value = f; a.gain.value = f > 60 ? 0.2 : 0.5; o.connect( a ).connect( this.near ); o.start(); }
		// night insects, for the road. They go quiet when something is near
		this.ctl( 'bugs', this.bed );
		for ( const [ f, chirp, trill, pan ] of [ [ 4350, 1.9, 46, - 0.6 ], [ 4720, 2.6, 39, 0.5 ], [ 3900, 1.3, 58, 0.1 ] ] ) {

			const o = c.createOscillator(), a = c.createGain(), b = c.createGain(), l = c.createOscillator(), la = c.createGain(), m = c.createOscillator(), ma = c.createGain(), p = c.createStereoPanner?.() || c.createGain();
			o.frequency.value = f; l.frequency.value = trill; la.gain.value = 0.5; a.gain.value = 0.5; l.connect( la ).connect( a.gain ); m.frequency.value = chirp; ma.gain.value = 0.5; b.gain.value = 0.35; m.connect( ma ).connect( b.gain ); if ( p.pan ) p.pan.value = pan; o.connect( a ).connect( b ).connect( p ).connect( this.bugs ); o.start(); l.start(); m.start();

		}
		// surf, for the pier: two swells that never quite line up. It stops when something is near
		this.ctl( 'sea', this.bed );
		for ( const [ buf, f, q, g, rate, pan ] of [ [ this.brown, 300, 0.5, 0.9, 0.105, - 0.35 ], [ this.white, 780, 0.6, 0.075, 0.083, 0.4 ], [ this.white, 2600, 0.5, 0.022, 0.105, 0 ] ] ) {

			const n = c.createBufferSource(), b = c.createBiquadFilter(), a = c.createGain(), l = c.createOscillator(), la = c.createGain(), p = c.createStereoPanner?.() || c.createGain(); n.buffer = buf; n.loop = true; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; a.gain.value = g * 0.55; l.frequency.value = rate; la.gain.value = g * 0.45; l.connect( la ).connect( a.gain ); if ( p.pan ) p.pan.value = pan; n.connect( b ).connect( a ).connect( p ).connect( this.sea ); n.start( 0, Math.random() * 3 ); l.start();

		}
		// the hallway: a ventilator somewhere, and a drink machine's compressor
		this.ctl( 'room', this.bed ); { const n = c.createBufferSource(), b = c.createBiquadFilter(), a = c.createGain(); n.buffer = this.brown; n.loop = true; b.type = 'bandpass'; b.frequency.value = 210; b.Q.value = 0.7; a.gain.value = 0.34; n.connect( b ).connect( a ).connect( this.room ); n.start(); for ( const [ f, g ] of [ [ 58.6, 0.05 ], [ 117.4, 0.030 ], [ 119.1, 0.022 ], [ 236, 0.008 ] ] ) { const o = c.createOscillator(), v = c.createGain(); o.frequency.value = f; v.gain.value = g; o.connect( v ).connect( this.room ); o.start(); } }
		// a rising strain while you hold the frame on it
		this.ctl( 'strain', this.out ); const sf = this.strainF ||= c.createBiquadFilter(); sf.type = 'lowpass'; sf.frequency.value = 300; sf.Q.value = 3; sf.connect( this.strain );
		for ( const f of [ 110, 116.5, 164.8, 174.6, 233.1 ] ) { const o = c.createOscillator(), a = c.createGain(), l = c.createOscillator(), lg = c.createGain(); o.type = 'sawtooth'; o.frequency.value = f; l.frequency.value = 0.3 + f % 7 / 10; lg.gain.value = 2.2; l.connect( lg ).connect( o.frequency ); a.gain.value = 0.16; o.connect( a ).connect( sf ); o.start(); l.start(); }

	}

	// a place around your head: x right, y up, z behind, in metres
	at( r ) { if ( this.flip ) r = [ - r[ 0 ], r[ 1 ], r[ 2 ] ]; const c = this.ctx, p = c.createPanner(); Object.assign( p, { panningModel: 'HRTF', distanceModel: 'inverse', refDistance: 1.6, rolloffFactor: 1 } ); if ( p.positionX ) { p.positionX.value = r[ 0 ]; p.positionY.value = r[ 1 ]; p.positionZ.value = r[ 2 ]; } else p.setPosition( ...r ); p.connect( this.out ); return p; }
	hush( on, t = 0.06 ) { this.to( this.bed, on ? 0.02 : 1, on ? t : 1.2 ); }
	pull( k ) { if ( ! this.ctx ) return; this.to( this.strain, 0.15 * k * k, 0.12 ); this.strainF.frequency.setTargetAtTime( 260 + 1500 * k * k, this.ctx.currentTime, 0.12 ); }

	loop( buf, type, f, q, g ) { const c = this.ctx, s = c.createBufferSource(), b = c.createBiquadFilter(), a = c.createGain(); s.buffer = buf; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; a.gain.value = g; s.connect( b ).connect( a ).connect( this.bed ); s.start(); return a; }
	to( node, v, t = 0.4 ) { if ( this.ctx && node ) node.gain.setTargetAtTime( v, this.ctx.currentTime, t ); }
	level( v, t = 0.4 ) { this.to( this.out, v, t ); }

	// loudness trims, set by rendering each sound and measuring it
	k( name, f ) { const was = this.trim; this.trim = ( { breath: 3.4, skitter: 6, drop: 6, static: 2.6, relay: 5, knock: 3.0, drag: 0.9, flood: 2.4, lampOff: 1.6, whisper: 1.8, creak: 1.7, scrape: 1.6, cry: 2.6, other: 1.5, sting: 1.35, step: 6, ring: 6.5, snap: 8, printer: 9, slap: 3, drip: 5, thump: 2, tick: 11, splash: 1.5, crash: 1, reel: 18, turnstile: 5, bell: 2.4, horn: 1, gull: 1.4, pour: 1.7, ding: 2.6, latch: 2.4, hinge: 6, rug: 1, chalk: 3.4, screech: 4, pop: 1.8, tube: 6, clink: 1.8, shatter: 8, tap: 1.1, clunk: 2 } )[ name ] || 1; f(); this.trim = was; }

	burst( { buf = this.white, type = 'bandpass', f = 600, f2 = f, q = 1, g = 0.2, a = 0.005, d = 0.2, pan = 0, at = 0, to } ) {

		const c = this.ctx; if ( ! c ) return; const t = c.currentTime + at, s = c.createBufferSource(), b = c.createBiquadFilter(), v = c.createGain(), p = to || c.createStereoPanner?.() || c.createGain();
		s.buffer = buf; b.type = type; b.Q.value = q; b.frequency.setValueAtTime( f, t ); b.frequency.exponentialRampToValueAtTime( f2, t + a + d ); v.gain.setValueAtTime( 0, t ); v.gain.linearRampToValueAtTime( g * ( this.trim || 1 ), t + a ); v.gain.exponentialRampToValueAtTime( 0.0004, t + a + d ); if ( p.pan && ! to ) p.pan.value = pan;
		s.connect( b ).connect( v ).connect( p ); if ( ! to ) p.connect( this.out ); s.start( t, Math.random() * 3 ); s.stop( t + a + d + 0.05 );

	}

	tone( { f = 100, f2 = f, g = 0.2, a = 0.005, d = 0.3, type = 'sine', pan = 0, at = 0, to } ) {

		const c = this.ctx; if ( ! c ) return; const t = c.currentTime + at, o = c.createOscillator(), v = c.createGain(), p = to || c.createStereoPanner?.() || c.createGain();
		o.type = type; o.frequency.setValueAtTime( f, t ); o.frequency.exponentialRampToValueAtTime( f2, t + a + d ); v.gain.setValueAtTime( 0, t ); v.gain.linearRampToValueAtTime( g * ( this.trim || 1 ), t + a ); v.gain.exponentialRampToValueAtTime( 0.0004, t + a + d ); if ( p.pan && ! to ) p.pan.value = pan;
		o.connect( v ).connect( p ); if ( ! to ) p.connect( this.out ); o.start( t ); o.stop( t + a + d + 0.05 );

	}

	step( far = false ) { if ( this.tile ) { const g = far ? 0.10 : 0.24; this.tone( { f: 210 + Math.random() * 40, f2: 120, g: g * 0.5, a: 0.001, d: 0.05 } ); this.burst( { f: 1500 + Math.random() * 500, q: 1.2, g: g * 0.55, a: 0.001, d: 0.035 } ); this.burst( { f: 640, q: 1, g: g * 0.5, a: 0.002, d: 0.09 } ); return; } if ( this.rug ) { const g = far ? 0.06 : 0.12; this.burst( { buf: this.brown, type: 'lowpass', f: 210 + Math.random() * 60, g: g * 2.0, a: 0.006, d: 0.11 } ); this.burst( { f: 1100, q: 0.6, g: g * 0.10, a: 0.02, d: 0.10 } ); return; } if ( this.wood ) { const g = far ? 0.05 : 0.12; this.tone( { f: 150 + Math.random() * 30, f2: 82, g: g * 0.8, a: 0.003, d: 0.10 } ); this.burst( { f: 420 + Math.random() * 160, q: 1.6, g: g * 0.8, a: 0.002, d: 0.08 } ); return; } const g = far ? 0.045 : 0.11; this.burst( { f: 380 + Math.random() * 200, g, d: 0.13 } ); this.burst( { type: 'highpass', f: 2600, g: g * 0.22, a: 0.02, d: 0.16 } ); }
	lampOff( near = 1, sharp = false ) { const g = 0.05 + 0.13 * near; this.burst( { type: 'highpass', f: 2000, g: g * 0.5, a: 0.001, d: 0.03 } ); this.tone( { f: 120, f2: 38, g: g * 0.8, d: sharp ? 0.7 : 1.7, type: 'triangle' } ); if ( sharp ) this.tone( { f: 62, f2: 40, g: 0.30, d: 0.5 } ); }
	lampOn() { this.burst( { type: 'highpass', f: 2400, g: 0.03, a: 0.001, d: 0.04 } ); this.tone( { f: 90, f2: 120, g: 0.035, a: 0.2, d: 0.6, type: 'triangle' } ); }
	flood() { this.burst( { buf: this.brown, type: 'lowpass', f: 900, g: 0.6, a: 0.002, d: 0.25 } ); this.tone( { f: 70, f2: 45, g: 0.3, d: 0.5 } ); this.tone( { f: 120, g: 0.05, a: 0.4, d: 3.5, type: 'sawtooth' } ); }
	knock( force = 1, pan = 0 ) { this.tone( { f: 128, f2: 74, g: 0.42 * force, d: 0.16, pan } ); this.burst( { f: 900, q: 2.2, g: 0.16 * force, a: 0.001, d: 0.07, pan } ); this.burst( { f: 2900, q: 7, g: 0.07 * force, a: 0.004, d: 0.32, pan, at: 0.012 } ); }
	drag( pan = 0 ) { this.tone( { f: 84, f2: 58, g: 0.34, a: 0.12, d: 1.3, pan } ); this.burst( { buf: this.brown, type: 'lowpass', f: 420, g: 0.5, a: 0.2, d: 1.2, pan } ); }
	click() { this.burst( { type: 'highpass', f: 1800, g: 0.07, a: 0.001, d: 0.03 } ); }
	good() { [ 440, 660 ].forEach( ( f, i ) => this.tone( { f, g: 0.05, a: 0.02, d: 0.6, at: i * 0.1 } ) ); }
	rewind( s = 1.6 ) { this.burst( { f: 900, f2: 3400, q: 3, g: 0.14, a: 0.15, d: s } ); this.tone( { f: 210, f2: 640, g: 0.05, a: 0.15, d: s, type: 'sawtooth' } ); this.click(); }
	dawn() { [ 146.8, 220, 293.7, 370, 440 ].forEach( ( f, i ) => this.tone( { f, g: 0.045, a: 2.2 + i * 0.5, d: 9, at: i * 0.7 } ) ); }

	// ---------- the frightening ones ----------

	// your own breath on the camcorder's microphone; f is fear, 0 to 1
	breath( f, len ) { const g = 0.012 + 0.055 * f; this.burst( { f: 1150, f2: 1700, q: 1.3, g, a: len * 0.30, d: len * 0.10 } ); this.burst( { f: 950, f2: 420, q: 1.1, g: g * 1.25, a: len * 0.10, d: len * 0.38, at: len * 0.47 } ); }
	heart( f ) { this.tone( { f: 62, f2: 44, g: 0.34 * f, a: 0.012, d: 0.13 } ); this.tone( { f: 54, f2: 40, g: 0.24 * f, a: 0.012, d: 0.15, at: 0.19 } ); }
	// something else breathing, low and wet, at a place around your head
	other( r, g = 0.5 ) { if ( ! this.ctx ) return; const to = this.at( r ); this.burst( { buf: this.brown, type: 'bandpass', f: 260, f2: 520, q: 2.4, g: g * 2.2, a: 0.7, d: 0.25, to } ); this.burst( { f: 480, f2: 190, q: 2.2, g: g * 0.5, a: 0.12, d: 1.3, at: 1.15, to } ); this.tone( { f: 47, f2: 36, g: g * 0.5, a: 0.2, d: 1.1, type: 'triangle', at: 1.1, to } ); }
	// a joint turning: stick and slip through a resonance that sags
	creak( r, g = 0.4, pitch = 1 ) {

		const c = this.ctx; if ( ! c ) return; const to = this.at( r ), t = c.currentTime + 0.01, d = 0.5 + Math.random() * 0.5, o = c.createOscillator(), v = c.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime( 38 * pitch, t ); o.frequency.linearRampToValueAtTime( 17 * pitch, t + d * 0.6 ); o.frequency.linearRampToValueAtTime( 29 * pitch, t + d );
		v.gain.setValueAtTime( 0, t ); g *= this.trim || 1; v.gain.linearRampToValueAtTime( g, t + 0.06 ); v.gain.setValueAtTime( g * 0.8, t + d * 0.75 ); v.gain.linearRampToValueAtTime( 0, t + d );
		for ( const [ f, q ] of [ [ 780, 9 ], [ 1630, 7 ], [ 310, 5 ] ] ) { const b = c.createBiquadFilter(); b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime( f * pitch, t ); b.frequency.exponentialRampToValueAtTime( f * pitch * 0.68, t + d ); o.connect( b ).connect( v ); } v.connect( to ); o.start( t ); o.stop( t + d + 0.05 );

	}
	// speech with the words taken out: noise shaped by the resonances of a throat
	whisper( r, n = 6, g = 0.5 ) { if ( ! this.ctx ) return; const to = this.at( r ), F = [ [ 730, 1090 ], [ 530, 1840 ], [ 390, 1990 ], [ 570, 840 ], [ 440, 1020 ], [ 300, 870 ] ]; let at = 0; for ( let i = 0; i < n; i ++ ) { const [ a, b ] = F[ Math.random() * F.length | 0 ], d = 0.09 + Math.random() * 0.13; if ( Math.random() < 0.5 ) this.burst( { type: 'highpass', f: 5200, g: g * 0.10, a: 0.03, d: 0.06, at, to } ); this.burst( { f: a, q: 7, g: g * 0.9, a: d * 0.4, d, at: at + 0.04, to } ); this.burst( { f: b, q: 9, g: g * 0.7, a: d * 0.4, d, at: at + 0.04, to } ); at += d + 0.07 + ( Math.random() < 0.2 ? 0.2 : 0 ); } }
	// the hit when it is suddenly there: a deep drop, a crushed chord, a rush of air
	sting( k = 1 ) {

		if ( ! this.ctx ) return; this.tone( { f: 92, f2: 26, g: 0.62 * k, a: 0.004, d: 1.9 } ); this.tone( { f: 46, f2: 31, g: 0.4 * k, a: 0.004, d: 2.4, type: 'triangle' } );
		for ( const f of [ 233, 247, 311, 330, 466, 494, 699 ] ) this.tone( { f, f2: f * 0.93, g: 0.050 * k, a: 0.006, d: 1.5, type: 'sawtooth', pan: f % 5 / 2.5 - 0.8 } );
		this.burst( { f: 3200, f2: 500, q: 0.7, g: 0.26 * k, a: 0.003, d: 0.7 } ); this.burst( { buf: this.brown, type: 'lowpass', f: 220, g: 0.9 * k, a: 0.004, d: 1.1 } );

	}
	static( s = 0.25, g = 0.10 ) { this.burst( { type: 'highpass', f: 900, g, a: 0.004, d: s } ); this.burst( { f: 2400, q: 2, g: g * 0.7, a: 0.004, d: s * 0.7 } ); this.click(); }
	drop( r ) { if ( ! this.ctx ) return; const to = this.at( r ); this.burst( { buf: this.brown, type: 'lowpass', f: 300, g: 1.3, a: 0.004, d: 0.3, to } ); this.burst( { f: 1500, q: 3, g: 0.2, a: 0.002, d: 0.12, to } ); }
	skitter( pan0, pan1, s = 1.1 ) { const n = Math.round( s * 17 ); for ( let i = 0; i < n; i ++ ) { const k = i / n; this.burst( { f: 1300 + Math.random() * 1500, q: 4, g: 0.05 + 0.05 * Math.sin( k * Math.PI ), a: 0.001, d: 0.028, pan: pan0 + ( pan1 - pan0 ) * k, at: k * s + Math.random() * 0.02 } ); } }
	whoosh( s = 1.5 ) { this.burst( { f: 170, f2: 900, q: 0.8, g: 0.22, a: s * 0.62, d: s * 0.45 } ); this.tone( { f: 38, f2: 62, g: 0.24, a: s * 0.6, d: s * 0.5 } ); }
	scrape( r, s = 1.8 ) { if ( ! this.ctx ) return; const to = this.at( r ); for ( let i = 0; i < s * 9; i ++ ) this.burst( { f: 900 + Math.random() * 900, f2: 700, q: 5, g: 0.34 + Math.random() * 0.3, a: 0.012, d: 0.10, at: i / 9 + Math.random() * 0.04, to } ); this.burst( { buf: this.brown, type: 'bandpass', f: 240, q: 1.4, g: 1.2, a: 0.1, d: s, to } ); }
	cry( pan = 0 ) { for ( const [ f, k ] of [ [ 640, 1 ], [ 655, 0.8 ], [ 1290, 0.35 ] ] ) this.tone( { f, f2: f * 0.56, g: 0.020 * k, a: 0.35, d: 2.6, type: 'sawtooth', pan } ); this.burst( { f: 1500, f2: 600, q: 6, g: 0.03, a: 0.4, d: 2.2, pan } ); }
	squeak( pan = 0 ) { for ( let i = 0; i < 3; i ++ ) this.tone( { f: 1180 + i * 140, f2: 1520 - i * 90, g: 0.022, a: 0.05, d: 0.13, type: 'triangle', pan, at: i * 0.19 } ); } // a fingertip on wet glass
	// an old pay phone: two gongs, struck about 20 times a second
	ring( r, g = 0.6, d = 1.4, at = 0 ) {

		const c = this.ctx; if ( ! c ) return; const to = this.at( r ), t = c.currentTime + 0.01 + at, v = c.createGain(), am = c.createGain(), l = c.createOscillator(), la = c.createGain(); g *= this.trim || 1;
		am.gain.value = 0.62; l.type = 'square'; l.frequency.value = 20; la.gain.value = 0.38; l.connect( la ).connect( am.gain ); v.gain.setValueAtTime( 0, t ); v.gain.linearRampToValueAtTime( g, t + 0.012 ); v.gain.setValueAtTime( g, t + d ); v.gain.exponentialRampToValueAtTime( 0.0004, t + d + 0.7 );
		for ( const [ f, k ] of [ [ 1046, 0.30 ], [ 1322, 0.26 ], [ 2690, 0.10 ], [ 3405, 0.07 ], [ 523, 0.06 ] ] ) { const o = c.createOscillator(), a = c.createGain(); o.frequency.value = f; a.gain.value = k; o.connect( a ).connect( am ); o.start( t ); o.stop( t + d + 0.8 ); } am.connect( v ).connect( to ); l.start( t ); l.stop( t + d + 0.8 );

	}
	// ---------- the pier ----------

	slap( r, k = 1 ) { if ( ! this.ctx ) return; const to = this.at( r ); this.burst( { f: 720 + Math.random() * 260, f2: 330, q: 0.9, g: 0.55 * k, a: 0.002, d: 0.075, to } ); this.burst( { type: 'highpass', f: 3000, g: 0.15 * k, a: 0.004, d: 0.06, at: 0.01, to } ); this.tone( { f: 120, f2: 70, g: 0.32 * k, a: 0.002, d: 0.09, to } ); }
	drip() { this.tone( { f: 900, f2: 1700, g: 0.10, a: 0.002, d: 0.05 } ); this.burst( { f: 2600, q: 3, g: 0.12, a: 0.001, d: 0.03 } ); }
	thump( r ) { if ( ! this.ctx ) return; const to = this.at( r ); this.tone( { f: 74, f2: 34, g: 0.9, a: 0.004, d: 0.34, to } ); this.burst( { buf: this.brown, type: 'lowpass', f: 260, g: 1.4, a: 0.004, d: 0.22, to } ); }
	tick( r ) { if ( ! this.ctx ) return; const to = this.at( r ); this.tone( { f: 1240, f2: 1180, g: 0.10, a: 0.001, d: 0.16, to } ); this.tone( { f: 2230, g: 0.05, a: 0.001, d: 0.10, to } ); this.burst( { f: 900, q: 3, g: 0.22, a: 0.001, d: 0.03, to } ); }
	splash( r, k = 1 ) { if ( ! this.ctx ) return; const to = this.at( r ); this.burst( { buf: this.brown, type: 'lowpass', f: 700, f2: 220, g: 2.0 * k, a: 0.012, d: 0.4, to } ); this.burst( { f: 1500, f2: 3400, q: 0.6, g: 0.5 * k, a: 0.05, d: 0.9, at: 0.05, to } ); }
	crash() { this.tone( { f: 58, f2: 30, g: 0.55, a: 0.03, d: 1.3 } ); this.burst( { buf: this.brown, type: 'lowpass', f: 420, f2: 160, g: 1.5, a: 0.10, d: 1.7 } ); this.burst( { f: 900, f2: 2900, q: 0.5, g: 0.34, a: 0.40, d: 2.4, at: 0.12 } ); this.burst( { type: 'highpass', f: 3800, g: 0.07, a: 0.8, d: 2.6, at: 0.3 } ); }
	reel( r, s = 0.8 ) { if ( ! this.ctx ) return; const to = this.at( r ), n = Math.round( s * 62 ); for ( let i = 0; i < n; i ++ ) this.burst( { f: 3100 + 700 * Math.sin( i / n * 3.14 ), q: 7, g: 0.42, a: 0.001, d: 0.010, at: i / n * s, to } ); }
	turnstile( r ) { if ( ! this.ctx ) return; const to = this.at( r ); for ( let i = 0; i < 9; i ++ ) this.burst( { f: 1500, q: 4, g: 0.5, a: 0.001, d: 0.03, at: i * ( 0.10 + i * 0.008 ), to } ); this.tone( { f: 210, f2: 90, g: 0.9, a: 0.002, d: 0.22, at: 1.35, to } ); this.burst( { f: 620, q: 2, g: 1.0, a: 0.001, d: 0.10, at: 1.35, to } ); }
	bell( r, k = 1 ) { if ( ! this.ctx ) return; const to = this.at( r ); for ( const [ m, g, d ] of [ [ 1, 1, 3.6 ], [ 2.02, 0.55, 2.4 ], [ 2.74, 0.42, 1.8 ], [ 4.1, 0.2, 1.0 ], [ 0.5, 0.35, 3.8 ] ] ) this.tone( { f: 412 * m, g: 0.5 * g * k, a: 0.003, d, to } ); this.burst( { f: 1800, q: 1.5, g: 0.25 * k, a: 0.001, d: 0.04, to } ); }
	horn() { for ( const [ f, g ] of [ [ 87, 0.10 ], [ 88.2, 0.08 ], [ 131, 0.045 ], [ 174, 0.03 ] ] ) this.tone( { f, f2: f * 0.985, g, a: 0.5, d: 3.4, type: 'sawtooth', pan: 0.2 } ); }
	gull( pan = 0 ) { for ( let i = 0; i < 4; i ++ ) for ( const [ m, g ] of [ [ 1, 0.030 ], [ 2, 0.014 ], [ 3, 0.006 ] ] ) this.tone( { f: ( 980 - i * 40 ) * m, f2: ( 640 - i * 30 ) * m, g, a: 0.05, d: 0.26, type: 'sawtooth', pan, at: i * 0.36 } ); }
	pour() { for ( let i = 0; i < 9; i ++ ) this.burst( { f: 420 + Math.random() * 500, f2: 900, q: 2, g: 0.16, a: 0.05, d: 0.22, at: i * 0.12 } ); this.burst( { f: 1700, f2: 900, q: 0.5, g: 0.12, a: 0.5, d: 3.0, at: 0.4 } ); }
	// ---------- the motel ----------

	ding( k = 1, pan = 0 ) { for ( const [ m, g, d ] of [ [ 1, 1, 1.9 ], [ 2.0, 0.35, 1.0 ], [ 3.01, 0.16, 0.6 ] ] ) this.tone( { f: 1046 * m, g: 0.10 * g * k, a: 0.002, d, pan } ); }
	latch( r, k = 1 ) { if ( ! this.ctx ) return; const to = this.at( r ); this.burst( { f: 2300, q: 3, g: 0.7 * k, a: 0.001, d: 0.022, to } ); this.burst( { f: 880, q: 2.4, g: 0.9 * k, a: 0.001, d: 0.045, at: 0.035, to } ); this.tone( { f: 190, f2: 120, g: 0.30 * k, a: 0.001, d: 0.06, at: 0.035, to } ); }
	slam( r, k = 1 ) { if ( ! this.ctx ) return; const to = this.at( r ); this.burst( { buf: this.brown, type: 'lowpass', f: 520, f2: 130, g: 3.4 * k, a: 0.002, d: 0.34, to } ); this.tone( { f: 92, f2: 48, g: 0.9 * k, a: 0.002, d: 0.32, to } ); this.burst( { f: 1700, q: 1.4, g: 0.5 * k, a: 0.001, d: 0.05, to } ); }
	hinge( r, s = 1.4 ) { if ( ! this.ctx ) return; const c = this.ctx, to = this.at( r ), t = c.currentTime + 0.01, o = c.createOscillator(), b = c.createBiquadFilter(), v = c.createGain(), g = 0.5 * ( this.trim || 1 ); o.type = 'sawtooth'; o.frequency.setValueAtTime( 96, t ); o.frequency.linearRampToValueAtTime( 158, t + s * 0.45 ); o.frequency.linearRampToValueAtTime( 118, t + s ); b.type = 'bandpass'; b.Q.value = 11; b.frequency.setValueAtTime( 900, t ); b.frequency.linearRampToValueAtTime( 1500, t + s * 0.5 ); b.frequency.linearRampToValueAtTime( 1050, t + s ); v.gain.setValueAtTime( 0, t ); v.gain.linearRampToValueAtTime( g, t + 0.12 ); v.gain.linearRampToValueAtTime( g * 0.55, t + s * 0.7 ); v.gain.linearRampToValueAtTime( 0, t + s ); o.connect( b ).connect( v ).connect( to ); o.start( t ); o.stop( t + s + 0.05 ); }
	wheel( r, s = 1 ) { if ( ! this.ctx ) return; const to = this.at( r ); this.burst( { buf: this.brown, type: 'bandpass', f: 170, q: 0.8, g: 1.5, a: s * 0.3, d: s * 0.7, to } ); for ( let i = 0; i < s * 2.2; i ++ ) this.tone( { f: 1750, f2: 2150, g: 0.09, a: 0.05, d: 0.13, type: 'triangle', at: i / 2.2, to } ); }
	slide( s = 1.5 ) { this.burst( { buf: this.brown, type: 'bandpass', f: 300, f2: 420, q: 0.8, g: 0.34, a: 0.10, d: s } ); this.burst( { f: 1300, f2: 900, q: 1, g: 0.03, a: 0.1, d: s } ); this.tone( { f: 82, f2: 60, g: 0.26, a: 0.002, d: 0.16, at: s * 0.95 } ); }
	motor( s = 4 ) { for ( const [ f, g ] of [ [ 41, 0.20 ], [ 82, 0.09 ], [ 123.6, 0.05 ] ] ) this.tone( { f: f * 0.8, f2: f, g, a: s * 0.3, d: s * 0.7, type: 'triangle' } ); this.burst( { buf: this.brown, type: 'lowpass', f: 240, g: 0.5, a: s * 0.2, d: s * 0.8 } ); }
	tvOn( r, s = 5 ) { if ( ! this.ctx ) return; const to = this.at( r ); this.burst( { type: 'highpass', f: 1400, g: 0.34, a: 0.03, d: s, to } ); this.burst( { f: 2800, q: 0.7, g: 0.24, a: 0.03, d: s, to } ); this.tone( { f: 60, g: 0.25, a: 0.05, d: s, type: 'sawtooth', to } ); }
	palm() { this.tone( { f: 74, f2: 40, g: 0.8, a: 0.002, d: 0.45 } ); this.burst( { buf: this.brown, type: 'lowpass', f: 700, g: 1.0, a: 0.002, d: 0.18 } ); this.burst( { f: 2900, q: 7, g: 0.13, a: 0.004, d: 0.4, at: 0.01 } ); }
	snap( r ) { if ( ! this.ctx ) return; const to = this.at( r ); for ( const [ at, f, g ] of [ [ 0, 1500, 1 ], [ 0.045, 760, 0.8 ], [ 0.12, 2100, 0.4 ] ] ) this.burst( { f, q: 1.6, g: g * 0.7, a: 0.001, d: 0.06, at, to } ); this.tone( { f: 160, f2: 70, g: 0.35, a: 0.002, d: 0.09, to } ); }
	printer() { for ( let i = 0; i < 22; i ++ ) this.burst( { f: i % 4 === 3 ? 700 : 1900, q: 5, g: 0.06, a: 0.002, d: 0.03, at: i * 0.075 } ); }
	// the lab
	chalk( n = 1, pan = 0 ) { for ( let i = 0; i < n; i ++ ) { const at = i * 0.17 + Math.random() * 0.03; this.burst( { f: 1900, q: 1.4, g: 0.16, a: 0.001, d: 0.02, pan, at } ); this.burst( { f: 3300 + Math.random() * 900, f2: 2600, q: 2.2, g: 0.055, a: 0.02, d: 0.10, pan, at: at + 0.02 } ); this.tone( { f: 240, f2: 190, g: 0.05, a: 0.001, d: 0.05, pan, at } ); } }
	screech( pan = 0 ) { for ( const [ f, g ] of [ [ 2350, 0.030 ], [ 2382, 0.022 ], [ 4710, 0.010 ] ] ) this.tone( { f, f2: f * 1.22, g, a: 0.05, d: 0.42, type: 'sawtooth', pan } ); }
	gas( on ) { if ( ! this.ctx ) return; this.jet ||= this.loop( this.white, 'highpass', 2600, 0.5, 0 ); this.jet.disconnect(); this.jet.connect( this.out ); this.to( this.jet, on ? 0.022 * on : 0, on ? 0.25 : 0.05 ); }
	pop( pan = 0 ) { this.burst( { buf: this.brown, type: 'lowpass', f: 500, f2: 200, g: 0.9, a: 0.008, d: 0.22, pan } ); this.burst( { f: 1100, f2: 500, q: 0.7, g: 0.10, a: 0.01, d: 0.18, pan } ); }
	tube( near = 1 ) { for ( const [ at, k ] of [ [ 0, 0.5 ], [ 0.10, 0.7 ], [ 0.31, 1 ] ] ) { this.tone( { f: 3400, g: 0.022 * near * k, a: 0.001, d: 0.09, type: 'triangle', at } ); this.burst( { f: 2100, q: 5, g: 0.07 * near * k, a: 0.001, d: 0.03, at } ); } }
	clink( r, k = 1 ) { if ( ! this.ctx ) return; const to = this.at( r ); for ( let i = 0; i < 3; i ++ ) for ( const [ m, g ] of [ [ 1, 1 ], [ 2.32, 0.5 ], [ 3.9, 0.22 ] ] ) this.tone( { f: ( 2150 + i * 190 ) * m, g: 0.10 * g * k * ( 1 - i * 0.28 ), a: 0.001, d: 0.24 / m, at: i * 0.13 + Math.random() * 0.03, to } ); }
	shatter( r, k = 1 ) { if ( ! this.ctx ) return; const to = this.at( r ); this.burst( { type: 'highpass', f: 2800, g: 0.8 * k, a: 0.001, d: 0.12, to } ); for ( let i = 0; i < 16; i ++ ) this.tone( { f: 2400 + Math.random() * 4200, g: 0.10 * k * Math.random(), a: 0.001, d: 0.05 + Math.random() * 0.22, at: Math.random() * 0.45, to } ); }
	tap( r, s = 3 ) { if ( ! this.ctx ) return; const to = this.at( r ); this.burst( { f: 1500, q: 0.6, g: 0.34, a: 0.12, d: s, to } ); this.burst( { buf: this.brown, type: 'bandpass', f: 520, q: 0.8, g: 0.9, a: 0.1, d: s, to } ); }
	clunk( r, k = 1 ) { if ( ! this.ctx ) return; const to = this.at( r ); this.tone( { f: 118, f2: 62, g: 0.7 * k, a: 0.002, d: 0.16, to } ); this.burst( { f: 520, q: 1.6, g: 0.55 * k, a: 0.001, d: 0.06, to } ); }
	relay( pan = 0 ) { this.burst( { f: 1700, q: 3, g: 0.12, a: 0.001, d: 0.04, pan } ); this.tone( { f: 180, f2: 90, g: 0.10, d: 0.08, pan } ); }

}

// every named sound goes through its trim
for ( const n of [ 'breath', 'skitter', 'drop', 'static', 'relay', 'knock', 'drag', 'flood', 'lampOff', 'whisper', 'creak', 'scrape', 'cry', 'other', 'sting', 'step', 'ring', 'snap', 'printer', 'slap', 'drip', 'thump', 'tick', 'splash', 'crash', 'reel', 'turnstile', 'bell', 'horn', 'gull', 'pour', 'ding', 'latch', 'slam', 'hinge', 'wheel', 'slide', 'motor', 'tvOn', 'palm', 'chalk', 'screech', 'pop', 'tube', 'clink', 'shatter', 'tap', 'clunk' ] ) { const f = Synth.prototype[ n ]; Synth.prototype[ n ] = function ( ...a ) { this.k( n, () => f.apply( this, a ) ); }; }
