# Arpan Kailash Gupta — portfolio

[Visit my portfolio](https://arpan130781.github.io/) to explore my electrical engineering projects and my internship at Invariance Automation. The homepage opens with three projects, followed by Experience, About, Arcade and Contact. **View all (6)** reveals the full set of projects and filters. The site runs as static files on GitHub Pages with no build step.

## Publish or update

1. Clone the repository and keep the assets, scripts, stylesheets and seven HTML files together in the root directory.
2. Preview locally. Run `node tests/arcade.cjs` to check sensor faults, power limits, all three flight courses and ten runs of each real-time game. Node is only needed for the tests.
3. Commit your changes and push to `main`. For the existing site, wait for the Pages workflow to finish.
4. For a new site, open **Settings → Pages**. Select **Deploy from a branch**, **main** and **/(root)**. Save and wait for the deployment to finish.
5. Open the URL shown under Pages. Try **Demo**, follow **View project** and check that **All projects** returns to the full list. Test the theme switch and the four activities in Arcade.

[GitHub Pages documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Preview and edit

Open `index.html` in your browser. For a local server, run `python3 -m http.server 8000 --bind 127.0.0.1` in this directory and open http://127.0.0.1:8000. Clipboard access depends on browser permissions.

- Edit `index.html` for the biography, project summaries, work experience and contact links.
- Each `project-*.html` contains a beginner guide with architecture, worked examples, limitations, future ideas and source links.
- `instruments.js` implements the keyboard, Web Audio and the six experiments. Each experiment uses the same model on both pages, selected with the lab’s `data-model` attribute.
- `styles.css` controls type, layout, plots and theme colors. Google Fonts has local fallbacks.
- `script.js` handles the project list, demo dialogs, arcade panels, email copying and the footer year. `theme.js` follows the system theme until the visitor chooses one. It saves that choice locally when storage is available.

## Trying the instruments

Open **Arcade → Synth** and select **Play exercise** to hear the sargam exercise. Play the white keys with A S D F G H J K or click any key. Sa is set to C4. To play the exercise back, press A S D, S D F, D F G. The notes light up as you go. The three-phase view shows three sine waves 120 degrees apart and plays one sine tone. Pause the trace to inspect its shape. Reduced motion starts the trace paused. Audio only starts on request.

| Project | Experiment | Simplification |
| --- | --- | --- |
| CAN motion control | Adjust the feeder and speed, then send a frame. | Shows one feeder command with slowed-down delivery and illustrative PWM. No device is connected. |
| ChronosRT | Increase heat at 60 seconds and compare the three sensor modes. | A first-order thermal model starts at 35 °C with a 50 W load, 25 °C ambient and 90 W maximum cooling. A PI controller samples once per second. |
| Sensorless FOC | Bias sensor A, then reconstruct A from B and C. | Balanced sinusoidal currents with two healthy sensors. Only the reconstruction step is shown. |
| Predictive motor control | Change target angle and switching cost. | A single decision from state 100 with normalized vectors and a penalty for each changed inverter leg. |
| Secure smart charging | Compare meter-only scheduling with a trusted limit. | One time interval, a 25 kW meter error and 1 kW scheduling reserve on a 120 kW feeder. |
| REQUIEM | Compare the noisy melody and filtered output at different cutoffs. | A generated signal and two cascaded low-pass stages illustrate filtering. The speech model is not loaded. |

The plots are teaching examples. Repository results in the guides are attributed to their sources. The browser does not rerun firmware, RTL, MATLAB or trained models. Content is edited by hand. The CV, private credentials and phone number are not bundled.


## Artwork and project figures

The city is a fictional pixel-art interpretation of Mumbai. The two map illustrations, `worli-day.webp` and `worli-night.webp`, use the same landmarks so the day and night views can crossfade. The six `cover-*.webp` images are AI-generated illustrations. The engineering results and their sources are in the individual project guides. The arcade uses a local copy of [Jersey 10](https://github.com/google/fonts/tree/main/ofl/jersey10) under the SIL Open Font License in `OFL.txt`. The board sketch is an overview of the test setup. The two plots in the project guides are originals from my public simulations.

- [ChronosRT · E34 frozen sensor monitor](https://github.com/arpan130781/ChronosRT/blob/main/results/plots/fig31_frozen_sensor_monitor.png)
- [Sensorless FOC · phase A offset](https://github.com/arpan130781/Sensorless_FOC_Fault_Tolerant_Observer_for_Motors/blob/main/docs/figures/test_graph_offset_a.png)


## Arcade

Browse the games under **Arcade** just above Contact. Select **City map** to explore Mumbai. Click a building, swipe the map on mobile or use the arrow keys while the map has focus. The ringed planet plays the sargam exercise. Each project guide also links to its game and practice puzzle after the technical sections.

| Game | Objective | Keyboard |
| --- | --- | --- |
| [CAN Runner](https://arpan130781.github.io/#play-0) | Match packet IDs at 12 gates and dodge interference. | Left and right arrows |
| [Heatwave](https://arpan130781.github.io/#play-1) | Keep the enclosure close to 35 °C through sensor failures. | Left and right arrows, B for backup |
| [Phase Chase](https://arpan130781.github.io/#play-2) | Track the moving target through reversals and dropouts. | Hold left or right |
| [Vector Pilot](https://arpan130781.github.io/#play-3) | Collect cells and dock with zero drift on three courses. | 1–6 thrust, 0 coast, Space to move, R to reset a course |
| [Grid Rush](https://arpan130781.github.io/#play-4) | Charge departing cars without overloading the feeder. | 1–3 select bays, V verifies the meter |
| [Signal Club](https://arpan130781.github.io/#play-5) | Play the melody as the tempo rises and let the noise pass. | D F J K |
| [Seaside Hoops](https://arpan130781.github.io/#play-6) | Make five baskets in ten shots on the waterfront court. | Left and right for angle, up and down for power, Space to shoot |

All games include on-screen controls. Press P to pause or resume and Escape to close. Six games support Relaxed, Normal and Turbo speeds. Vector Pilot is turn-based. Best scores, cleared games, sound and speed are saved locally when storage is available. The arcade models use simplified rules to explain one idea per project.

`engine.js` implements the rules at 120 simulation steps per second. `sprites.js` draws the scenes. `play.js` manages controls, sound, previews, game state and scores. `city.js` handles map navigation and ambient motion. `world.css` styles the city, day and night transitions, and arcade.

## Practice puzzles

Select a note under **Arcade → Puzzles** or open **Practice puzzle** from a game. Each project has three untimed rounds, hints, feedback and a replay option. Completed rounds are saved in the current browser under `arpan.games.1` when local storage is available. No account or server is involved.

The six games cover byte order, single-step cooling, phase-current reconstruction, inverter switching costs, charger allocation and audio mixing. The models simplify each decision for teaching. The final audio puzzle uses a note and a hum on one shared channel to demonstrate why filtering can affect both. Finishing the six games unlocks a short synthesizer tune.

`games.js` holds the game rules, audio, progression and dialogs. `motion.js` controls section entrances, click feedback and reading progress. `arcade.css` styles them. The site respects the system reduced-motion setting.
