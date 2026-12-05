# Pagewise

Pagewise is a browser based operating systems lab for exploring FIFO, LRU, Optimal, Second-Chance (Clock), and MRU page replacement. Enter a page reference string and a frame count, compare page faults and hits, then walk through each request in memory.

## Run locally

The app uses plain HTML, CSS, and JavaScript modules. It has no build step or third party runtime dependencies. Node.js is used only to serve the files locally so the browser can load JavaScript modules over HTTP. Start the server with:

```bash
npm start
```

Then open <http://127.0.0.1:8000> in a browser. Press `Ctrl+C` in the terminal to stop the server. To choose a different port, set the `PORT` environment variable before starting it.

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
- **Second-Chance (Clock)** follows FIFO order but skips pages whose recent-use bit is set once before evicting one.
- **MRU** evicts the resident page used most recently. It is a simple contrast with LRU.

## Project structure

- `src/algorithms.js` contains the simulation engine and per-request frame snapshots.
- `src/validation.js` parses and validates user inputs.
- `src/app.js` renders the UI, comparison, and playback controls.
- `styles.css` contains the responsive layout and visual states.
- `src/algorithms.test.js` checks known algorithm outcomes and input edge cases.
- `scripts/server.js` serves only the app's HTML, CSS, and JavaScript files on your local computer.

## How one run works

1. The browser reads the page list, frame count, and checked algorithms from the form.
2. `src/validation.js` checks the values and turns the page list into numbers.
3. `src/app.js` calls each selected algorithm in `src/algorithms.js`.
4. Each algorithm processes the page requests in order and records what happened after every request.
5. `src/app.js` shows the totals, the current pages in memory, and the explanation for the selected step.

The page list is the order in which a program asks for pages. A frame is one place in memory that can hold one page. The simulator does not change your computer's memory; it models these choices in the browser.

## Verify the simulation

Run the built-in Node.js checks:

```bash
npm test
```
