// Row 1710: the engine all the tapes run on, and Tape 1's script. The other scripts are in tape2.js to tape5.js.
// A guided walk (you choose when to walk and where to look; the path is fixed). Guided on purpose: walking is moving along the
// wavenumber axis, so the order of the walk is the order of the spectrum.

import * as THREE from 'three';
import { createWorld, TIERS } from './scene.js';
import { Sound } from './audio.js';
import { TAPE1, structureSVG } from './chem.js';
import { TAPE2 } from './chem2.js';
import { TAPE3 } from './chem3.js';
import { TAPE4 } from './chem4.js';
import { TAPE5 } from './chem5.js';
import { CREDIT, myCode, normalizeUser, progress } from './credit.js';
import { tape2 } from './tape2.js';
import { tape3 } from './tape3.js';
import { tape4 } from './tape4.js';
import { tape5 } from './tape5.js';

const $ = id => document.getElementById( id ), clamp = THREE.MathUtils.clamp, lerp = THREE.MathUtils.lerp, ease = k => k * k * ( 3 - 2 * k );
const dev = location.hash.startsWith( '#dev' ), saved = progress( dev ), N = 17; // rows of lamps, the same on every tape

// the tape in the machine. #tape2 to #tape5 in the address opens that one
const TAPES = { 1: TAPE1, 2: TAPE2, 3: TAPE3, 4: TAPE4, 5: TAPE5 }, STORY = { 2: tape2, 3: tape3, 4: tape4, 5: tape5 }, IDS = [ 1, 2, 3, 4, 5 ];
let T, W, tape, U, vis, ghost, cam, two = null;
function load( id ) {

	W?.dispose(); T = TAPES[ id ] || TAPE1; W = createWorld( $( 'view' ), T ); ( { tape, U, vis, ghost, camera: cam } = W );
	if ( T.id === 2 ) { U.uLobby.value = 0; U.uLampI.value = 235; } // the trailer is dark until you get there
	if ( T.id === 3 ) { U.uLobby.value = 0; U.uLampI.value = 105; } // these lamps hang lower
	if ( T.id === 4 ) { U.uLobby.value = 0; U.uLampI.value = 17; } // a light bulb, two feet over your head
	if ( T.id === 5 ) { U.uLobby.value = 0; U.uLampI.value = 14; } // two fluorescent tubes

}
try { load( + ( location.hash.match( /[2345]$/ )?.[ 0 ] || 1 ) ); } catch ( e ) { $( 'play' ).textContent = 'This browser cannot play the tape'; $( 'info' ).textContent = 'Row 1710 needs WebGL 2. Try a current version of Chrome, Edge, Firefox or Safari.'; throw e; }
const snd = new Sound();
// the tape can be played when the graphics have been measured and its recordings are in. A slow connection isn't made to wait: what is missing plays synthesized until it arrives
const gate = { gfx: false, snd: 0, busy: false }, arm = () => { const b = $( 'play' ), ok = gate.gfx && ! gate.busy; b.disabled = ! ok; if ( ok ) b.textContent = 'Play the tape'; else if ( gate.gfx ) b.textContent = 'Loading the sound…'; };
const hear = id => { const k = ++ gate.snd; gate.busy = true; arm(); Promise.race( [ snd.load( id ), new Promise( ok => setTimeout( ok, 9000 ) ) ] ).then( () => { if ( k === gate.snd ) { gate.busy = false; arm(); } } ); };
hear( T.id );

// ---------------------------------------------------------------- state

const opt = { lights: false, calm: matchMedia( '(prefers-reduced-motion: reduce)' ).matches, mute: false };
const P = { z: 5, yaw: 0, pitch: 0.02, limit: 5, back: 5, v: 0, phase: 0, lastTouch: - 9 };
const G = { t: 0, playing: false, paused: false, asking: false, ff: false, misses: 0, ended: false, free: false, guide: null, dark: 0, osd: '', rew: 0, clock: 0,
	fear: 0, torch: 5, torchNow: 5, glitch: 0, cut: null, hold: false, quiet: true, follow: false, behind: false, minute: 0, batt: false, blur: 0, pass: null };
const rowGoal = new Float32Array( N ).fill( 1 ), rowRate = new Float32Array( N ).fill( 1.2 ), rowNow = new Float32Array( N ).fill( 1 );
const seen = { ir: 4000, ms: 0, nmr: 0, part: 0, c: 0, dept: 0, gone: - 1, mode: 'ir' };
const lampOf = T => T ** 1.8; // the lamps exaggerate the contrast a little, so that a dark band looks dark
const amb = { a: new THREE.Color(), b: new THREE.Color() }, NIGHT = [ [ 0.0080, 0.0068, 0.0082 ], [ 0.0036, 0.0032, 0.0060 ] ];
const DAWNISH = [ new THREE.Color( 0.030, 0.034, 0.046 ), new THREE.Color( 0.016, 0.021, 0.036 ) ]; // the first gray before a sunrise
const soft = () => opt.lights; // lights-on mode: the story and the chemistry, without the jumps

// ---------------------------------------------------------------- game clock: waits and tweens

let jobs = [];
const wait = s => new Promise( r => jobs.push( { left: s, done: r } ) );
const tween = ( s, fn ) => new Promise( r => jobs.push( { left: s, all: s, fn, done: r } ) );
const until = test => new Promise( r => jobs.push( { test, done: r } ) );
function runJobs( dt ) {

	const now = jobs; jobs = [];
	for ( const j of now ) {

		if ( j.test ) { if ( j.test( dt ) ) j.done(); else jobs.push( j ); continue; }
		j.left -= dt; j.fn?.( ease( clamp( 1 - j.left / j.all, 0, 1 ) ) );
		if ( j.left <= 0 ) j.done(); else jobs.push( j );

	}

}

// the camcorder's zoom: it moves in while you hold the frame on something
let zoom = 1; const wide = () => stage.clientWidth > 700 && stage.clientWidth > stage.clientHeight;
function setZoom() { const c = W.camera; c.fov = THREE.MathUtils.radToDeg( 2 * Math.atan( Math.tan( THREE.MathUtils.degToRad( W.baseFov ) / 2 ) / zoom ) ); c.updateProjectionMatrix(); }
// while a question is open, keep the evidence in view beside the card
function hold( x, y, z, aside, k ) { if ( G.flip ) aside = - aside; const d = Math.abs( P.z - z ); G.guide = new THREE.Vector3( x + ( wide() ? aside : 0 ), wide() ? y : y - d * Math.tan( 0.26 / k ), z ); G.zoom = k; } // on a phone the card covers the lower half, so the subject goes high

let capT = 0;
function say( text, s = 4.2 ) { $( 'caption' ).textContent = text; $( 'caption' ).classList.add( 'on' ); capT = s; }
const goal = t => { $( 'goal' ).textContent = t; };

// ---------------------------------------------------------------- the lamps

function dim( r, v, seconds, sharp = false ) {

	rowGoal[ r ] = v; rowRate[ r ] = 3 / seconds;
	const near = clamp( 1 - Math.abs( W.rowZ( r ) - P.z ) / 70, 0.15, 1 );
	if ( v < 0.6 ) snd.lampOff( near, sharp ); else snd.lampOn();

}

// ---------------------------------------------------------------- the visitor

const rand = ( a, b ) => a + Math.random() * ( b - a ), pick = a => a[ Math.random() * a.length | 0 ];
const calmRate = [ 0.22, - 0.14, 0.3 ], back = { n: 0, on: false, t: 0 };
// it keeps its heaviest end, the one that catches the light, turned toward the camcorder
const bearing = p => Math.atan2( - ( cam.position.z - p.z ), cam.position.x - p.x );
let edgeJob = 0;
function place( x, z, s = 1.05, { y = 0, face = true, rate = calmRate, edge = 0, water = 0, only = 0 } = {} ) { s *= T.fit || 1; if ( vis.skin ) W.seenIn( vis, only ); back.on = false; vis.water.value = water; edgeJob ++; vis.edge = edge; const g = vis.group; g.visible = true; g.position.set( x, y, z ); g.scale.setScalar( s ); g.rotation.set( 0, face ? bearing( g.position ) + edge * Math.PI / 2 : rand( 0, 6 ), 0 ); vis.face = face; vis.rate = rate; }
// a flat molecule can turn its edge to you: 0 is broadside, 1 is a line
function turnTo( e, s ) { const me = ++ edgeJob, from = vis.edge; return tween( s, k => { if ( me === edgeJob ) vis.edge = lerp( from, e, k ); } ); }
const glide = ( x, z, s ) => { const a = vis.group.position.clone(); return tween( s, k => { vis.group.position.x = lerp( a.x, x, k ); vis.group.position.z = lerp( a.z, z, k ); } ); };
const gone = () => { vis.group.visible = false; back.on = false; };
const around = p => { const v = new THREE.Vector3( p.x, ( p.y || 0 ) + 1.5, p.z ).sub( cam.position ), c = Math.cos( P.yaw ), s = Math.sin( P.yaw ); return [ v.x * c - v.z * s, v.y, v.x * s + v.z * c ]; }; // where a sound sits around your head
function glitch( s = 0.3 ) { G.glitch = Math.max( G.glitch, s ); snd.static( s ); }
async function vanish() { glitch( 0.3 ); await wait( 0.12 ); gone(); } // one bad second of tape, and it is not there

// ---------------------------------------------------------------- walking, looking, reading, asking

const pathX = z => ( T.sway ?? 0.6 ) * Math.sin( z * 0.05 ) * clamp( ( z + 190 ) / 30, 0, 1 );
function walkTo( z, hint ) { P.back = Math.min( 5, P.z + 3 ); P.limit = z; goal( hint ); return until( () => P.z <= z + 0.02 ); }

function read( target, seconds, hint, on, k = 1.35 ) {

	let p = 0, t = 0; const v = new THREE.Vector3(), f = new THREE.Vector3();
	goal( hint ); $( 'aim' ).classList.add( 'on' ); G.guide = null; G.zoom = k; G.quiet = true; setWalk( false );
	return until( dt => {

		t += dt; v.copy( target ).sub( W.camera.position ).normalize(); f.set( 0, 0, - 1 ).applyQuaternion( W.camera.quaternion );
		const on_ = v.dot( f ) > Math.cos( 0.14 );
		if ( t > 1.6 && ! on_ ) G.guide = target; // the tape turns to it if you do not
		p = clamp( p + ( on_ ? dt / seconds : - dt * 0.25 ), 0, 1 );
		$( 'aim' ).querySelector( '.bar' ).setAttribute( 'stroke-dasharray', `${ p } 1` ); on?.( p ); G.zoom = k + p * 0.4; snd.pull( p );
		if ( p < 1 ) return false;
		snd.pull( 0 ); G.quiet = false;
		$( 'aim' ).classList.remove( 'on' ); G.guide = null; G.zoom = 1; snd.click(); return true;

	} );

}

const clues = [];
function ask( key, closer ) { // closer( n ): where it is when the picture comes back after the nth wrong answer

	const naming = key === 'name', panel = [ 'nmr', 'c13', 'd2o', 'dept' ].includes( key ), { NAMES, QUESTIONS } = T, Q = naming ? { reading: T.form || 'Unknown report: name of compound', q: 'Four names on the form. Only one fits everything you recorded.', options: NAMES.map( n => ( { ...n, t: n.name } ) ) } : QUESTIONS[ key ];
	setWalk( false ); setFF( false ); G.asking = true; goal( '' ); refreshKeys();
	$( 'askHead' ).textContent = Q.reading; $( 'askText' ).textContent = Q.q; $( 'say' ).hidden = true; $( 'go' ).hidden = true;
	$( 'clues' ).hidden = ! naming; $( 'clues' ).replaceChildren( ...clues.map( c => { const li = document.createElement( 'li' ); li.textContent = c; return li; } ) );
	const box = $( 'opts' ); box.className = naming ? 'pics' : key === 'nmr' && T.id === 1 ? 'two' : ''; $( 'hint' ).hidden = ! Q.hint; $( 'hint' ).open = false; $( 'hintText' ).textContent = Q.hint || ''; box.replaceChildren();
	$( 'ask' ).hidden = false; $( 'ask' ).scrollTop = 0;
	if ( ! naming && key !== 'hand' && key !== 'dbe' && ( ! wide() || panel ) ) { $( 'ask' ).insertBefore( $( 'side' ), $( 'hint' ) ); drawTrace(); }
	let wrong = 0;
	return new Promise( done => {

		Q.options.forEach( ( o, i ) => {

			const b = document.createElement( 'button' ); b.id = `opt${ i + 1 }`;
			if ( naming ) b.innerHTML = structureSVG( o );
			const s = document.createElement( 'span' ); s.textContent = o.t; b.append( s ); box.append( b );
			b.addEventListener( 'click', async () => {

				if ( b.disabled ) return;
				const all = [ ...box.children ];
				if ( o.ok ) {

					all.forEach( x => { x.disabled = true; } ); b.classList.add( 'yes' ); snd.good();
					if ( ! naming ) { clues.push( Q.clue ); $( 'say' ).textContent = o.ok; $( 'say' ).className = 'yes'; $( 'say' ).hidden = false; $( 'go' ).hidden = false; $( 'ask' ).scrollTop = 9999; $( 'go' ).focus( { preventScroll: true } ); $( 'go' ).onclick = close; }
					else { say( '' ); setTimeout( close, dev ? 0 : 900 ); }
					return;

				}

				G.misses ++; const was = all.map( x => x.disabled ); all.forEach( x => { x.disabled = true; } );
				snd.rewind( 1.3 ); G.osd = '◀◀ REW'; drawOSD();
				wrong ++; let moved = false;
				await tween( 1.5, k => { G.rew = opt.calm ? 0 : Math.sin( k * Math.PI ); if ( k > 0.55 && ! moved ) { moved = true; closer?.( wrong ); } } ); G.rew = 0; G.osd = 'PLAY ▶'; drawOSD();
				if ( closer && T.id < 3 ) { snd.creak( vis.group.visible ? around( vis.group.position ) : [ 0, 0, 2 ], 0.5, 0.9 ); if ( ! soft() ) snd.sting( 0.14 + 0.10 * wrong ); }
				all.forEach( ( x, k ) => { x.disabled = was[ k ]; } ); b.disabled = true; b.classList.add( 'no' );
				$( 'say' ).textContent = o.no; $( 'say' ).className = ''; $( 'say' ).hidden = false; $( 'ask' ).scrollTop = 9999;

			} );

		} );
		function close() { $( 'deck' ).insertBefore( $( 'side' ), $( 'keys' ) ); G.guide = null; G.zoom = 1; $( 'ask' ).hidden = true; G.asking = false; refreshKeys(); $( 'view' ).focus( { preventScroll: true } ); done(); }

	} );

}

// ---------------------------------------------------------------- the last tape: no choices. You put the structure together

// one piece, with its open bonds drawn as stubs. l and r: is there one on that side
function pieceSVG( id, l, r ) {

	const half = { R: 14, C: 17, K: 9, O: 10, M: 17 }[ id ], ln = ( a, b, c, d ) => `<path d="M${ a } ${ b }L${ c } ${ d }"/>`; let g = ( l ? ln( 0, 32, 32 - half, 32 ) : '' ) + ( r ? ln( 32 + half, 32, 64, 32 ) : '' ), t = '';
	if ( id === 'R' ) { const v = [ 0, 1, 2, 3, 4, 5 ].map( i => [ 32 + 14 * Math.cos( i * Math.PI / 3 ), 32 + 14 * Math.sin( i * Math.PI / 3 ) ] ), c = ( [ x, y ], k ) => [ 32 + ( x - 32 ) * k, 32 + ( y - 32 ) * k ].map( q => q.toFixed( 1 ) ); v.forEach( ( p, i ) => { const q = v[ ( i + 1 ) % 6 ]; g += ln( ...c( p, 1 ), ...c( q, 1 ) ); if ( i % 2 ) g += ln( ...c( p, 0.70 ), ...c( q, 0.70 ) ); } ); }
	else t = `<text x="32" y="38" text-anchor="middle">${ { C: 'CH₂', K: 'C', O: 'O', M: 'CH₃' }[ id ] }</text>`;
	if ( id === 'K' ) { g += ln( 29.6, 15.5, 29.6, 22.5 ) + ln( 34.4, 15.5, 34.4, 22.5 ); t += '<text x="32" y="13" text-anchor="middle">O</text>'; }
	return `<svg class="piece" viewBox="0 0 64 50" aria-hidden="true"><g>${ g }</g>${ t }</svg>`;

}
function build( which, { change, closer } = {} ) {

	const B = T.BUILDS[ which ], { PIECES, ORDERS } = T, slots = Array( 5 ).fill( null ), box = $( 'opts' ), el = ( tag, c ) => { const e = document.createElement( tag ); if ( c ) e.className = c; return e; }, name = id => PIECES.find( p => p.id === id ).name; let wrong = 0, busy = false, told = '';
	setWalk( false ); setFF( false ); G.asking = true; goal( '' ); refreshKeys(); $( 'askHead' ).textContent = B.reading; $( 'askText' ).textContent = B.q; $( 'say' ).hidden = $( 'go' ).hidden = $( 'hint' ).hidden = true; $( 'hint' ).open = false;
	$( 'clues' ).hidden = false; $( 'clues' ).replaceChildren( ...B.clues.map( c => { const li = el( 'li' ); li.textContent = c; return li; } ) );
	const row = el( 'div', 'slots' ), view = el( 'div' ), bits = el( 'div', 'bits' ), act = el( 'div', 'act' ), clear = el( 'button' ), check = el( 'button' ); view.id = 'drawn'; view.setAttribute( 'role', 'status' ); clear.id = 'clear'; clear.textContent = 'Clear'; check.id = 'check'; check.textContent = 'Check it'; act.append( clear, check ); box.className = 'build'; box.replaceChildren( row, bits, view, act );
	const S = slots.map( ( _, i ) => { const b = el( 'button' ); b.id = `slot${ i + 1 }`; b.onclick = () => { if ( slots[ i ] ) { slots[ i ] = null; snd.click(); draw(); } }; row.append( b ); return b; } );
	const Z = PIECES.map( ( p, i ) => { const b = el( 'button' ); b.id = `opt${ i + 1 }`; b.innerHTML = pieceSVG( p.id, p.id !== 'R', p.id !== 'M' ); b.setAttribute( 'aria-label', `Add ${ p.name }` ); b.onclick = () => { const k = slots.indexOf( null ); if ( k < 0 || slots.includes( p.id ) ) return; slots[ k ] = p.id; snd.click(); draw(); }; bits.append( b ); return b; } );
	// the order read from the ring's end, or null if the ring or the CH3 isn't at an end
	const order = () => { const s = slots[ 4 ] === 'R' ? [ ...slots ].reverse() : slots; return s[ 0 ] === 'R' && s[ 4 ] === 'M' && ! s.includes( null ) ? s.slice( 1, 4 ).join( '' ) : null; };
	function draw() {

		slots.forEach( ( id, i ) => { const end = id === 'R' || id === 'M', l = i > 0 && ! ( end && ( id === 'R' ? i < 4 : false ) ), r = i < 4 && ! ( end && i > 0 ); S[ i ].innerHTML = id ? pieceSVG( id, l, r ) : ''; S[ i ].disabled = busy || ! id; S[ i ].setAttribute( 'aria-label', `Place ${ i + 1 }: ${ id ? `${ name( id ) }. Tap to take it out` : 'empty' }` ); } );
		PIECES.forEach( ( p, i ) => { Z[ i ].disabled = busy || slots.includes( p.id ); } ); const o = order(), full = ! slots.includes( null ); clear.disabled = busy || slots.every( s => ! s ); check.disabled = busy || ! o;
		if ( o && o !== told ) $( 'say' ).hidden = true; // what was wrong with the last one doesn't describe this one
		if ( o ) view.innerHTML = structureSVG( ORDERS[ o ] ); else view.textContent = full ? 'The ring and the CH₃ can make only one bond each, so they have to be at the ends.' : slots.some( s => s ) ? 'Keep going. All five pieces get used.' : 'Start from either end.'; change?.( [ ...slots ] );

	}
	draw(); $( 'ask' ).hidden = false; $( 'ask' ).scrollTop = 0;
	return new Promise( done => {

		clear.onclick = () => { slots.fill( null ); snd.click(); draw(); };
		check.onclick = async () => {

			const o = order(); if ( ! o || busy ) return; busy = true; draw();
			if ( o === B.want ) { snd.good(); row.classList.add( 'yes' ); act.hidden = bits.hidden = true; $( 'say' ).textContent = B.ok; $( 'say' ).className = 'yes'; $( 'say' ).hidden = false; $( 'go' ).hidden = false; $( 'ask' ).scrollTop = 9999; $( 'go' ).focus( { preventScroll: true } ); $( 'go' ).onclick = () => { $( 'clues' ).hidden = true; box.className = ''; G.guide = null; G.zoom = 1; $( 'ask' ).hidden = true; G.asking = false; refreshKeys(); $( 'view' ).focus( { preventScroll: true } ); done(); }; return; }
			G.misses ++; wrong ++; $( 'say' ).hidden = true; snd.rewind( 1.3 ); G.osd = '◀◀ REW'; drawOSD(); let moved = false;
			await tween( 1.5, k => { G.rew = opt.calm ? 0 : Math.sin( k * Math.PI ); if ( k > 0.55 && ! moved ) { moved = true; closer?.( wrong, o ); } } ); G.rew = 0; G.osd = 'PLAY ▶'; drawOSD();
			busy = false; told = o; draw(); $( 'say' ).textContent = ORDERS[ o ][ which ]; $( 'say' ).className = ''; $( 'say' ).hidden = false; $( 'ask' ).scrollTop = 9999;

		};

	} );

}

// ---------------------------------------------------------------- the script

const aim = ( x, y, z ) => new THREE.Vector3( x, y, z ), F = - 196;

async function knocks( first ) {

	const { PROTONS } = T, { paneX } = W;
	W.clearMarks(); seen.nmr = 0; seen.part = 0; G.quiet = true;
	place( - 15, F - 1.3, 0.62, { rate: [ 1.1, - 0.8, 1.4 ] } );
	for ( const [ i, p ] of PROTONS.entries() ) {

		const x = paneX( p.ppm ), top = p.H / p.lines.reduce( ( a, b ) => a + b, 0 ), pan = clamp( x / 12, - 1, 1 );
		G.guide = aim( x * 0.8, 1.7, F );
		await glide( x, F - 0.9, i ? 2.6 : 2 ); snd.creak( around( vis.group.position ), 0.4 ); await wait( 0.6 );
		if ( p.broad ) { snd.drag( pan ); W.drawMark( p.ppm, 0.20, 0.46, 1 ); seen.part = 1; drawTrace(); say( '[one long, dull knock]', 2.6 ); await wait( 1.7 ); }
		else {

			say( p.id === 'quartet' ? '[four knocks: soft, loud, loud, soft]' : '[two knocks, equal and much harder]', 3.4 );
			for ( const [ k, h ] of p.lines.entries() ) { const I = top * h; snd.knock( clamp( 0.25 + I * 0.75, 0.3, 1.5 ), pan ); W.drawMark( p.ppm + ( ( p.lines.length - 1 ) / 2 - k ) * 0.24, h / Math.max( ...p.lines ) * ( p.H > 1 ? 1 : 0.55 ), 0.062 ); seen.part = k + 1; drawTrace(); if ( ! soft() ) U.uLobby.value = Math.max( 0.42, U.uLobby.value - 0.10 * I ); await wait( 0.55 ); }

		}
		await wait( 0.3 ); W.writeOnGlass( p.ppm, `${ p.H } H`, p.broad ? 0.20 : p.H > 1 ? 1 : 0.55 ); snd.squeak( pan ); seen.nmr = i + 1; seen.part = 0; drawTrace(); await wait( 0.9 );

	}
	G.guide = null;
	if ( first && ! soft() ) {

		// the lobby goes out. When it comes back, it is at the glass in front of you.
		snd.relay(); snd.hush( true ); await tween( 0.2, k => { U.uLobby.value = lerp( 0.5, 0, k ); } ); gone(); say( '[the lobby goes dark]', 2 ); G.torch = 1; G.guide = aim( paneX( 5.6 ), 1.8, F );
		await wait( 2.7 ); place( paneX( 5.6 ), F - 0.75, 0.92, { rate: [ 2.2, - 1.6, 3 ] } );
		snd.sting( 0.95 ); snd.knock( 1.6 ); G.shake = 1; await tween( 0.10, k => { U.uLobby.value = 0.95 * k; } ); await wait( 0.95 );
		snd.relay(); await tween( 0.12, k => { U.uLobby.value = 0.95 * ( 1 - k ); } ); gone(); await wait( 1.5 ); snd.hush( false ); G.torch = 5; G.guide = null;

	} else glide( 15, F - 2.4, 3 ).then( gone );
	await tween( 1.4, k => { U.uLobby.value = lerp( U.uLobby.value, 0.85, k ); } );

}

// every light goes; your camcorder's lamp catches; it is there
async function blackout() {

	if ( soft() ) { say( '[every lamp in the lot flickers]', 3 ); return; }
	G.hold = true; G.quiet = true; G.behind = false; G.dark = 0; gone(); setFF( false );
	const keep = rowGoal.slice(); for ( let r = 0; r < N; r ++ ) { rowGoal[ r ] = 0; rowRate[ r ] = 9; }
	snd.lampOff( 1, true ); snd.hush( true ); say( '[every light in the lot goes out]', 2.6 ); G.torch = 0; G.batt = true; G.guide = aim( pathX( P.z - 6 ), 1.9, P.z - 6 );
	await wait( 3.1 ); snd.creak( [ 0.4, 0.5, - 3 ], 0.6, 0.8 ); await wait( 1.4 ); // long enough to think that was all
	snd.click(); G.torch = 5; await wait( 0.45 ); G.torch = 0; await wait( 0.7 );
	place( pathX( P.z ) + 0.35, P.z - 5.0, 1.08, { rate: [ 2.4, - 1.7, 3.2 ] } ); vis.group.rotation.x = 0.10; snd.click(); G.torch = 26; await wait( 0.10 ); snd.sting( 1 ); G.shake = 1; say( '[a deep, sudden boom]', 2 );
	await wait( 0.7 ); snd.creak( [ 0, 0.3, - 2 ], 0.9, 0.7 ); const z = vis.group.position.z; await tween( 0.5, k => { vis.group.position.z = z + 0.7 * k; vis.group.rotation.x = 0.10 + 0.10 * k; } ); await wait( 0.4 ); G.torch = 0; snd.click(); await wait( 0.2 ); gone(); vis.group.rotation.x = 0; await wait( 1.5 ); snd.other( [ 0, 0, 1.4 ], 0.9 ); say( '[breathing, right behind you]', 3 ); await wait( 2.2 );
	for ( let r = N - 1; r >= 0; r -- ) { rowRate[ r ] = 2.2; rowGoal[ r ] = keep[ r ]; if ( keep[ r ] > 0.3 && r > 6 ) { if ( r % 3 === 0 ) snd.lampOn(); await wait( 0.09 ); } }
	snd.hush( false ); G.torch = 5; G.batt = false; G.guide = null; G.hold = false; G.quiet = false; G.dark = 1; G.behind = true; back.n = Math.max( back.n, 1 );

}

// a second of somebody else's footage, recorded a few minutes from now
async function cutaway( pos, look, s, withIt, stage_ ) {

	if ( soft() ) return; const q = G.quiet, b = G.behind; G.quiet = true; G.behind = false; G.hold = true; gone();
	glitch( 0.4 ); snd.hush( true, 0.02 ); await wait( 0.16 ); W.double.visible = true; W.double.position.set( pathX( P.z ), 0, P.z ); if ( withIt && ! stage_ ) { place( pathX( P.z ) - 0.9, P.z + 5.2, 1.1 ); vis.group.rotation.y = Math.PI / 2 - 0.15; vis.face = false; }
	G.cut = { pos, look }; if ( stage_ ) { cam.position.copy( pos ); stage_(); } W.torchAt.set( pathX( P.z ) + 0.13, 1.7, P.z - 0.4 ); W.torchAt.on = true; G.minute = 19; G.osd = 'REC ●'; osdKey = ''; drawOSD();
	await wait( s - 0.12 ); glitch( 0.4 ); await wait( 0.14 );
	G.cut = null; W.torchAt.on = false; W.double.visible = false; gone(); G.minute = 0; G.osd = 'PLAY ▶'; osdKey = ''; drawOSD(); snd.hush( false ); G.hold = false; G.quiet = q; G.behind = b;

}

async function headlights() {

	const car = W.cars[ 4 ]; if ( soft() ) return; G.quiet = true; G.hold = true; G.guide = aim( car.nose + 3, 1.3, car.z ); G.guideRate = 2.6;
	snd.relay( - 0.7 ); say( '[a parked car’s headlights come on]', 3 ); U.uFloodP.value.set( car.nose + 0.5, 0.72, car.z ); car.head.value = 24;
	tween( 0.18, k => { U.uFlood.value = 420 * k; } ); await wait( 1.5 );
	ghost.group.visible = true; ghost.group.scale.setScalar( 0.8 ); ghost.rate = [ 9, - 7, 11 ]; ghost.group.rotation.set( 0, 1, 0.3 ); snd.skitter( 0.8, - 0.5, 0.8 ); await tween( 0.75, k => { ghost.group.position.set( lerp( 9, - 8.4, k ), 0, car.z + lerp( 1.5, - 0.6, k ) ); } ); ghost.group.visible = false;
	await wait( 1.1 ); snd.relay( - 0.7 ); await tween( 0.15, k => { U.uFlood.value = 420 * ( 1 - k ); } ); car.head.value = 0.25; say( 'There’s nobody in it.', 3 ); await wait( 0.8 ); G.guide = null; G.guideRate = 0; G.hold = false; G.quiet = false;

}

// blue screen, then picture
async function intro() {

	G.osd = 'PLAY ▶'; tape.uBlue.value = 1; drawOSD(); await wait( 1.7 );
	tape.uBlue.value = 0; tape.uFade.value = 0.2; await tween( 0.7, k => { tape.uFade.value = lerp( 0.2, 1, k ); } );
	await wait( 0.6 );

}

// what you can hear again while you are looking at it
let again = null;
function replay( label, fn ) { again = fn; $( 'replay' ).hidden = ! label; $( 'replay' ).disabled = ! label; if ( label ) $( 'replay' ).textContent = label; }

async function script() {

	const { ROW_T } = T, { paneX } = W;
	await intro(); say( 'Friday, 4:12 in the morning. I came in early to finish my unknown.', 4.6 );
	await walkTo( - 5, 'Walk toward the building' );
	say( 'Somebody painted numbers across the lot. Those aren’t parking rows.', 4.6 ); G.quiet = false;
	await walkTo( - 25, 'Keep walking' );

	// ---- infrared: the wide band. It is out past the last dark row, and it is not moving.
	G.quiet = true;
	for ( const r of [ 2, 3, 4, 5, 6 ] ) { dim( r, lampOf( ROW_T[ r ] ), 3.4 ); if ( r === 2 ) say( '[a lamp winds down, then the next]', 3 ); if ( r === 5 ) place( 0.9, - 67, 1.05, { face: false } ); await wait( 1.15 ); }
	dim( 1, lampOf( ROW_T[ 1 ] ), 3 ); await wait( 1.6 );
	say( 'They’re not burning out. Something is standing in the light and taking some of it.', 5 );
	let turned = false;
	await read( aim( 0.7, 3.2, - 67 ), 3.8, 'Hold the frame on the dark rows', p => { seen.ir = lerp( 4000, 2250, p ); if ( p > 0.6 && ! turned ) { turned = true; vis.face = true; snd.creak( [ 0, 1, - 5 ], 0.6 ); } } );
	hold( 0.7, 3.0, - 67, 9, 1.2 ); await ask( 'oh', n => place( [ 0.3, - 0.2, - 0.4 ][ n - 1 ], P.z - [ 27, 15, 7.4 ][ n - 1 ] ) );
	await vanish(); say( 'O–H, and an acid at that. So it’s real. It has a structure.', 4 );
	G.dark = 1; G.follow = true; G.quiet = false; G.torch = 9;
	await walkTo( - 34, 'Walk through the dark rows' ); say( '[footsteps that are not yours]', 3 ); G.behind = true;
	await walkTo( - 42, 'Walk through the dark rows' ); await cutaway( aim( pathX( P.z ) + 1.9, 2.9, P.z + 5.6 ), aim( pathX( P.z ) - 0.2, 1.25, P.z - 2 ), 1.8 ); await wait( 0.5 ); say( 'I didn’t film that.', 3 );
	await walkTo( - 53, 'Walk through the dark rows' ); await blackout();
	await walkTo( - 66, 'Get to the lit rows' ); G.dark = 0; G.torch = 5; say( 'That’s a lab stool. From inside.', 3.6 );
	await walkTo( - 88, 'Keep walking' ); G.behind = false; W.stool.position.set( - 1.1, 0, - 142 );

	// ---- infrared: the sharp band
	G.quiet = true; gone(); await wait( 0.8 );
	dim( 11, lampOf( ROW_T[ 11 ] ), 0.9, true ); say( '[one row goes out with a heavy clunk]', 2.6 ); await wait( 1.3 ); glitch( 0.25 ); await wait( 0.1 ); place( 0.2, - 110.6, 1.05, { face: false, rate: [ 0.4, 0.3, - 0.5 ] } ); await wait( 1.4 );
	say( 'One row. Just the one.', 3 );
	let jumped = false;
	await read( aim( 0.2, 3.0, - 110.6 ), 3.2, 'Hold the frame on the one dark row', p => { seen.ir = lerp( 2250, 1610, p ); if ( p > 0.62 && ! jumped ) { jumped = true; glitch( 0.3 ); place( 0.1, soft() ? - 110.6 : - 102.5, 1.05 ); snd.creak( [ 0, 1, - 4 ], 0.7 ); } } );
	hold( 0.1, 2.8, - 104, 6, 1.15 ); await ask( 'co', n => place( [ - 0.1, - 0.3, - 0.4 ][ n - 1 ], P.z - [ 10.5, 7.6, 5.4 ][ n - 1 ] ) );
	await vanish(); say( 'It was standing exactly where it absorbs.', 3.6 ); G.quiet = false; G.behind = true;
	for ( const r of [ 13, 14, 15, 16 ] ) { rowGoal[ r ] = lampOf( ROW_T[ r ] ); rowRate[ r ] = 0.5; }
	until( () => { seen.ir = Math.min( seen.ir, clamp( interpRow( P.z ), 700, 1610 ) ); return P.z < - 156; } );
	await walkTo( - 92.5, 'Keep walking' ); await headlights();
	await walkTo( - 124, 'Keep walking' ); say( 'Past 1500, every row is different. That part is its fingerprint.', 4.6 );
	await walkTo( - 137, 'Keep walking' ); say( 'That stool was behind me.', 3 );
	await walkTo( - 146, 'Get to the building' ); snd.scrape( [ - 0.8, - 1, 3 ], 1.7 ); say( '[the stool drags across the asphalt behind you]', 3 );
	await walkTo( - 151, 'Get to the building' ); await cutaway( aim( 3.4, 4.4, P.z - 9.5 ), aim( pathX( P.z ) - 0.4, 2.3, P.z + 2 ), 2, true ); await wait( 0.4 );
	await walkTo( - 165, 'Get to the building' );

	// ---- mass spectrum: two shadows
	G.behind = false; G.follow = false; G.quiet = true; gone();
	seen.mode = 'ms'; seen.ms = 0; W.stool.position.set( 0.75, 0, - 191 ); W.form.visible = true;
	for ( let r = 0; r < N; r ++ ) { if ( rowGoal[ r ] > 0.01 ) { dim( r, 0, 1.2 ); await wait( 0.15 ); } }
	snd.hush( true, 0.4 ); await wait( 2 ); snd.other( [ 0.3, 0.6, 2.6 ], 0.8 ); say( '[breathing, close behind you]', 2.6 ); await wait( 2.4 ); say( '[a floodlight slams on behind you]', 2.6 ); snd.flood(); if ( ! soft() ) { snd.sting( 0.45 ); G.shake = 0.6; } snd.hush( false ); U.uFloodP.value.set( 0, 6, - 122 ); place( 0, - 149, 1.05, { rate: [ 0.3, 0.22, 0.5 ] } );
	W.wall.uShadow.value = 1; W.wall.uGrow.value = 1; await tween( 0.4, k => { U.uFlood.value = 24000 * k; } );
	await wait( 1.6 ); say( 'It’s behind me. There’s one of it. There are two shadows.', 4.4 );
	await read( aim( 0, 8.6, - 196 ), 3.2, 'Hold the frame on the wall', p => { seen.ms = p; } );
	hold( 0, 7.4, - 196, 8, 1.1 ); await ask( 'br', n => { W.wall.uGrow.value = 1 + 0.10 * n; place( 0, P.z + [ 11, 7, 4.6 ][ n - 1 ], 1.05 ); snd.other( [ 0.2, 0.4, 1.8 ], 0.5 + 0.2 * n ); } );
	snd.lampOff( 1, true ); tween( 0.5, k => { U.uFlood.value = 24000 * ( 1 - k ); } ).then( () => { W.wall.uShadow.value = 0; gone(); } );
	say( 'Two isotopes. Some of it weighs 152 u, some of it 154 u.', 4.4 );

	// ---- NMR: knocks on the glass
	seen.mode = 'nmr'; { const a = U.uSigma.value, b = U.uMist.value; tween( 6, k => { U.uSigma.value = lerp( a, Math.min( a, 0.015 ), k ); U.uMist.value = b * lerp( 1, 0.5, k ); } ); } // the fog thins by the glass, so the marks can be read
	await walkTo( - 182, 'Walk up to the glass' );
	document.fonts?.load( '80px "Permanent Marker"' ).catch( () => {} ); say( 'It’s inside now.', 2.6 ); goal( 'Listen' ); await wait( 1 ); await knocks( true );
	replay( 'Hear the knocks again', () => knocks( false ) );
	await read( aim( paneX( 4.41 ), 1.2, F ), 1.8, 'Hold the frame on the four marks', null, 2.4 );
	await read( aim( paneX( 1.86 ), 1.6, F ), 1.8, 'Now the two tall marks', null, 2 );
	await until( () => ! G.knocking ); replay( null ); G.quiet = true;
	hold( paneX( 3.1 ), 1.7, F, 4.4, wide() ? 1.2 : 1.7 ); await ask( 'nmr', n => { place( paneX( 3.1 ), F - 0.8, 0.62 + 0.14 * n ); snd.knock( 1.2 + n * 0.2, 0.2 ); U.uLobby.value *= 0.8; } );
	await vanish(); say( 'It isn’t trying to get out. It’s telling me who is next to whom.', 4.4 );

	// ---- the name. It stands at the glass and waits.
	await walkTo( - 188, 'Go to the stool' ); say( 'The stool again. And my report form. My name is already on it.', 4.2 );
	G.guide = aim( 0.75, 0.95, - 191 ); await wait( 3 ); place( - 1.5, F - 1.7, 0.80 ); snd.creak( [ - 1, 1, - 5 ], 0.6 ); await wait( 0.8 );
	hold( - 0.7, 1.5, F, 3.2, 1 ); await ask( 'name', n => { place( [ - 1.0, - 0.7, - 0.5 ][ n - 1 ], F - [ 1.1, 0.8, 0.6 ][ n - 1 ], 0.80 + 0.12 * n ); snd.knock( 1.3, - 0.1 ); } );
	await ending();

}

function interpRow( z ) { const f = clamp( ( - 12 - z ) / 9 + 0.4, 0, N - 1 ), i = Math.floor( f ); return lerp( T.ROWS[ i ], T.ROWS[ Math.min( i + 1, N - 1 ) ], f - i ); }

// the last question is answered: dark, then dawn light
async function outro() {

	setWalk( false ); goal( '' ); G.ended = true; refreshKeys(); snd.to( snd.hum, 0, 0.3 );
	$( 'caption' ).classList.remove( 'on' ); capT = 0;
	const L0 = U.uLobby.value; snd.hush( true, 0.5 ); await tween( 1.6, k => { tape.uFade.value = 1 - k; U.uLobby.value = lerp( L0, 0.5, k ); } );
	await wait( 1.2 ); snd.hush( false ); G.fear = 0;
	amb.a.setRGB( 0.060, 0.080, 0.122 ); amb.b.setRGB( 0.050, 0.074, 0.128 ); G.torch = 0; G.guide = null; G.zoom = 1;
	U.uFlood.value = 0; U.uMist.value = opt.lights ? 0.2 : 0.34; U.uSigma.value = 0.019;

}
// the lamps come back, nearest first
async function wake() { for ( let r = N - 1; r >= 0; r -- ) { rowGoal[ r ] = 1; rowRate[ r ] = 1.6; if ( r % 3 === 0 ) snd.lampOn(); await wait( 0.26 ); } }
function finish() {

	G.guide = null; G.guideRate = 0;
	$( 'miss' ).textContent = G.misses === 0 ? 'No rewinds' : G.misses === 1 ? '1 rewind' : `${ G.misses } rewinds`;
	saved.finish( T.id ); credit( 'creditEnd' ); $( 'next' ).textContent = `Play Tape ${ after() }`;
	$( 'end' ).hidden = false; $( saved.all() && wide() ? 'user' : 'next' ).focus( { preventScroll: true } ); $( 'end' ).scrollTop = 0;

}

async function ending() {

	await outro(); // dawn. It is behind you, and it is only a molecule.
	P.z = - 187; W.stool.position.set( 2.4, 0, - 180 ); W.form.visible = true;
	place( - 0.6, - 171.5, 1.05, { face: false, rate: [ 0.35, 0.25, 0.5 ] } ); vis.reveal.value = 0; P.yaw = 0.0; P.pitch = 0;
	await tween( 1.8, k => { tape.uFade.value = k; } );
	G.guide = new THREE.Vector3( - 0.6, 3.0, - 171.5 ); G.guideRate = 1.1; await wait( 3.8 );
	snd.dawn(); say( 'It’s only a molecule.', 3.2 );
	tween( 5, k => { vis.reveal.value = k; } ); await wake();
	say( 'It was waiting for somebody to name it.', 5 );
	await wait( 5.2 ); finish();

}

// ---------------------------------------------------------------- things in the distance, in a different order every play

const dirs = { bag: [], next: 5, now: null };
const ahead = ( a, b ) => P.z - rand( a, b );
const seenBy = ( p, cone ) => { const v = new THREE.Vector3( p.x, p.y + 1.6, p.z ).sub( cam.position ).normalize(), f = aim( 0, 0, - 1 ).applyQuaternion( cam.quaternion ); return v.dot( f ) > Math.cos( cone ); };
const show = ( x, y, z, s, rate, tilt = 0 ) => { const g = ghost.group; g.visible = true; g.position.set( x, y, z ); g.scale.setScalar( s * ( T.fit || 1 ) ); if ( ghost.skin ) W.seenIn( ghost, 0 ); g.rotation.set( 0, bearing( g.position ), tilt ); ghost.rate = rate; return g; };
const EVENTS = {
	// something low crosses the lane, much too fast
	dart() { const d = pick( [ - 1, 1 ] ), z = ahead( 14, 28 ), s = rand( 0.75, 1.15 ), g = show( - 15 * d, 0, z, rand( 0.52, 0.74 ), [ 13, - 10, 16 ], 0.5 * d ); snd.skitter( - 0.8 * d, 0.8 * d, s ); let t = 0; return dt => { t += dt / s; g.position.x = lerp( - 15 * d, 15 * d, t ); g.position.y = Math.abs( Math.sin( t * 21 ) ) * 0.35; g.rotation.y += dt * 5; return t >= 1; }; },
	// it stands past the side lamps until you look straight at it
	stand() { const d = pick( [ - 1, 1 ] ), g = show( rand( 9.5, 14 ) * d, 0, ahead( 17, 27 ), 0.95, calmRate ); let t = 0, l = 0; return dt => { t += dt; if ( seenBy( g.position, 0.17 ) ) l += dt; if ( l > 0.45 || t > 9 || g.position.z > P.z - 7 ) { if ( l > 0.45 ) glitch( 0.22 ); return true; } return false; }; },
	// it is hanging under a lamp. Then it lets go.
	perch() { const r = rowNow.findIndex( ( v, i ) => W.rowZ( i ) < P.z - 15 && v > 0.4 ); if ( r < 0 ) return null; const e = T.id === 2 ? 5.2 : 6.6, g = show( pick( [ - e, e ] ), 8.2, W.rowZ( r ), 0.60, [ 0.9, - 0.7, 1.3 ] ); g.rotation.x = Math.PI; let t = 0, l = 0, v = 0; return dt => { t += dt; if ( seenBy( g.position, 0.34 ) ) l += dt; if ( l > 1.5 || t > 6 || v ) { if ( ! v ) snd.creak( around( g.position ), 0.8 ); v += dt * 16; g.position.y -= v * dt; ghost.rate = [ 9, - 8, 12 ]; if ( g.position.y < 2.4 ) { snd.drop( around( g.position ) ); return true; } } return false; }; },
	// something big goes over. You only see the lamps dip, one row after another, toward you.
	over() { let z = P.z - 78; snd.whoosh( 1.25 ); return dt => { z += dt * 72; G.pass = z; if ( z > P.z + 45 ) { G.pass = null; return true; } return false; }; },
	// the light inside a parked car comes on by itself
	dome() { const c = W.cars.filter( c => c.z < P.z - 6 && c.z > P.z - 36 )[ 0 ]; if ( ! c ) return null; snd.relay( Math.sign( c.x ) * 0.6 ); let t = 0; return dt => { t += dt; const k = t < 2.6 ? Math.min( 1, t * 6 ) : Math.max( 0, 1 - ( t - 2.6 ) * 5 ); c.dome.value.setRGB( 0.62 * k, 0.47 * k, 0.27 * k ); c.tail.value = 0.10 + ( t > 1.1 && t < 2.6 ? 5 : 0 ); if ( t > 3 ) { snd.relay( Math.sign( c.x ) * 0.6 ); return true; } return false; }; },
	// only sounds
	whisper() { snd.whisper( [ pick( [ - 0.8, 0.8 ] ), 0, rand( - 0.2, 0.7 ) ], 7, 0.5 ); return () => true; },
	cry() { snd.cry( rand( - 0.9, 0.9 ) ); return () => true; },
	scrape() { snd.scrape( [ rand( - 9, 9 ), - 1, rand( - 9, 4 ) ], 1.2 ); return () => true; }
};
const LOOKS = [ 'dart', 'stand', 'perch', 'over', 'dome', 'dart', 'stand' ], HEARS = [ 'whisper', 'cry', 'scrape' ];
function shuffle( a ) { a = [ ...a ]; for ( let i = a.length - 1; i > 0; i -- ) { const j = Math.random() * ( i + 1 ) | 0; [ a[ i ], a[ j ] ] = [ a[ j ], a[ i ] ]; } return a; }
function director( dt ) {

	if ( dirs.now ) { if ( G.quiet || G.cut || dirs.now( dt ) ) { dirs.now = null; ghost.group.visible = false; G.pass = null; dirs.next = rand( 4.5, 10 ); } return; }
	if ( G.quiet || G.asking || G.ended || soft() || P.z < T.ends ) return;
	if ( ( dirs.next -= dt ) > 0 ) return;
	if ( dirs.bag.length === 0 ) { const h = shuffle( two?.hears || HEARS ); dirs.bag = shuffle( two?.looks || LOOKS ).flatMap( ( e, i ) => i % 3 === 2 ? [ e, h[ ( i / 3 | 0 ) % 3 ] ] : [ e ] ); }
	const name = dirs.bag.shift(); dirs.now = ( two?.events[ name ] || EVENTS[ name ] )(); dirs.last = name; if ( ! dirs.now ) dirs.next = 0.4;

}

// turn round while it is following, and it is there: nearer each time
function lookBack( dt ) {

	if ( ! G.behind || soft() || G.asking || G.cut || G.hold ) { if ( back.on && ! G.behind ) gone(); return; }
	const c = Math.cos( P.yaw );
	if ( ! back.on && c < - 0.35 && ! vis.group.visible ) { const d = [ 11.5, 8, 6 ][ Math.min( back.n, 2 ) ]; place( pathX( P.z ) + 0.2, P.z + d, T.MOL.flat ? 0.9 : 1.05, { edge: T.MOL.flat ? 1 : 0 } ); if ( T.MOL.flat ) turnTo( 0, 0.5 ); if ( two?.behind ) two.behind( d ); back.on = true; back.t = 0; snd.hush( true, 0.05 ); }
	else if ( back.on ) {

		back.t += dt; const last = back.n >= 2 && back.t > 0.9;
		if ( c > 0.05 || last ) { if ( last ) { snd.sting( 0.6 ); G.shake = 0.7; glitch( 0.45 ); back.n = 0; } else back.n ++; gone(); snd.hush( false ); }

	}

}

// ---------------------------------------------------------------- on-screen display and the spectrum recorder

// water on the glass in front of you. kind: 'drop' or 'print'. x and y run 0 to 1 across the picture
const lens = []; G.fogged = 0; G.fogTo = 0;
function onLens( kind, x, y, size, seconds ) { lens.push( { kind, x, y, size, all: seconds, left: seconds, slide: 0 } ); }
function drawLens( g, w ) {

	if ( G.fogged > 0.01 ) { const r = g.createRadialGradient( w * 0.5, 400, 40, w * 0.5, 400, Math.max( w, 720 ) * 0.62 ); r.addColorStop( 0, `rgba(150,158,166,${ 0.62 * G.fogged })` ); r.addColorStop( 0.55, `rgba(150,158,166,${ 0.40 * G.fogged })` ); r.addColorStop( 1, 'rgba(150,158,166,0)' ); g.fillStyle = r; g.fillRect( 0, 0, w, 720 ); }
	for ( const l of lens ) {

		const a = clamp( l.left / l.all * 2, 0, 1 ), x = l.x * w, y = l.y * 720 + l.slide, s = l.size; g.save(); g.globalAlpha = a; g.translate( x, y );
		const blob = ( bx, by, rx, ry, rot = 0 ) => { g.beginPath(); g.ellipse( bx, by, rx, ry, rot, 0, 7 ); const q = g.createRadialGradient( bx - rx * 0.2, by + ry * 0.3, 1, bx, by, Math.max( rx, ry ) ); q.addColorStop( 0, 'rgba(210,214,214,.34)' ); q.addColorStop( 0.7, 'rgba(120,124,130,.20)' ); q.addColorStop( 0.92, 'rgba(12,12,16,.55)' ); q.addColorStop( 1, 'rgba(12,12,16,.12)' ); g.fillStyle = q; g.fill(); g.fillStyle = 'rgba(255,255,255,.30)'; g.beginPath(); g.ellipse( bx - rx * 0.32, by - ry * 0.38, rx * 0.12, ry * 0.08, rot, 0, 7 ); g.fill(); };
		if ( l.kind === 'drop' ) { blob( 0, 0, s, s * 1.12 ); blob( s * 1.5, - s * 0.7, s * 0.3, s * 0.32 ); blob( - s * 1.2, s * 0.9, s * 0.22, s * 0.25 ); }
		else {

			// a print wiped into the breath on the glass: you see through it, it is wet at the edges, and it runs
			g.rotate( - 0.14 ); g.lineCap = 'round'; g.lineJoin = 'round';
			const shape = grow => { // palm, then four long fingers, each narrower toward the tip
				g.beginPath(); g.ellipse( 0, s * 0.34, s * 0.31 + grow, s * 0.40 + grow, 0, 0, 7 ); g.fill(); g.beginPath(); g.ellipse( 0, s * 0.06, s * 0.42 + grow, s * 0.22 + grow, 0, 0, 7 ); g.fill();
				for ( const [ ang, len, bend ] of [ [ - 0.62, 1.18, - 0.10 ], [ - 0.21, 1.52, - 0.03 ], [ 0.17, 1.48, 0.05 ], [ 0.58, 1.10, 0.12 ] ] ) for ( let i = 0; i < 9; i ++ ) { const q = t => { const A = ang + bend * t * 2, R = ( 0.16 + len * t ) * s; return [ Math.sin( A ) * R, - Math.cos( A ) * R + s * 0.02 ]; }; g.lineWidth = s * ( 0.235 - 0.125 * i / 9 + ( i === 4 || i === 7 ? 0.018 : 0 ) ) + grow * 2; g.beginPath(); g.moveTo( ...q( i / 9 ) ); g.lineTo( ...q( ( i + 1 ) / 9 ) ); g.stroke(); }
				for ( let i = 0; i < 7; i ++ ) { const x0 = ( - 0.36 + i * 0.125 ) * s, len = ( 0.18 + ( i * 37 % 11 ) / 11 * 0.75 ) * s * Math.min( 1, l.slide / 12 ); g.lineWidth = s * 0.030 + grow; g.beginPath(); g.moveTo( x0, s * 0.5 ); g.lineTo( x0 + Math.sin( i * 2.1 ) * 3, s * 0.62 + len ); g.stroke(); g.beginPath(); g.ellipse( x0 + Math.sin( i * 2.1 ) * 3, s * 0.63 + len, s * 0.026 + grow * 0.6, s * 0.040 + grow * 0.6, 0, 0, 7 ); g.fill(); }
			};
			g.fillStyle = g.strokeStyle = 'rgb(206,213,218)'; g.globalAlpha = a * 0.26; shape( 4 );
			g.globalAlpha = 1; g.globalCompositeOperation = 'destination-out'; g.fillStyle = g.strokeStyle = `rgba(0,0,0,${ a })`; shape( 0 ); g.globalCompositeOperation = 'source-over';

		}
		g.restore();

	}

}

let osdFont = 'monospace', osdKey = '';
function drawOSD() {

	const { c, g } = W.osd.userData, [ w, h ] = W.size, cw = Math.round( 720 * w / h ), K = T.clock || ( T.id === 2 ? { hour: 3, minute: 40, date: 'FEB.  6 1993' } : { hour: 4, minute: 12, date: 'FEB.  5 1993' } ), t0 = K.minute, min = G.minute ? G.minute + t0 - 12 : t0 + Math.floor( G.clock / 60 ), low = G.batt && Math.floor( G.t * 1.4 ) % 2 === 0;
	const key = [ G.osd, low, min, cw, osdFont, tape.uBlue.value, lens.length || G.fogged > 0.01 ? G.t : 0 ].join(); if ( key === osdKey ) return; osdKey = key;
	if ( c.width !== cw ) { c.width = cw; W.osd.dispose(); }
	g.clearRect( 0, 0, c.width, 720 ); drawLens( g, cw ); const z = clamp( cw / 960, 0.62, 1 ) * 42; g.font = `${ z }px ${ osdFont }`; g.textBaseline = 'alphabetic';
	const put = ( t, x, y, al = 'left' ) => { g.textAlign = al; g.lineWidth = 5; g.strokeStyle = 'rgba(0,0,0,.6)'; g.strokeText( t, x, y ); g.fillStyle = '#f2f2ee'; g.fillText( t, x, y ); };
	const m = cw * 0.075; if ( G.osd ) put( G.osd, m, 96 );
	if ( ! tape.uBlue.value ) { put( `AM  ${ K.hour }:${ String( min ).padStart( 2, '0' ) }`, m, 96 + z ); put( K.date, m, 96 + z * 1.95 ); }
	if ( low ) put( 'BATT', cw - m, 96, 'right' );
	W.osd.needsUpdate = true;

}

const css = '#ffb04a';
// The NMR as it is printed in a lab: the whole spectrum below, and each signal enlarged above it,
// so the lines can be counted. Each knock adds its line.
function drawNMR( g, w, h ) {

	const { PROTONS } = T, max = T.glass.max, n = PROTONS.length, gap = 6, bw = ( w - 16 - gap * ( n - 1 ) ) / n, full = h > 165, bt = 24, bh = full ? Math.min( 112, h * 0.50 ) : h - bt - 8, L = 12, R = w - 12, B = h - 20, pad = max < 4 ? 0.12 : 0.4, tall = Math.max( ...PROTONS.map( p => p.H ) ), X = p => L + ( max + pad - p ) / ( max + 2 * pad ) * ( R - L );
	const font = ( px, b = '' ) => { g.font = `${ b } ${ px }px "Atkinson Hyperlegible", sans-serif`; }, on = i => i === seen.gone ? 0 : i < seen.nmr ? PROTONS[ i ].lines.length : i === seen.nmr ? seen.part : 0;
	g.textAlign = 'center'; g.lineJoin = 'round';
	const sT = bt + bh + 24, sH = B - sT; // room for the whole spectrum
	if ( full ) {

		g.strokeStyle = '#6b6770'; g.lineWidth = 1; g.beginPath(); g.moveTo( L, B ); g.lineTo( R, B ); g.stroke(); font( 13 );
		for ( let p = max - max % 2; p >= 0; p -= max < 4 ? 0.5 : 2 ) { g.beginPath(); g.moveTo( X( p ), B ); g.lineTo( X( p ), B + 4 ); g.stroke(); g.fillStyle = '#bdb9b2'; g.fillText( p, X( p ), h - 4 ); }
		// one continuous trace, heights true to the areas
		g.strokeStyle = css; g.lineWidth = 1.8; g.beginPath();
		for ( let x = L; x <= R; x += 0.5 ) { let y = 0; PROTONS.forEach( ( p, i ) => { const k = on( i ), d = x - X( p.ppm ), s = p.broad ? 9 : 1.7; if ( k && Math.abs( d ) < 30 ) y += ( p.broad ? 0.12 : p.H / tall * k / p.lines.length ) * Math.exp( - d * d / ( 2 * s * s ) ); } ); g.lineTo( x, B - 1.5 - sH * Math.min( 1, y ) ); }
		g.lineTo( R, B - 1.5 ); g.stroke();
		if ( seen.twin > 0 ) { g.setLineDash( [ 4, 4 ] ); g.strokeStyle = '#fff'; g.lineWidth = 1.6; g.beginPath(); for ( let x = L; x <= lerp( L, R, seen.twin ); x += 0.5 ) { let y = 0; PROTONS.forEach( p => { const d = x - X( p.ppm ); if ( Math.abs( d ) < 30 ) y += p.H / tall * Math.exp( - d * d / 5.8 ); } ); g.lineTo( x, B - 1.5 - sH * Math.min( 1, y ) ); } g.stroke(); g.setLineDash( [] ); }

	}
	PROTONS.forEach( ( p, i ) => {

		const x0 = 8 + i * ( bw + gap ), cx = x0 + bw / 2, k = on( i ), base = bt + bh - 22, top = bt + 40, H = base - top, done = i < seen.nmr;
		g.strokeStyle = k ? '#8a858f' : '#3f3c44'; g.lineWidth = 1; g.strokeRect( x0 + 0.5, bt + 0.5, bw - 1, bh - 1 );
		if ( i === seen.gone ) { g.fillStyle = '#c9c6bf'; font( 13 ); g.fillText( `${ p.ppm.toFixed( 2 ) } ppm`, cx, bt + 17 ); g.fillText( 'gone', cx, bt + bh / 2 + 2 ); g.fillText( 'after D₂O', cx, bt + bh / 2 + 18 ); }
		if ( ! k ) return;
		if ( full ) { g.beginPath(); g.moveTo( x0, bt + bh ); const tip = B - 7 - sH * ( p.broad ? 0.12 : p.H / tall * k / p.lines.length ); g.lineTo( X( p.ppm ) - 3, tip ); g.moveTo( x0 + bw, bt + bh ); g.lineTo( X( p.ppm ) + 3, tip ); g.stroke(); }
		g.fillStyle = '#fff'; font( bw < 80 ? 13 : 14, '700' ); g.fillText( `${ p.ppm.toFixed( 2 ) }${ bw < 66 ? '' : ' ppm' }`, cx, bt + 17 ); if ( done ) { g.fillStyle = css; g.fillText( `area ${ p.H } H`, cx, bt + 33 ); }
		g.strokeStyle = css; g.lineWidth = 2.4; g.beginPath(); g.moveTo( x0 + 5, base ); const m = p.lines.length, step = Math.min( 19, ( bw - 24 ) / 4 ), hi = Math.max( ...p.lines );
		if ( p.broad ) for ( let d = - bw * 0.42; d <= bw * 0.42; d += 1 ) g.lineTo( cx + d, base - H * 0.5 * Math.exp( - d * d / ( bw * bw * 0.030 ) ) );
		else for ( let d = - bw * 0.46; d <= bw * 0.46; d += 0.5 ) { let y = 0; p.lines.forEach( ( l, j ) => { if ( j < k ) y += l / hi * Math.exp( - ( ( d - ( j - ( m - 1 ) / 2 ) * ( p.m ? 7 : step ) ) ** 2 ) / ( p.m ? 9 : 5 ) ); } ); if ( p.m ) y = Math.min( 1, y ); g.lineTo( cx + d, base - H * y ); }
		g.lineTo( x0 + bw - 5, base ); g.stroke(); g.fillStyle = '#d9d6cf'; font( 13 );
		if ( p.broad ) g.fillText( 'broad', cx, base + 16 ); else if ( p.m ) g.fillText( bw < 80 ? 'many' : 'overlapping', cx, base + 16 ); else for ( let j = 0; j < k; j ++ ) g.fillText( j + 1, cx + ( j - ( m - 1 ) / 2 ) * step, base + 16 ); // count them

	} );
	$( 'trace' ).setAttribute( 'aria-label', 'Proton NMR recorded so far. ' + PROTONS.slice( 0, seen.nmr ).map( ( p, i ) => `${ p.ppm.toFixed( 2 ) } ppm: ${ i === seen.gone ? 'gone after D₂O' : p.broad ? 'one broad line' : p.m ? 'a crowd of overlapping lines' : p.lines.length === 1 ? 'one line' : p.lines.length + ' lines, relative heights ' + p.lines.join( ' to ' ) }, area ${ p.H } H.` ).join( ' ' ) );

}

// Carbon NMR: one line for each kind of carbon, with its shift written above it. Heights don't count carbons here.
function drawC13( g, w, h ) {

	const C = T.CARBONS, S = T.c13 || { max: 200, step: 50, digits: 1 }, dept = seen.dept > 0, L = 12, R = w - 12, B = h - 20, top = 24, X = p => L + ( S.max * 1.05 - p ) / ( S.max * 1.075 ) * ( R - L ), lb = top + 20, n = C.length, cw = ( w - 12 ) / n, st = lb + 26, mid = dept ? ( st + B ) / 2 - 2 : B;
	const font = ( px, b = '' ) => { g.font = `${ b } ${ px }px "Atkinson Hyperlegible", sans-serif`; }; g.textAlign = 'center';
	g.strokeStyle = '#6b6770'; g.lineWidth = 1; g.beginPath(); g.moveTo( L, mid ); g.lineTo( R, mid ); if ( dept ) { g.moveTo( L, B ); g.lineTo( R, B ); } g.stroke(); font( 13 );
	for ( let p = S.max; p >= 0; p -= S.step ) { g.beginPath(); g.moveTo( X( p ), B ); g.lineTo( X( p ), B + 4 ); g.stroke(); g.fillStyle = '#bdb9b2'; g.fillText( p, X( p ), h - 4 ); }
	C.forEach( ( c, i ) => {

		if ( i >= seen.c ) return; const k = dept ? c.dept * seen.dept + ( 1 - seen.dept ) : 1, x = X( c.ppm ), y = mid - ( mid - st - 6 ) * c.h * k, cx = 6 + ( i + 0.5 ) * cw, gone = dept && c.dept === 0;
		g.strokeStyle = '#8a858f'; g.lineWidth = 1; g.beginPath(); g.moveTo( cx, lb + 5 ); g.lineTo( cx, lb + 9 ); g.lineTo( x, st ); g.lineTo( x, Math.min( y, mid ) - 3 ); g.stroke();
		g.strokeStyle = css; g.lineWidth = 2.6; if ( Math.abs( y - mid ) > 1 ) { g.beginPath(); g.moveTo( x, mid ); g.lineTo( x, y ); g.stroke(); } g.fillStyle = '#fff'; font( cw < 46 ? 12 : 13, '700' ); g.fillText( c.ppm.toFixed( S.digits ), cx, lb ); if ( gone && seen.dept > 0.9 ) { g.fillStyle = '#c9c6bf'; font( 13 ); g.fillText( 'gone', x, mid + 16 ); }

	} );
	$( 'trace' ).setAttribute( 'aria-label', `${ dept ? 'DEPT-135' : 'Carbon NMR' } recorded so far: ${ seen.c } signals. ` + C.slice( 0, seen.c ).map( c => `${ c.ppm.toFixed( S.digits ) } ppm${ dept ? [ ', down', ', gone', ', up' ][ c.dept + 1 ] : '' }` ).join( ', ' ) );

}

function drawTrace() {

	$( 'game' ).classList.toggle( 'nmr', seen.mode === 'nmr' ); $( 'game' ).classList.toggle( 'c13', seen.mode === 'c13' ); const { ROWS, ROW_T, transmittance, MASS } = T;
	const c = $( 'trace' ), r = c.getBoundingClientRect(), d = Math.min( 2, devicePixelRatio || 1 ); if ( r.width < 10 ) return;
	if ( c.width !== Math.round( r.width * d ) || c.height !== Math.round( r.height * d ) ) { c.width = Math.round( r.width * d ); c.height = Math.round( r.height * d ); }
	const g = c.getContext( '2d' ), w = r.width, h = r.height; g.setTransform( d, 0, 0, d, 0, 0 ); g.clearRect( 0, 0, w, h );
	const L = 36, R = w - 10, T0 = 26, B = h - 22; g.font = '13px "Atkinson Hyperlegible", sans-serif'; g.fillStyle = '#c9c6bf'; g.textAlign = 'left';
	const title = { ir: seen.twin > 0 ? 'Infrared: the second one, on top' : 'Infrared: % transmittance, cm⁻¹', ms: seen.twin > 0 ? 'Mass spectrum: the second one, on top' : 'Mass spectrum: m/z', nmr: seen.twin > 0 ? '¹H NMR: the second one, on top' : seen.gone >= 0 ? '¹H NMR after D₂O: δ in ppm' : '¹H NMR: δ in ppm. Each signal, enlarged to fit', c13: `${ seen.dept > 0 ? 'DEPT-135' : '¹³C NMR' }: δ in ppm${ seen.dept > 0 ? '' : seen.c ? `. ${ seen.c } signal${ seen.c > 1 ? 's' : '' }` : '' }` }[ seen.mode ]; g.fillText( title, 8, 16 );
	if ( seen.mode === 'nmr' ) { drawNMR( g, w, h ); return; } if ( seen.mode === 'c13' ) { drawC13( g, w, h ); return; }
	g.strokeStyle = '#4a474e'; g.lineWidth = 1; g.beginPath(); g.moveTo( L, T0 ); g.lineTo( L, B ); g.lineTo( R, B ); g.stroke(); g.textAlign = 'center';
	const axis = ( ticks, X ) => ticks.forEach( t => { const x = X( t ); g.fillStyle = '#a9a6a0'; g.fillText( t, clamp( x, L + 8, R - 12 ), h - 6 ); g.beginPath(); g.moveTo( x, B ); g.lineTo( x, B + 4 ); g.stroke(); } );
	if ( seen.mode === 'ir' ) {

		const X = v => L + ( 4000 - v ) / 3400 * ( R - L ), Y = t => B - t * ( B - T0 ); axis( [ 4000, 3000, 2000, 1000 ], X );
		g.textAlign = 'right'; g.fillText( '100', L - 5, T0 + 5 ); g.fillText( '0', L - 5, B + 3 );
		if ( seen.ir < 3990 ) { g.strokeStyle = css; g.lineWidth = 2; g.lineJoin = 'round'; g.beginPath(); for ( let v = 4000; v >= seen.ir; v -= 8 ) g.lineTo( X( v ), Y( transmittance( v ) ) ); g.stroke(); g.fillStyle = '#fff'; ROWS.forEach( ( v, i ) => { if ( v >= seen.ir ) { g.beginPath(); g.arc( X( v ), Y( ROW_T[ i ] ), 2.6, 0, 7 ); g.fill(); } } ); }
		if ( seen.twin > 0 ) { g.setLineDash( [ 5, 4 ] ); g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); for ( let v = 4000; v >= lerp( 4000, 640, seen.twin ); v -= 8 ) g.lineTo( X( v ), Y( transmittance( v ) ) ); g.stroke(); g.setLineDash( [] ); }

	} else if ( seen.mode === 'ms' && T.id > 1 ) {

		// the big peaks in the order they were read, then every smaller one on the published list
		const C = T.scan, X = m => L + ( m - C.lo ) / ( C.hi - C.lo ) * ( R - L ), big = C.order, n = big.length; axis( C.ticks, X );
		for ( const m of MASS ) { const i = big.indexOf( m.mz ), k = clamp( seen.ms - ( i < 0 ? n : i ), 0, 1 ); if ( k < 0.02 ) continue; g.strokeStyle = css; g.lineWidth = i < 0 ? 2 : 3.6; const y = B - ( B - T0 - 15 ) * m.rel / 100 * k; g.beginPath(); g.moveTo( X( m.mz ), B ); g.lineTo( X( m.mz ), y ); g.stroke(); if ( i >= 0 && k >= 1 ) { g.fillStyle = '#fff'; g.fillText( m.mz === C.ion ? `M ${ m.mz }` : m.mz, X( m.mz ) + ( C.nudge?.[ m.mz ] || 0 ), y - 4 - ( C.lift?.[ m.mz ] || 0 ) ); } }
		if ( seen.twin > 0 ) { g.strokeStyle = '#fff'; g.lineWidth = 1.4; for ( const m of T.MASS2 ) { const y = B - ( B - T0 - 15 ) * m.rel / 100 * seen.twin; g.strokeRect( X( m.mz ) - 2.6, y, 5.2, B - y ); } }
		if ( C.missing && seen.m ) { g.setLineDash( [ 3, 4 ] ); g.strokeStyle = '#a9a6a0'; g.lineWidth = 1.5; g.beginPath(); g.moveTo( X( C.missing ), B ); g.lineTo( X( C.missing ), T0 + 34 ); g.stroke(); g.setLineDash( [] ); g.fillStyle = '#fff'; g.fillText( 'M?', X( C.missing ), T0 + 29 ); }

	} else if ( seen.mode === 'ms' ) {

		const X = m => L + ( m - 146.5 ) / 13 * ( R - L ); axis( [ 148, 150, 152, 154, 156, 158 ], X );
		g.strokeStyle = css; g.lineWidth = 6; for ( const m of MASS ) { const y = B - ( B - T0 - 14 ) * m.rel / 5.5 * seen.ms; if ( seen.ms > 0.02 ) { g.beginPath(); g.moveTo( X( m.mz ), B ); g.lineTo( X( m.mz ), y ); g.stroke(); } if ( seen.ms >= 1 ) { g.fillStyle = '#fff'; g.fillText( m.mz === 152 ? 'M' : 'M+2', X( m.mz ), y - 5 ); } }

	}

}

// ---------------------------------------------------------------- input

const keys = {}, stage = $( 'stage' ); let walk = false, drag = null;
function setWalk( on ) { walk = on && ! G.asking; $( 'walk' ).setAttribute( 'aria-pressed', walk ); $( 'walk' ).textContent = walk ? 'Stop' : 'Walk'; }
function refreshKeys() { $( 'walk' ).disabled = G.asking || ( G.ended && ! G.free ); $( 'ff' ).disabled = G.asking || G.ended; $( 'ff' ).textContent = G.ff ? 'Normal speed' : 'Fast-forward'; }
function setFF( on ) { G.ff = on && ! G.asking && ! G.ended; G.osd = G.ff ? '▶▶ FF' : 'PLAY ▶'; drawOSD(); refreshKeys(); }
$( 'walk' ).onclick = () => setWalk( ! walk ); $( 'ff' ).onclick = () => setFF( ! G.ff ); $( 'menu' ).onclick = () => pause( true ); $( 'resume' ).onclick = () => pause( false );
$( 'replay' ).onclick = async () => { if ( G.knocking ) return; G.knocking = true; $( 'replay' ).disabled = true; await again?.(); $( 'replay' ).disabled = false; G.knocking = false; };
stage.addEventListener( 'pointerdown', e => { drag = { id: e.pointerId, x: e.clientX, y: e.clientY }; stage.setPointerCapture( e.pointerId ); } );
stage.addEventListener( 'pointermove', e => { if ( ! drag || drag.id !== e.pointerId || G.paused ) return; const k = 1.9 / Math.min( stage.clientWidth, stage.clientHeight * 1.4 ); P.yaw += ( e.clientX - drag.x ) * k * ( G.flip ? - 1 : 1 ); P.pitch = clamp( P.pitch + ( e.clientY - drag.y ) * k, - 1, 1.1 ); drag.x = e.clientX; drag.y = e.clientY; P.lastTouch = G.t; } );
for ( const n of [ 'pointerup', 'pointercancel' ] ) stage.addEventListener( n, () => { drag = null; } );
addEventListener( 'keydown', e => {

	if ( ! G.playing || e.target.id === 'user' ) return;
	if ( e.code === 'Escape' ) { pause( ! G.paused ); return; }
	if ( G.asking && /^Digit[1-5]$/.test( e.code ) ) { $( 'opt' + e.code[ 5 ] )?.click(); return; }
	if ( G.asking && e.code === 'Backspace' && $( 'slot1' ) ) { for ( let i = 5; i; i -- ) if ( ! $( 'slot' + i ).disabled ) { $( 'slot' + i ).click(); break; } return; }
	if ( [ 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight' ].includes( e.code ) && ! G.asking && ! G.paused ) e.preventDefault();
	if ( e.code === 'KeyF' && ! e.repeat && ! e.ctrlKey && ! e.metaKey ) setFF( ! G.ff );
	keys[ e.code ] = true;

} );
addEventListener( 'keyup', e => { keys[ e.code ] = false; } ); addEventListener( 'blur', () => { for ( const k in keys ) keys[ k ] = false; } );
document.addEventListener( 'visibilitychange', () => { if ( document.hidden && G.playing && ! $( 'end' ).checkVisibility?.() && ! dev ) pause( true ); } );

function pause( on ) { if ( ! G.playing || ( on && ! $( 'end' ).hidden ) ) return; G.paused = on; $( 'pause' ).hidden = ! on; if ( on ) showTier(); setWalk( false ); snd.level( on || opt.mute ? 0 : 0.9, 0.1 ); if ( on ) $( 'resume' ).focus(); else $( 'view' ).focus( { preventScroll: true } ); }

function applyOptions() {

	for ( const [ k, ids ] of [ [ 'lights', [ 'oLights', 'pLights' ] ], [ 'calm', [ 'oCalm', 'pCalm' ] ], [ 'mute', [ 'pMute' ] ] ] ) ids.forEach( i => { $( i ).checked = opt[ k ]; } );
	U.uSigma.value = ( opt.lights ? 0.014 : 0.028 ) * ( T.haze || 1 ); U.uMist.value = ( opt.lights ? 0.35 : 1 ) * ( T.mist ?? 1 ); tape.uNoise.value = opt.calm ? 0.12 : 1; tape.uLens.value = opt.calm ? 0.05 : 0.12;

}
for ( const [ id, k ] of [ [ 'oLights', 'lights' ], [ 'pLights', 'lights' ], [ 'oCalm', 'calm' ], [ 'pCalm', 'calm' ], [ 'pMute', 'mute' ] ] ) $( id ).addEventListener( 'change', e => { opt[ k ] = e.target.checked; applyOptions(); } );

// ---------------------------------------------------------------- one step of the world

const eu = new THREE.Euler( 0, 0, 0, 'YXZ' ), nz = t => Math.sin( t * 1.7 ) * 0.5 + Math.sin( t * 2.9 + 1.3 ) * 0.3 + Math.sin( t * 5.3 + 4.1 ) * 0.2, tmp = new THREE.Vector3();
let expo = 1, traceT = 0, bandT = 6, echo = 0, breathT = 2, heartT = 1, otherT = 3, creakT = 2, clockS = 0;

function tick( dt ) {

	G.t += dt; U.uTime.value += dt; if ( G.playing ) G.clock += dt; runJobs( dt ); if ( G.playing ) { director( dt ); lookBack( dt ); }
	if ( capT > 0 && ( capT -= dt ) <= 0 ) $( 'caption' ).classList.remove( 'on' );

	// walking
	const fwd = keys.KeyW || keys.ArrowUp || walk || G.ff, bk = keys.KeyS || keys.ArrowDown, can = G.playing && ! G.asking && ! G.hold && ( ! G.ended || G.free );
	let v = can ? ( fwd ? 2.7 : bk ? - 1.6 : 0 ) : 0;
	const rev = G.free && Math.cos( P.yaw ) < 0; if ( rev ) v = - v; // after the ending, forward is where you face
	if ( v > 0 && P.z <= P.limit + 0.01 ) v = 0; if ( v < 0 && P.z >= P.back ) v = 0;
	P.v += ( v - P.v ) * Math.min( 1, dt * 6 ); if ( Math.abs( P.v ) < 0.02 ) P.v = 0;
	const z0 = P.z; P.z = clamp( P.z - P.v * dt, P.limit, Math.max( P.back, P.limit ) ); const moved = Math.abs( P.z - z0 );
	const p0 = Math.floor( P.phase / Math.PI ); P.phase += moved * 4.1; if ( Math.floor( P.phase / Math.PI ) !== p0 ) { snd.step(); if ( G.dark ) echo = 0.31; }
	if ( echo > 0 && ( echo -= dt ) <= 0 ) { snd.step( true ); if ( G.dark && P.v < 0.4 && Math.random() < 0.6 ) echo = 0.5; }

	const zg = G.zoom || 1; if ( Math.abs( zg - zoom ) > 0.002 ) { zoom += ( zg - zoom ) * ( 1 - Math.exp( - dt * 1.8 ) ); setZoom(); }

	// looking
	const turn = ( keys.ArrowLeft || keys.KeyA ? 1 : 0 ) - ( keys.ArrowRight || keys.KeyD ? 1 : 0 ); if ( turn && ! G.asking ) { P.yaw += turn * dt * 1.3 * ( G.flip ? - 1 : 1 ); P.lastTouch = G.t; }
	const idle = ! drag && G.t - P.lastTouch > 1.4;
	if ( G.guide && idle ) {

		tmp.copy( G.guide ).sub( W.camera.position ); let y = Math.atan2( - tmp.x, - tmp.z ) - P.yaw; y = Math.atan2( Math.sin( y ), Math.cos( y ) ); const q = Math.atan2( tmp.y, Math.hypot( tmp.x, tmp.z ) ), k = 1 - Math.exp( - dt * ( G.guideRate || 1.7 ) );
		P.yaw += y * k; P.pitch += ( q - P.pitch ) * k;

	} else if ( moved > 0 && idle && ! G.free ) { const k = 1 - Math.exp( - dt * 1.1 ); P.yaw += Math.atan2( Math.sin( - P.yaw ), Math.cos( - P.yaw ) ) * k; P.pitch += ( 0.02 - P.pitch ) * k; }

	// fear: how near it is, how dark it is. It drives your hands, your breath and the autofocus.
	const seenNear = vis.group.visible && vis.reveal.value < 0.3 ? clamp( 1 - ( vis.group.position.distanceTo( cam.position ) - 4 ) / 34, 0, 1 ) : 0, want = G.ended || ! G.playing ? 0 : clamp( seenNear * 0.9 + ( G.dark || G.batt ? 0.38 : 0 ) + ( G.behind ? 0.12 : 0 ), 0, 1 );
	G.fear += ( want - G.fear ) * ( 1 - Math.exp( - dt * ( want > G.fear ? 2.2 : 0.5 ) ) ); G.shake = Math.max( 0, ( G.shake || 0 ) - dt * 0.9 );
	const tr = opt.calm ? 0 : G.fear * 0.0042 + G.shake ** 2 * 0.030, sway = opt.calm ? 0 : 1, m = clamp( Math.abs( P.v ) / 2.7, 0, 1 ), t = G.t;
	W.camera.position.set( pathX( P.z ) + sway * Math.sin( P.phase ) * 0.03 * m, 1.62 + sway * ( Math.abs( Math.sin( P.phase ) ) * 0.045 * m + nz( t * 0.4 ) * 0.008 ), P.z );
	eu.set( P.pitch + sway * ( nz( t * 0.37 ) * 0.011 + Math.sin( P.phase * 2 ) * 0.007 * m ), P.yaw + sway * ( nz( t * 0.29 + 9 ) * 0.014 + Math.sin( P.phase ) * 0.009 * m ), sway * ( nz( t * 0.23 + 3 ) * 0.014 + Math.sin( P.phase ) * 0.010 * m ) ); eu.x += tr * ( Math.sin( t * 31 ) + Math.sin( t * 43.7 + 1 ) ) * 0.7; eu.y += tr * ( Math.sin( t * 27.3 + 2 ) + Math.sin( t * 39.1 ) ) * 0.7; W.camera.quaternion.setFromEuler( eu );
	if ( G.cut ) { cam.position.copy( G.cut.pos ); cam.position.y += nz( t * 0.6 ) * 0.02; cam.lookAt( tmp.copy( G.cut.look ).add( aim( nz( t * 0.8 ) * 0.09, nz( t * 0.7 + 4 ) * 0.07, 0 ) ) ); }

	// lamps: slow and smooth, never a strobe
	let near = 0, wsum = 0;
	for ( let r = 0; r < N; r ++ ) {

		rowNow[ r ] += ( rowGoal[ r ] - rowNow[ r ] ) * ( 1 - Math.exp( - dt * rowRate[ r ] ) ); const falling = Math.abs( rowGoal[ r ] - rowNow[ r ] ) > 0.05 ? 0.10 : 0.03;
		const over = G.pass === null ? 1 : 1 - 0.86 * Math.exp( - ( ( ( W.rowZ( r ) - G.pass ) / 8 ) ** 2 ) );
		if ( G.follow && W.rowZ( r ) > P.z + 21 && rowGoal[ r ] > 0.01 && ! G.hold ) dim( r, 0, 1.6 ); // the dark comes along behind you
		W.row[ r ] = over * rowNow[ r ] < 0.004 ? 0 : over * rowNow[ r ] * ( 1 - ( opt.calm ? 0 : falling ) * ( 0.5 + 0.5 * nz( t * 1.6 + r * 7.3 ) ) );
		const dz = W.rowZ( r ) - P.z, w = Math.exp( - ( ( dz + 14 ) ** 2 ) / 900 ); near += rowNow[ r ] * w; wsum += w;

	}
	near = wsum > 0.05 ? near / wsum : 0.3;

	// the camcorder's automatic gain: it opens up in the dark and gets grainy
	const bright = clamp( near + U.uFlood.value / 24000 * 0.55 + ( P.z < - 165 ? 0.45 * U.uLobby.value : 0 ) + ( G.ended ? 0.35 : 0 ), 0, 1 );
	expo += ( lerp( 1.12, 0.74, bright ** 0.7 ) - expo ) * ( 1 - Math.exp( - dt * 0.9 ) );
	W.post.exposure = expo * ( opt.lights ? 1.5 : 1 ) * ( G.cut ? G.cut.gain ?? 1.55 : 1 ); tape.uGain.value = lerp( 1.7, 0.95, bright );
	if ( ! G.ended ) { amb.a.setRGB( ...NIGHT[ 0 ] ); amb.b.setRGB( ...NIGHT[ 1 ] ); if ( G.pre ) { amb.a.lerp( DAWNISH[ 0 ], G.pre * 0.5 ); amb.b.lerp( DAWNISH[ 1 ], G.pre * 0.5 ); } if ( opt.lights ) { amb.a.multiplyScalar( 5 ); amb.b.multiplyScalar( 5 ); } }
	const ka = 1 - Math.exp( - dt * 0.8 ); U.uAmb.value.lerp( amb.a, ka ); U.uAmbTop.value.lerp( amb.b, ka );

	W.place.live?.( dt, t, cam.position.z );
	if ( T.MOL.flat && vis.group.visible && vis.face && ! G.ended ) vis.group.rotation.y = bearing( vis.group.position ) + vis.edge * Math.PI / 2 + ( opt.calm ? 0 : 0.05 * nz( t * 0.7 ) * ( 1 - vis.edge ) );
	else if ( vis.group.visible && vis.face && ! G.ended ) { const y = bearing( vis.group.position ) - vis.group.rotation.y; vis.group.rotation.y += Math.atan2( Math.sin( y ), Math.cos( y ) ) * ( 1 - Math.exp( - dt * 1.3 ) ); } else vis.group.rotation.y += dt * ( G.ended ? ( T.MOL.flat ? 0.24 : 0.16 ) : 0.03 );
	G.torchNow += ( G.torch - G.torchNow ) * ( 1 - Math.exp( - dt * 22 ) ); U.uTorch.value = G.cut ? G.cut.torch ?? 46 : G.torchNow * ( 1 - ( opt.calm ? 0 : 0.10 ) * ( 0.5 + 0.5 * nz( t * 2.1 ) ) );
	// the autofocus loses its nerve when something is close
	const hunt = opt.calm || soft() ? 0 : seenNear > 0.55 ? 0.010 * ( seenNear - 0.4 ) * ( 0.5 + 0.5 * Math.sin( t * 2.6 ) ) : 0; G.blur += ( hunt - G.blur ) * ( 1 - Math.exp( - dt * 5 ) ); W.post.blur = G.blur;
	G.glitch = Math.max( 0, G.glitch - dt ); tape.uFlip.value = G.flip ? 1 : 0; snd.flip = !! G.flip;
	G.fogged += ( G.fogTo - G.fogged ) * ( 1 - Math.exp( - dt * ( G.fogTo > G.fogged ? 1.6 : 0.8 ) ) ); for ( let i = lens.length - 1; i >= 0; i -- ) { const l = lens[ i ]; l.left -= dt; l.slide += dt * ( l.kind === 'drop' ? 5 + l.size * 0.5 : 6 ); if ( l.left <= 0 ) lens.splice( i, 1 ); }
	tape.uTime.value = U.uTime.value; tape.uRew.value = Math.max( G.rew, G.glitch > 0 ? ( opt.calm ? 0.12 : 0.85 ) : 0, G.ff && ! opt.calm ? 0.28 : 0 );
	bandT -= dt; if ( bandT < - 2.6 ) bandT = 7 + Math.random() * 9; tape.uBand.value = bandT < 0 && ! opt.calm ? 1.05 + bandT / 2.4 * 1.1 : - 1;

	// sound that follows the scene
	if ( snd.ctx ) { let hum = 0; for ( let r = 0; r < N; r ++ ) hum += rowNow[ r ] / ( 1 + ( ( W.rowZ( r ) - P.z ) / 6 ) ** 2 ); snd.to( snd.hum, 0.022 * Math.min( 1.6, hum ), 0.2 ); const d = vis.group.visible ? vis.group.position.distanceTo( W.camera.position ) : 99; snd.to( snd.bugs, T.id === 2 && G.playing && ! G.ended && ! snd.still && ! vis.group.visible && ! ghost.group.visible && P.z > - 160 ? 0.011 : 0, 0.10 ); snd.to( snd.sea, T.id === 3 && G.playing && ! snd.still ? 0.30 : 0, snd.still ? 0.35 : 1.4 ); snd.to( snd.room, T.id >= 4 && G.playing && ! snd.still ? 0.5 : 0, snd.still ? 0.3 : 1.2 ); snd.to( snd.near, vis.reveal.value > 0.3 ? 0 : 0.34 * clamp( 1 - d / 52, 0, 1 ), 0.7 );
		if ( G.playing && ! G.ended ) {

			const f = G.fear; if ( ( breathT -= dt ) < 0 ) { const len = lerp( 3.8, 1.5, f ); breathT = len; if ( f > 0.06 ) snd.breath( f, len ); }
			if ( ( heartT -= dt ) < 0 ) { heartT = lerp( 1.05, 0.52, f ); if ( f > 0.3 ) snd.heart( ( f - 0.2 ) * 1.1 ); }
			if ( G.behind && ! back.on && ! G.hold && ( otherT -= dt ) < 0 ) { otherT = rand( 4.5, 8 ); snd.other( [ rand( - 0.7, 0.7 ), 0.4, rand( 1.6, 2.8 ) ], 0.42 + 0.14 * Math.min( back.n, 2 ) ); }
			if ( vis.group.visible && ( creakT -= dt ) < 0 ) { creakT = rand( 1.6, 4.2 ); snd.creak( around( vis.group.position ), 0.5, rand( 0.75, 1.1 ) ); }

		}
	}

	traceT -= dt; if ( traceT < 0 && G.playing ) { traceT = 0.12; drawTrace(); drawOSD(); } else if ( lens.length || G.fogged > 0.01 ) drawOSD();

}

// ---------------------------------------------------------------- quality: start sensibly, step down if the device is slow

const ORDER = [ 'low', 'medium', 'high', 'ultra' ]; let tier = matchMedia( '(pointer: coarse)' ).matches ? 'medium' : 'high', auto = true, slow = 0, fps = 60, sample = null;
const fit = () => { const r = stage.getBoundingClientRect(); if ( r.width > 8 && r.height > 8 ) { W.resize( r.width, r.height, tier ); osdKey = ''; drawOSD(); drawTrace(); setZoom(); W.render(); } }; // drawn at once: a resized canvas is blank
new ResizeObserver( fit ).observe( stage );
const setTier = k => { tier = k; slow = - 2; fit(); showTier(); };
function showTier( note ) {

	for ( const id of [ 'tiers', 'tiersP' ] ) for ( const b of $( id ).children ) { const on = b.dataset.t === ( auto ? 'auto' : tier ); b.setAttribute( 'aria-pressed', on ); b.classList.toggle( 'now', auto && b.dataset.t === tier ); }
	const [ w, h ] = W.size; for ( const id of [ 'gfx', 'gfxP' ] ) $( id ).textContent = `WebGL 2 · ${ TIERS[ tier ].label } · ${ w } × ${ h } · ${ note || `${ Math.round( fps ) } fps measured` }`;

}
for ( const id of [ 'tiers', 'tiersP' ] ) for ( const k of [ 'auto', 'ultra', 'high', 'medium', 'low' ] ) { const b = document.createElement( 'button' ); b.type = 'button'; b.dataset.t = k; b.textContent = k === 'auto' ? 'Auto' : TIERS[ k ].label; b.onclick = () => { auto = k === 'auto'; if ( auto ) check(); else { setTier( k ); measure( 60 ).then( ms => { if ( ms && ! auto ) { fps = 1000 / ms; showTier(); } } ); } }; $( id ).append( b ); }

// the same check as Daughter: time real frames on this device, then try one level up or go one level down
// a very slow device never reaches n frames, so it is judged on what it managed
const measure = n => new Promise( r => { sample = { n, skip: 8, ms: [], done: r }; setTimeout( () => { if ( sample && sample.done === r ) { const o = sample.ms.sort( ( a, b ) => a - b ); sample = null; r( o.length > 4 ? o[ o.length >> 1 ] : null ); } }, 4000 ); } );
let checking = 0;
async function check() {

	const me = ++ checking; showTier( 'measuring…' ); let ms = await measure( 50 ); if ( me !== checking || ! auto ) return;
	const i = ORDER.indexOf( tier );
	if ( ms && ms < 18.5 && i < 3 ) { const was = tier; setTier( ORDER[ i + 1 ] ); showTier( 'measuring…' ); const m2 = await measure( 50 ); if ( me !== checking || ! auto ) return; if ( ! m2 || m2 > 19.5 ) setTier( was ); else ms = m2; }
	else for ( let j = i; ms && ms > 32 && j > 0; j -- ) { setTier( ORDER[ j - 1 ] ); showTier( 'measuring…' ); ms = await measure( 40 ) || ms; if ( me !== checking || ! auto ) return; }
	if ( ms ) fps = 1000 / ms; showTier( ms ? '' : 'speed not measured' );

}

let prev = 0;
function frame( now ) {

	requestAnimationFrame( frame ); const raw = ( now - prev ) / 1000; prev = now; if ( G.paused && ! sample || document.hidden ) return;
	const dt = clamp( raw, 0, 0.1 ); if ( raw < 0.5 ) fps = lerp( fps, 1 / Math.max( raw, 0.004 ), 0.06 );
	if ( sample ) { if ( sample.skip -- <= 0 ) sample.ms.push( raw * 1000 ); if ( sample.ms.length >= sample.n ) { const q = sample, o = q.ms.sort( ( a, b ) => a - b ); sample = null; q.done( o[ o.length >> 1 ] ); } }
	if ( ! G.paused ) for ( let i = 0, n = G.ff ? 6 : 1; i < n && ( i === 0 || G.ff ); i ++ ) tick( dt );
	W.render();
	if ( auto && G.playing && ! sample ) { slow = fps < 27 ? slow + dt : Math.min( slow, 0 ) + ( slow < 0 ? dt : 0 ); if ( slow > 2.5 && ORDER.indexOf( tier ) > 0 ) setTier( ORDER[ ORDER.indexOf( tier ) - 1 ] ); }

}

// ---------------------------------------------------------------- start

function begin() {

	snd.start(); $( 'title' ).hidden = true; $( 'deck' ).hidden = false; G.playing = true; G.clock = 0; refreshKeys(); fit(); $( 'view' ).focus( { preventScroll: true } );
	P.z = 5; P.yaw = 0; P.pitch = 0.02; snd.wood = T.id === 3; snd.rug = T.id === 4; snd.tile = T.id === 5; if ( STORY[ T.id ] ) { two = STORY[ T.id ]( A ); two.script(); } else script();

}
// what the other tapes' scripts need from the engine
const A = { G, P, seen, wait, tween, until, say, goal, dim, place, gone, turnTo, around, glitch, vanish, walkTo, read, ask, build, hold, wide, snd, aim, rand, pick, lampOf, pathX, soft, amb, opt, drawTrace, cutaway, rowGoal, rowRate, rowNow, EVENTS, interpRow, setWalk, setFF, intro, outro, finish, wake, replay, seenBy, show, bearing, onLens, lens, refreshKeys,
	get W() { return W; }, get U() { return U; }, get T() { return T; }, get vis() { return vis; }, get ghost() { return ghost; }, get cam() { return cam; } };

$( 'play' ).onclick = begin;
const address = ( id, synth ) => ( synth ? '#synth' : '' ) + ( id > 1 ? `${ synth ? '-' : '#' }tape${ id }` : '' ), rewindTo = id => { location.hash = address( id, snd.synth ); location.reload(); };
// the old synthesized sound against the recorded one: the choice is in the address, so it is made before anything loads
$( 'oSynth' ).checked = snd.synth; $( 'oSynth' ).onchange = e => { location.hash = address( T.id, e.target.checked ); location.reload(); };
// the next tape you haven't finished, or just the next one
function after() { for ( let i = 1; i < IDS.length; i ++ ) { const n = ( T.id - 1 + i ) % IDS.length + 1; if ( ! saved.done.has( n ) ) return n; } return T.id % IDS.length + 1; }
$( 'again' ).onclick = () => rewindTo( T.id ); $( 'next' ).onclick = () => rewindTo( after() );
$( 'stay' ).onclick = () => { $( 'end' ).hidden = true; G.free = true; P.limit = [ 0, - 188, - 188, - 201, - 160, - 164 ][ T.id ]; P.back = 5; goal( [ '', 'The lot is yours', 'The road is yours', 'The pier is yours', 'The hall is yours', 'The lab is yours' ][ T.id ] ); refreshKeys(); };

// ---------------------------------------------------------------- extra credit: all five tapes, one code

function credit( where ) {

	$( where ).append( $( 'credit' ) ); const all = saved.all(), n = saved.done.size, end = where === 'creditEnd', keep = saved.saves ? 'Use the same browser for all five.' : 'This browser isn’t keeping your progress. Finish all five in this tab without closing it.';
	$( 'creditHead' ).hidden = ! ( all && end ); $( 'creditText' ).textContent = all ? `You finished all five tapes: ${ CREDIT.points } points of extra credit.` : `${ end ? `Tape ${ T.id } is finished. That’s ${ n } of 5.` : n ? `${ n } of 5 tapes finished.` : '' } Finish all five, in any order, for a completion code worth ${ CREDIT.points } points of extra credit. ${ keep }`.trim();
	$( 'creditOpen' ).hidden = ! all || end; $( 'creditForm' ).hidden = ! ( all && end ); $( 'codeOut' ).hidden = $( 'userSay' ).hidden = true;

}
$( 'creditOpen' ).onclick = () => { $( 'creditOpen' ).hidden = true; $( 'creditForm' ).hidden = false; $( 'user' ).focus(); };
$( 'user' ).oninput = () => { $( 'codeOut' ).hidden = $( 'userSay' ).hidden = true; };
$( 'creditForm' ).onsubmit = e => {

	e.preventDefault(); const u = normalizeUser( $( 'user' ).value ), bad = u.length < 2 ? 'Type your D2L username first.' : ''; $( 'userSay' ).textContent = bad; $( 'userSay' ).hidden = ! bad; $( 'codeOut' ).hidden = !! bad; if ( bad || ! saved.all() ) return;
	$( 'codeUser' ).textContent = u; $( 'codeVal' ).textContent = myCode( u ); $( 'copy' ).textContent = 'Copy username and code'; $( 'codeOut' ).scrollIntoView( { block: 'nearest' } );

};
$( 'copy' ).onclick = async () => { let ok = true; try { await navigator.clipboard.writeText( `${ $( 'codeUser' ).textContent } ${ $( 'codeVal' ).textContent }` ); } catch { ok = false; } $( 'copy' ).textContent = ok ? 'Copied' : 'Couldn’t copy. Write it down, or select it.'; };

// the title screen: the cassettes, and the place each one was filmed behind them
function label() {

	document.querySelectorAll( '[data-tape]' ).forEach( e => { e.hidden = + e.dataset.tape !== T.id; } );
	for ( const n of IDS ) { const b = $( 'pick' + n ), d = saved.done.has( n ); b.setAttribute( 'aria-pressed', n === T.id ); b.classList.toggle( 'done', d ); if ( d && ! b.querySelector( '.vh' ) ) b.insertAdjacentHTML( 'beforeend', '<i class="vh">, finished</i>' ); } if ( ! G.playing ) credit( 'creditTitle' );
	$( 'view' ).setAttribute( 'aria-label', [ '', 'Camcorder view of a foggy parking lot at night', 'Camcorder view of a foggy road through pine woods at night', 'Camcorder view of a fishing pier in sea fog at night', 'Camcorder view of a foggy motel hallway at night', 'Camcorder view of a foggy teaching laboratory at night' ][ T.id ] ); $( 'next' ).textContent = `Play Tape ${ after() }`;

}
function setScene() { if ( T.id === 1 ) W.stool.position.set( 0.95, 0, - 77 ); label(); applyOptions(); fit(); }
for ( const n of IDS ) $( 'pick' + n ).onclick = () => { if ( n === T.id || G.playing ) return; load( n ); hear( n ); setScene(); tick( 0.016 ); W.render(); };

setScene();
Promise.race( [ document.fonts?.load( '40px VT323' ) || Promise.resolve(), new Promise( r => setTimeout( r, 2500 ) ) ] ).then( () => { if ( document.fonts?.check( '40px VT323' ) ) osdFont = 'VT323, monospace'; osdKey = ''; drawOSD(); } ).catch( () => {} );
tick( 0.016 ); W.render(); showTier( dev ? 'test mode' : 'measuring…' ); const ready = () => { gate.gfx = true; arm(); };
if ( dev ) window.__u = { G, P, get W() { return W; }, get U() { return U; }, get vis() { return vis; }, get ghost() { return ghost; }, get two() { return two; }, get T() { return T; }, seen, A, turnTo, lens, tick, opt, rowNow, rowGoal, fit, begin, setTier: k => { auto = false; setTier( k ); }, snd, dirs, EVENTS, back, place, gone, blackout, cutaway, headlights, director, aim }, ready(); else requestAnimationFrame( t => { prev = t; $( 'play' ).textContent = 'Checking graphics…'; frame( t ); check().then( ready ); } );
