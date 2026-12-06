# puppalamahanth-sys.github.io

Personal engineering portfolio and interactive browser lab built by **Mahanth** (Diploma in Electronics & Communication Engineering student). Built with pure **HTML, CSS, and JavaScript** using the HTML5 Canvas API, Web Audio API, and Progressive Web App (PWA) caching.

**Live Site:** [https://puppalamahanth-sys.github.io/](https://puppalamahanth-sys.github.io/)

---

## Flagship Engineering Labs

### 1. Signals & Oscilloscope Lab (`signals.html`)
- **Waveforms:** Sine, Square/PWM (10%–90% duty cycle), Triangle, Sawtooth, AM Modulated, and FM Modulated.
- **Oscilloscope Display:** Real-time HTML5 Canvas renderer with graticule grid, 0V reference line, Running/Freeze toggle, CH2 comparison trace, and PNG capture.
- **Web Audio Synthesis:** Real-time audio oscillator with live frequency/gain updates and AM/FM modulation.
- **Signal Explainer:** Plain-language ECE readout summarizing period ($T$), peak-to-peak voltage ($V_{pp}$), DC offset, RMS voltage, harmonic content, and noise impact.

### 2. Mathematics Lab Pro (`math.html`)
- **Algebra:** Quadratic solver ($ax^2 + bx + c = 0$ with discriminant $\Delta$, real/repeated/complex conjugate roots, vertex, and axis of symmetry) and linear equation solver ($mx + c = y$).
- **2×2 Systems & Bases:** Cramer's Rule solver for $2\times 2$ linear systems plus Decimal, Binary, Octal, and Hexadecimal base conversion.
- **Trigonometry:** Degrees/radians input, $\sin/\cos/\tan$ evaluation, quick angle presets, and live unit-circle canvas visualization.
- **Percentage, Ratio & Growth:** Percentage share/change, multi-part ratio splitter ($A:B:C$), and simple vs. compound growth.
- **Scientific & Combinatorics:** Expression evaluator keypad (`sqrt`, `sin`, `cos`, `tan`, `log10`, `ln`, `abs`, `pi`, `e`, powers) plus $n!$, $^nP_r$, and $^nC_r$.

---

## Small Projects (Utilities & Games)

- **Calculator (`calc.html`):** Responsive keypad calculator with physical keyboard support.
- **Task Manager (`todo.html`):** Lightweight browser to-do list backed by `localStorage`.
- **Highway Dash (`highway.html`):** Endless arcade traffic dodger with synthesized Web Audio sound effects.
- **Guess the Number (`game.html`):** 1–100 number guessing challenge with best-score tracking.
- **Rock Paper Scissors (`rps.html`):** Quick match against the CPU with live win/loss/tie counters.

---

## What I Learned

- **Oscilloscope Sampling & Canvas:** Converting continuous time-domain equations into discrete horizontal pixel steps across a scaled graticule while keeping 60 FPS animation smooth on mobile and desktop screens.
- **Web Audio API Safety:** Managing `AudioContext` startup on user interaction and ramping oscillator frequency and gain cleanly to prevent speaker clicks.
- **Math Edge-Case Handling:** Guarding against division by zero, singular $2\times 2$ matrices ($D = 0$), $\tan(90^\circ)$ asymptotes, and validating scientific expressions with an allowlist instead of raw `eval()`.

---

## Run Locally

Because the site registers a PWA service worker (`sw.js`), run it through a local static server rather than opening `file://` directly:

```bash
git clone [https://github.com/puppalamahanth-sys/puppalamahanth-sys.github.io.git](https://github.com/puppalamahanth-sys/puppalamahanth-sys.github.io.git)
cd puppalamahanth-sys.github.io
python3 -m http.server 8000
