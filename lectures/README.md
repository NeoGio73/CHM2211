# Interactive lecture slides

Web slides for Organic Chemistry 2 (CHM 2211), with live labs and anonymous in-class voting built in. They run in any browser, with nothing to install.

| Chapter | Slides | Reading view |
| --- | --- | --- |
| 12. Mass Spectrometry and Infrared Spectroscopy | [Present](https://neogio73.github.io/CHM2211/lectures/ch12/) | [Read](https://neogio73.github.io/CHM2211/lectures/ch12/?view=read) |
| 13. Nuclear Magnetic Resonance Spectroscopy | [Present](https://neogio73.github.io/CHM2211/lectures/ch13/) | [Read](https://neogio73.github.io/CHM2211/lectures/ch13/?view=read) |
| 14. Conjugated Compounds and Ultraviolet Spectroscopy | [Present](https://neogio73.github.io/CHM2211/lectures/ch14/) | [Read](https://neogio73.github.io/CHM2211/lectures/ch14/?view=read) |

Students vote at [neogio73.github.io/CHM2211/vote](https://neogio73.github.io/CHM2211/vote/).

## Running a class

- **Move:** a clicker, the arrow keys, or Page Up and Page Down. Next reveals one step at a time.
- **Colors:** white slides are for notes, bright blue slides are votes, dark blue slides are live labs.
- **The line across the top** shows where you are. Lines point up for the first half of a chapter (mass spectrometry, ¹H NMR, or diene reactions) and down for the second half (infrared, ¹³C NMR, or ultraviolet light).
- **Votes:** the split stays hidden until you press Next or Show results. Press Vote again after students talk to a neighbor, and both votes are shown together. Without phones, press Count hands.
- **Class code:** opening the slides makes a new code, so every class starts from zero votes. Refreshing the page keeps the code. If the slides stay open between two classes, choose **Voting setup**, then **New class code**.
- **Notes** opens a second window with teaching notes and answers. **Print** gives one slide to a page, with room to write.

## Turning on phone votes (once)

These slides use the same voting system as the CHM 1045 slides, and one free Google Firebase Realtime Database can serve both courses. The free plan allows 100 phones at a time.

1. Go to [console.firebase.google.com](https://console.firebase.google.com), sign in with a Google account, and create a project. Google Analytics is not needed.
2. Open **Realtime Database** and choose **Create database**. Pick a United States location and start in **locked mode**.
3. Open the **Rules** tab. Replace everything there with the contents of [`firebase-rules.json`](firebase-rules.json).
4. In the rules, change `PUT-YOUR-PRESENTER-KEY-HERE` to a password of your own, then choose **Publish**. Keep this key private. It must never be saved in this repository.
5. Copy the database address from the **Data** tab. It looks like `https://your-project-default-rtdb.firebaseio.com`. Put it in [`config.js`](config.js) as `db`. The address is not a secret.
6. In the slides, choose **Voting setup**, type the presenter key, and choose **Save and test**.

Each classroom computer needs step 6 once. Or bookmark `.../lectures/ch12/#key=YOURKEY` in your own browser: opening it stores the key and removes it from the address bar.

## What a vote contains

A random ID made by the phone and a number from 1 to 4. No name, email, account or grade.

## Editing the slides

Each chapter is built from its own file, `source/ch12.js`, `source/ch13.js` or `source/ch14.js`. After an edit, run `node lectures/source/build.js`. Structures come from `source/molecules.py` (RDKit), which checks each one against its formula and mass. The 3D shapes in Chapter 14 come from `source/path14.py`.

## Where the pictures and numbers come from

### Chapter 12

- **Mass spectra** are simplified: main peaks only, with approximate heights. The peaks of 2-butanone, 2-pentanol, 3-hexanol and propylamine follow electron-impact spectra listed by PubChem (MassBank of North America, HMDB). The others show the peaks named in the textbook.
- **Infrared spectra** are drawn from the typical band positions in the textbook's Table 12.1. They are not measured spectra.
- **Moving molecules** use vibrations computed with B3LYP/6-31G*, scaled by 0.9614, from the author's [Organic Chemistry Live Figures](https://github.com/NeoGio73/orgo-live-figures).
- **Computed in the page:** ion paths in the magnet (3000 V, 30 cm radius), flight times (20 kV, 1 m), isotope patterns, exact masses, peak widths, and the ball-and-spring wavenumber. The spring strengths were chosen to land on typical textbook positions.

### Chapter 13

- **Proton spectra** are computed in the page from chemical shifts and coupling constants, by solving the spin Hamiltonian for each group of coupled hydrogens (`assets/nmr.js`). Leaning and overlap at low field come from the calculation. Shifts and J values are the textbook's where it gives them, and typical literature values elsewhere. Crowded ring signals, such as those of cyclohexylmethanol, are drawn as broad humps.
- **Carbon spectra** are drawn as single lines at the textbook's shifts where it gives them, and at literature values elsewhere. Heights are typical, not measured.
- **The ring flip** follows a path computed with B3LYP/6-31G*, from the author's Organic Chemistry Live Figures. Its second half is the mirror image of the first. The line shape uses the two-site exchange equations with ΔH‡ = 45.2 kJ/mol and ΔS‡ = 11.7 J/(mol·K). Splitting is left out.
- **The noise lab** adds random noise to a ringing signal and does a real Fourier transform.
- **Mass spectra in the case files** follow electron-impact spectra listed by PubChem for methyl propanoate, 2-butanol and 1,3-dimethylbenzene. The one for ethyl 4-methylbenzoate shows the peaks expected from its structure. **Infrared spectra** are drawn from typical band positions.

### Chapter 14

- **The Diels–Alder path** of 1,3-butadiene and ethylene is the reaction path (intrinsic reaction coordinate) from the author's [Computed Mechanism Animations](https://github.com/NeoGio73/mechanism-animations) (doi:10.5281/zenodo.24798890, CC BY 4.0), computed with M06-2X/ma-def2-SVP in toluene. Every fifth frame is used. Energies start from the separated reactants. Coupled-cluster theory puts the top of the hill higher, near 97 kJ/mol.
- **The turn of 1,3-butadiene** and the **π orbital energies** were computed with B3LYP/6-31G*, from the author's Organic Chemistry Live Figures. The orbital shapes are Hückel orbitals, computed in the page.
- **The two flasks** use a small rate model. It is set to reproduce the textbook's 71:29 at 0 °C and 85:15 at 40 °C. The barrier for going back, 100 kJ/mol, is an assumed value, so the times are approximate.
- **Endo, exo and the anthracene product** are force-field shapes (MMFF94s).
- **Wavelengths** are the textbook's. Ethylene, near 170 nm, is a literature value. Ultraviolet spectra are drawn from the peak positions and are not recorded spectra.
- **Colors** are computed from published absorption bands, daylight and the 1931 color matching functions, as in the author's handout "Color from π bonds". The rubber lab is a drawing, not a simulation.

## Accessibility

Built to WCAG 2.1 Level AA. See [the accessibility page](https://neogio73.github.io/CHM2211/lectures/accessibility.html) for what was tested and what was not.

## Credits

Follows the order and terms of Chapters 12, 13 and 14 of John McMurry, *Organic Chemistry: A Tenth Edition* (OpenStax), free at <https://openstax.org/details/books/organic-chemistry>. The text, drawings and simulations here are original. Colors follow Daytona State College's published brand colors. This is the instructor's own course material, not an official college publication. Fonts: Open Sans, Archivo and Noto Sans Math (SIL Open Font License). QR codes: qrcode-generator by Kazuhiko Arase (MIT License).
