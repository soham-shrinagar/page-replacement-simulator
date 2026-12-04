# Pagewise

Pagewise is a browser based operating systems lab for exploring FIFO, LRU, and Optimal page replacement. Enter a page reference string and a frame count, compare page faults and hits, then walk through each request in memory.

## Run locally

The app uses plain HTML, CSS, and JavaScript modules. It has no build step or third party runtime dependencies. Serve the project folder with Python 3:

```bash
python -m http.server 8000
```

Then open <http://localhost:8000> in a browser.

## Use the simulator

1. Enter page numbers separated by commas or spaces. Page numbers must be non-negative whole numbers; page `0` is valid.
2. Choose from 1 to 12 memory frames.
3. Select one or more replacement algorithms.
4. Select **Run simulation** to compare results.
5. Use the algorithm tabs and timeline, or the previous, play, and next controls to inspect each request.

The input accepts up to 100 page requests. A hit means the page is resident in a frame. A page fault means it must be loaded. When memory is full, each algorithm chooses a victim:

- **FIFO** evicts the resident page loaded earliest.
- **LRU** evicts the resident page used least recently.
- **Optimal** evicts the page whose next use is farthest away. It can look into the reference string's future, so it is a theoretical benchmark rather than a practical operating system policy.

## Project structure

- `src/algorithms.js` contains the simulation engine and per-request frame snapshots.
- `src/validation.js` parses and validates user inputs.
- `src/app.js` renders the UI, comparison, and playback controls.
- `styles.css` contains the responsive layout and visual states.
- `src/algorithms.test.js` checks known algorithm outcomes and input edge cases.

## Verify the simulation

Run the built-in Node.js checks:

```bash
npm test
```
