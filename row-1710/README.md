# Row 1710

A first-person horror game about spectroscopy for CHM 2211, Organic Chemistry II. It runs in a web browser, on a computer or a phone. There are two tapes so far.

**Play:** https://neogio73.github.io/CHM2211/row-1710/ (add `#tape2` to the address to open on Tape 2)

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

The infrared rows follow typical band positions, not recorded spectra. The mass spectra and NMR shifts are published data; the sources are in `chem.js` and `chem2.js`. In Tape 2, the heights of the ¹³C lines are illustrative.

## Files

| File | What is in it |
| --- | --- |
| `index.html` | The page, its text and its styles |
| `game.js` | The engine: controls, questions, scares and the spectrum recorder, plus Tape 1's story |
| `tape2.js` | Tape 2's story |
| `chem.js`, `chem2.js` | All of the chemistry, one file per tape: rows, spectra, questions, feedback and the molecule |
| `scene.js` | The figure, the fog and the picture |
| `lot.js`, `cars.js` | Tape 1's parking lot and building, and the cars |
| `road.js` | Tape 2's road, woods, weigh station, phones and trailer |
| `shaders.js` | Lamp light, fog, wet asphalt and the camcorder look |
| `audio.js` | All of the sound, made in the browser |

There is no build step: edit a file and reload. The pages load [three.js](https://threejs.org) 0.187.0 (MIT license) from jsDelivr, so playing needs an internet connection. To try it on your own computer, serve the folder with a small web server, because browsers will not load the scripts from a double-clicked file.
