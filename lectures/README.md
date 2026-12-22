# Interactive lecture slides

Web slides for Organic Chemistry 2 (CHM 2211), with live labs and anonymous in-class voting built in. They run in any browser, with nothing to install.

| Chapter | Slides | Reading view |
| --- | --- | --- |
| 12. Mass Spectrometry and Infrared Spectroscopy | [Present](https://neogio73.github.io/CHM2211/lectures/ch12/) | [Read](https://neogio73.github.io/CHM2211/lectures/ch12/?view=read) |

Students vote at [neogio73.github.io/CHM2211/vote](https://neogio73.github.io/CHM2211/vote/).

## Running a class

- **Move:** a clicker, the arrow keys, or Page Up and Page Down. Next reveals one step at a time.
- **Colors:** white slides are for notes, bright blue slides are votes, dark blue slides are live labs.
- **The line across the top** shows where you are. Mass spectrometry slides are peaks that point up. Infrared slides are bands that point down.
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

The page is built from `source/ch12.js`. After an edit, run `node lectures/source/build.js`. Structures come from `source/molecules.py` (RDKit), which checks each one against its formula and mass.

## Where the pictures and numbers come from

- **Mass spectra** are simplified: main peaks only, with approximate heights. The peaks of 2-butanone, 2-pentanol, 3-hexanol and propylamine follow electron-impact spectra listed by PubChem (MassBank of North America, HMDB). The others show the peaks named in the textbook.
- **Infrared spectra** are drawn from the typical band positions in the textbook's Table 12.1. They are not measured spectra.
- **Moving molecules** use vibrations computed with B3LYP/6-31G*, scaled by 0.9614, from the author's [Organic Chemistry Live Figures](https://github.com/NeoGio73/orgo-live-figures).
- **Computed in the page:** ion paths in the magnet (3000 V, 30 cm radius), flight times (20 kV, 1 m), isotope patterns, exact masses, peak widths, and the ball-and-spring wavenumber. The spring strengths were chosen to land on typical textbook positions.

## Accessibility

Built to WCAG 2.1 Level AA. See [the accessibility page](https://neogio73.github.io/CHM2211/lectures/accessibility.html) for what was tested and what was not.

## Credits

Follows the order and terms of Chapter 12 of John McMurry, *Organic Chemistry: A Tenth Edition* (OpenStax), free at <https://openstax.org/details/books/organic-chemistry>. The text, drawings and simulations here are original. Colors follow Daytona State College's published brand colors. This is the instructor's own course material, not an official college publication. Fonts: Open Sans, Archivo and Noto Sans Math (SIL Open Font License). QR codes: qrcode-generator by Kazuhiko Arase (MIT License).
