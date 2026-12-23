# Row 1710

A first-person horror game about spectroscopy for CHM 2211, Organic Chemistry II. It takes about 6 minutes and runs in a web browser, on a computer or a phone.

**Play:** https://neogio73.github.io/CHM2211/row-1710/

It is 4:12 AM. The student came in early to finish an unknown, and is filming a foggy campus parking lot on an old camcorder. The lamps are going out one row at a time, and the rows are numbered in cm⁻¹. Something in the fog is absorbing them. The student reads its spectra and gives it a name.

There is no death and no gore. A wrong answer rewinds the tape, explains why it was wrong, and brings the thing closer.

## What the student does

| Stop | In the game | The chemistry |
| --- | --- | --- |
| 1 | A run of lamp rows dims slowly together | A broad infrared band |
| 2 | One row goes all the way out | A strong, sharp infrared band |
| 3 | A floodlight throws two shadows of one thing | The molecular ion and its isotope peak |
| 4 | It knocks on the lobby glass, and each knock leaves a line | ¹H NMR: shift, splitting (n + 1) and area |
| 5 | A report form with four names | Each spectrum rules one of them out |

The spectrum is recorded on screen as the student goes. The end screen lists what was real and what was fiction, with the source of the data.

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

First tape. There is no completion code yet, and nothing the student does is recorded or sent anywhere.

The infrared rows follow typical band positions, not a recorded spectrum. The mass spectrum and ¹H NMR values are published data.

## Files

| File | What is in it |
| --- | --- |
| `index.html` | The page, its text and its styles |
| `game.js` | The story, controls, questions, scares and the spectrum recorder |
| `chem.js` | All of the chemistry: rows, spectra, questions, feedback and the molecule |
| `scene.js`, `cars.js` | The lot, the building, the cars and the figure |
| `shaders.js` | Lamp light, fog, wet asphalt and the camcorder look |
| `audio.js` | All of the sound, made in the browser |

There is no build step: edit a file and reload. The pages load [three.js](https://threejs.org) 0.187.0 (MIT license) from jsDelivr, so playing needs an internet connection. To try it on your own computer, serve the folder with a small web server, because browsers will not load the scripts from a double-clicked file.
