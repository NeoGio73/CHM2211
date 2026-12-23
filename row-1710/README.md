# Row 1710

A first-person horror game about spectroscopy for CHM 2211, Organic Chemistry II. It runs in a web browser, on a computer or a phone. There are four tapes so far.

**Play:** https://neogio73.github.io/CHM2211/row-1710/ (add `#tape2`, `#tape3` or `#tape4` to the address to open on that tape)

There is no death and no gore. A wrong answer rewinds the tape, explains why it was wrong, and brings the thing closer.

## Tape 1: Parking lot (about 6 minutes)

It is 4:12 AM. The student came in early to finish an unknown, and is filming a foggy campus parking lot on an old camcorder. The lamps are going out one row at a time, and the rows are numbered in cm⁻¹. Something in the fog is absorbing them. The student reads its spectra and gives it a name.

| Stop | In the game | The chemistry |
| --- | --- | --- |
| 1 | A run of lamp rows dims slowly together | A broad infrared band |
| 2 | One row goes all the way out | A strong, sharp infrared band |
| 3 | A floodlight throws two shadows of one thing | The molecular ion and its isotope peak |
| 4 | It knocks on the lobby glass, and each knock leaves a line | ¹H NMR: shift, splitting (n + 1) and area |
| 5 | A report form with four names | Each spectrum rules one of them out |

## Tape 2: Weigh station (about 8 minutes)

The next night, the student's car quits on a road through the pines. The rows are numbered here, too. This one is flat: broadside it fills the road, and edge-on it can't be told from a tree.

| Stop | In the game | The chemistry |
| --- | --- | --- |
| 1 | The expected row stays lit, and the one after it goes out | A C=O band moved by conjugation |
| 2 | Three more rows dim, and there is a hole through the middle of it | An aromatic ring in the infrared |
| 3 | It stands on a truck scale and pieces fall off | Fragmentation: what is lost, and why only charged pieces are detected |
| 4 | It knocks on the side of a trailer | ¹H NMR: the pattern of a disubstituted ring |
| 5 | A row of pay phones rings, one at a time | ¹³C NMR: how many different kinds of carbon |
| 6 | A ticket with a blank line | Four compounds with the same formula, each ruled out by a different spectrum |

## Tape 3: Fishing pier (about 8 minutes)

The road ends at a fishing pier in sea fog, an hour before sunrise. This one is never seen. The student finds only what it leaves behind: wet prints, marks on a gauge, and water that runs around something that isn't there.

| Stop | In the game | The chemistry |
| --- | --- | --- |
| 1 | Wet footprints arrive as a wide run of rows dims, and 1710 stays lit | An alcohol O–H band, and no C=O |
| 2 | It climbs a depth gauge, and the marks stop short of its real mass | A missing molecular ion, worked out from the pieces: M − 15, M − 18 and M − 29 |
| 3 | Four sets of prints cross the deck | ¹H NMR: two matching ethyl groups |
| 4 | The student pours D₂O on the deck, and one print washes away | D₂O exchange: finding the O–H |
| 5 | Four bell buoys ring; then one is pulled under and one goes dark | ¹³C NMR and DEPT-135: up, down and missing |
| 6 | A catch report with a blank line | Four compounds with the same formula, each ruled out by a different spectrum |

## Tape 4: Motel (about 9 minutes)

The student takes a room and goes out for ice. The hall is longer than it was, its doors are numbered in cm⁻¹, and there is fog indoors. The thing shows up in the mirrors before it shows up in the hall. This molecule has a mirror image, so by the end there are two of it.

| Stop | In the game | The chemistry |
| --- | --- | --- |
| 1 | Two lights go out with a lit one between them, and the mirror shows something the hall doesn't | Two N–H bands: a primary amine |
| 2 | An elevator display runs up to 121 and barely lights | The nitrogen rule: an odd molecular mass |
| 3 | The display stays longest on 106 | α cleavage: what broke off, and where it was |
| 4 | A fogged mirror is drawn on from the other side | ¹H NMR: CH₃ next to CH, and a ring with one group |
| 5 | The elevator lets out into the same hall, reversed, and every spectrum repeats | Enantiomers have the same IR, mass and NMR spectra; polarized light tells them apart |
| 6 | A registration card with a blank line | Four compounds with the same formula, each ruled out by a different clue |

The spectrum is recorded on screen as the student goes. Each end screen lists what was real and what was fiction, with the source of the data.

## Controls

| To do this | Computer | Phone |
| --- | --- | --- |
| Walk, or step back | Hold W, or S | Tap Walk (tap again to stop) |
| Look around | Drag, or the left and right arrow keys | Drag |
| Take a reading | Hold the frame on what the tape points out | The same |
| Skip to the next reading | F | Tap Fast-forward |
| Pause | Esc | Tap Pause |

## Options

- **Lights-on mode:** brighter, less fog, and none of the jumps. The story and the chemistry are the same.
- **Reduced motion:** no camera sway or tape noise.
- **Graphics:** Auto measures the device when the page opens and picks a level. Ultra, High, Medium and Low can also be chosen by hand, on the title screen or from Pause.
- The sounds that matter have captions.

## Status

There is no completion code yet, and nothing the student does is recorded or sent anywhere.

The infrared rows follow typical band positions, not recorded spectra. The mass spectra and NMR shifts are published data; the sources are in `chem.js`, `chem2.js`, `chem3.js` and `chem4.js`. In Tape 2, the heights of the ¹³C lines are illustrative. In Tape 3, the four ¹³C shifts are rounded, typical values, and the O–H signal was moved from about 1.5 ppm, where it overlaps the CH₂ signal, to 1.80 ppm. The end screen tells the student both. In Tape 4, the two mass spectra are the published ones for the S and R forms, measured separately; the gap between the two N–H bands is drawn cleaner than it would be in a real sample.

## Files

| File | What is in it |
| --- | --- |
| `index.html` | The page, its text and its styles |
| `game.js` | The engine: controls, questions, scares and the spectrum recorder, plus Tape 1's story |
| `tape2.js`, `tape3.js`, `tape4.js` | The stories of Tapes 2, 3 and 4 |
| `chem.js`, `chem2.js`, `chem3.js`, `chem4.js` | All of the chemistry, one file per tape: rows, spectra, questions, feedback and the molecule |
| `scene.js` | The figure, the fog and the picture |
| `lot.js`, `cars.js` | Tape 1's parking lot and building, and the cars |
| `road.js` | Tape 2's road, woods, weigh station, phones and trailer |
| `pier.js` | Tape 3's sea, pier, depth gauge, buoys and prints |
| `hall.js` | Tape 4's hallway, mirrors, elevator and television |
| `shaders.js` | Lamp light, fog, wet asphalt and the camcorder look |
| `audio.js` | All of the sound, made in the browser |

There is no build step: edit a file and reload. The pages load [three.js](https://threejs.org) 0.187.0 (MIT license) from jsDelivr, so playing needs an internet connection. To try it on your own computer, serve the folder with a small web server, because browsers will not load the scripts from a double-clicked file.
