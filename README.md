# Arpan Kailash Gupta — portfolio

The homepage and six project guides run as static files on GitHub Pages. No build or package installation is needed.

## Publish or update

1. Open the `arpan130781.github.io` repository or create a public repository with that name. A separate project repository works too.
2. Extract the ZIP and upload the **contents** of `arpan-portfolio` at the repository root. Check that `index.html`, six `project-*.html` files, `styles.css`, `theme.js`, `script.js`, `instruments.js`, `games.js`, `motion.js`, `arcade.css`, `favicon.svg`, `mumbai.webp`, `bench.svg`, `chronos-frozen.png`, `foc-offset.png` and `.nojekyll` are together. Keep the filename capitalization unchanged.
3. Commit to `main`. For an existing Pages site that already publishes from this branch and folder, wait for deployment.
4. For a new site, open **Settings → Pages**. Select **Deploy from a branch**, **main** and **/(root)**. Save and wait for the deployment to finish.
5. Open the URL shown under Pages and try a note on the keyboard. Follow a project’s **Full guide** link and check that the simulation appears there too.

[GitHub Pages documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Preview and edit

Open `index.html` in your browser. For a local server, run `python3 -m http.server 8000 --bind 127.0.0.1` in this directory and open http://127.0.0.1:8000. Clipboard access depends on browser permissions.

- Edit `index.html` for the biography, project summaries, work experience and contact links.
- Each `project-*.html` contains a beginner guide with architecture, worked examples, limitations, future ideas and source links.
- `instruments.js` implements the keyboard, Web Audio and the six experiments. Each experiment uses the same model on both pages, selected with the lab’s `data-model` attribute.
- `styles.css` controls type, layout, plots and theme colors. Google Fonts has local fallbacks.
- `script.js` handles category filtering, email copying and the footer year. `theme.js` follows the system theme until the visitor chooses one. It saves that choice locally when storage is available.

## Trying the instruments

Select the planet to hear the sargam exercise. Play the white keys with A S D F G H J K or click any key. Sa is set to C4. To play the exercise back, press A S D, S D F, D F G. The notes light up as you go. The three-phase view shows three sine waves 120 degrees apart and plays one sine tone. Pause the trace to inspect its shape. Reduced motion starts the trace paused. Audio only starts on request.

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

The homepage uses a fictional illustration of the Mumbai skyline. The board sketch is an overview of the test setup. The two plots in the project guides are originals from my public simulations.

- [ChronosRT · E34 frozen sensor monitor](https://github.com/arpan130781/ChronosRT/blob/main/results/plots/fig31_frozen_sensor_monitor.png)
- [Sensorless FOC · phase A offset](https://github.com/arpan130781/Sensorless_FOC_Fault_Tolerant_Observer_for_Motors/blob/main/docs/figures/test_graph_offset_a.png)


## Project games

Select a note in the Projects section or press Play above any simulation. Each game has three untimed rounds, hints, feedback and a replay option. Completed rounds are saved in the current browser under `arpan.games.1` when local storage is available. No account or server is involved.

The six games cover byte order, single-step cooling, phase-current reconstruction, inverter switching costs, charger allocation and audio mixing. The models simplify each decision for teaching. The final audio puzzle uses a note and a hum on one shared channel to demonstrate why filtering can affect both. Finishing the six games unlocks a short synthesizer tune.

`games.js` holds the game rules, audio, progression and dialogs. `motion.js` controls section entrances, click feedback, reading progress and the basketball shot. `arcade.css` styles them. The site respects the system reduced-motion setting.
