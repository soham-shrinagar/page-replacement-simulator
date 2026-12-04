import { algorithms } from "./algorithms.js";
import { parseFrameCount, parseReferenceString } from "./validation.js";

const example = [7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2];
const elements = {
  form: document.querySelector("#simulator-form"),
  reference: document.querySelector("#reference-input"),
  frameCount: document.querySelector("#frame-count"),
  frameLabel: document.querySelector("#frame-label"),
  summary: document.querySelector("#summary-cards"),
  insight: document.querySelector("#comparison-insight"),
  caption: document.querySelector("#run-caption"),
  tabs: document.querySelector("#algorithm-tabs"),
  playback: document.querySelector("#playback-content"),
  timeline: document.querySelector("#timeline"),
  timelinePosition: document.querySelector("#timeline-position"),
  counter: document.querySelector("#step-counter"),
  frames: document.querySelector("#frame-stack"),
  explanation: document.querySelector("#step-explanation"),
  previous: document.querySelector("#previous-step"),
  next: document.querySelector("#next-step"),
  play: document.querySelector("#play-pause"),
  playIcon: document.querySelector("#play-icon"),
  playLabel: document.querySelector("#play-label"),
};

let reference = example;
let frameCount = 3;
let results = [];
let activeAlgorithm = "FIFO";
let stepIndex = 0;
let playTimer = null;

const algorithmInfo = new Map(algorithms.map((item) => [item.id, item]));
const formatRatio = (value) => `${(value * 100).toFixed(0)}%`;

function stopPlayback() {
  if (playTimer !== null) window.clearInterval(playTimer);
  playTimer = null;
  elements.playIcon.textContent = "▶";
  elements.playLabel.textContent = "Play";
  elements.play.setAttribute("aria-label", "Play simulation");
}

function getActiveResult() {
  return results.find((result) => result.algorithm === activeAlgorithm) ?? results[0];
}

function renderSummary() {
  const bestFaultCount = Math.min(...results.map((result) => result.faultCount));
  elements.summary.innerHTML = results.map((result) => {
    const ratio = result.hitCount / reference.length;
    const best = result.faultCount === bestFaultCount;
    return `<tr class="${best ? "best-result" : ""}">
      <th scope="row">${result.algorithm}${best ? '<span class="best-tag">Best</span>' : ""}<small>${algorithmInfo.get(result.algorithm).label}</small></th>
      <td>${result.faultCount}</td><td>${result.hitCount}</td><td>${formatRatio(ratio)}</td>
    </tr>`;
  }).join("");

  const winners = results.filter((result) => result.faultCount === bestFaultCount).map((result) => result.algorithm);
  const winnerText = winners.length < 3
    ? winners.join(" and ")
    : `${winners.slice(0, -1).join(", ")}, and ${winners.at(-1)}`;
  const bestRate = formatRatio((reference.length - bestFaultCount) / reference.length);
  elements.insight.innerHTML = `<strong>${winnerText}</strong> ${winners.length === 1 ? "had" : "each had"} the fewest faults (${bestFaultCount}) and a ${bestRate} hit rate.`;
}

function renderTabs() {
  elements.tabs.innerHTML = results.map((result) => `<button class="algorithm-tab" type="button" role="tab" id="tab-${result.algorithm}" aria-controls="playback-content" aria-selected="${result.algorithm === activeAlgorithm}" tabindex="${result.algorithm === activeAlgorithm ? "0" : "-1"}" data-algorithm="${result.algorithm}">${result.algorithm}</button>`).join("");
  elements.playback.setAttribute("aria-labelledby", `tab-${activeAlgorithm}`);
  elements.tabs.querySelectorAll("[data-algorithm]").forEach((button) => {
    button.addEventListener("click", () => {
      stopPlayback();
      activeAlgorithm = button.dataset.algorithm;
      renderTabs();
      document.querySelector(`#tab-${activeAlgorithm}`)?.focus();
      renderTimeline(getActiveResult());
      renderPlayback();
    });
  });
  elements.tabs.onkeydown = (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    const tabs = [...elements.tabs.querySelectorAll("[data-algorithm]")];
    const selectedIndex = tabs.findIndex((button) => button.dataset.algorithm === activeAlgorithm);
    const direction = event.key === "ArrowRight" ? 1 : -1;
    const nextTab = tabs[(selectedIndex + direction + tabs.length) % tabs.length];
    event.preventDefault();
    nextTab.focus();
    nextTab.click();
  };
}

function keepTimelineStepVisible() {
  const current = elements.timeline.querySelector(".current");
  if (!current) return;
  const timelineRect = elements.timeline.getBoundingClientRect();
  const currentRect = current.getBoundingClientRect();
  if (currentRect.left < timelineRect.left) {
    elements.timeline.scrollLeft -= timelineRect.left - currentRect.left;
  } else if (currentRect.right > timelineRect.right) {
    elements.timeline.scrollLeft += currentRect.right - timelineRect.right;
  }
}

function renderTimeline(result) {
  elements.timeline.innerHTML = result.history.map((step, index) => `<button type="button" class="timeline-step ${step.result} ${index === stepIndex ? "current" : ""}" data-step="${index}" aria-label="Request ${index + 1}: page ${step.page}, ${step.result}${step.replaced !== null ? `, replaced ${step.replaced}` : ""}" aria-current="${index === stepIndex ? "step" : "false"}">${step.page}</button>`).join("");
  elements.timeline.querySelectorAll("[data-step]").forEach((button) => {
    button.addEventListener("click", () => {
      stopPlayback();
      stepIndex = Number(button.dataset.step);
      renderPlayback();
    });
  });
}

function renderFrames(step) {
  const framePages = Array.from({ length: frameCount }, (_, index) => step.frames[index] ?? null);
  const activeFrame = step.frames.indexOf(step.page);
  elements.frames.innerHTML = framePages.map((page, index) => {
    const isEmpty = page === null;
    const isCurrent = index === activeFrame;
    const marker = isEmpty ? "Empty" : isCurrent ? (step.result === "fault" ? "Loaded" : "Requested") : "In memory";
    return `<div class="frame-slot ${isEmpty ? "frame-empty" : ""} ${isCurrent && step.result === "fault" ? "frame-current" : ""} ${isCurrent && step.result === "hit" ? "frame-hit" : ""} ${isCurrent && step.replaced !== null ? "frame-replaced" : ""}">
      <span class="frame-id">Frame ${index + 1}</span><span class="frame-page">${isEmpty ? "—" : page}</span><span class="frame-mark">${marker}</span>
    </div>`;
  }).join("");
}

function renderPlayback() {
  const result = getActiveResult();
  if (!result) return;
  stepIndex = Math.min(stepIndex, result.history.length - 1);
  const step = result.history[stepIndex];
  const requestNumber = stepIndex + 1;
  elements.counter.textContent = `Step ${requestNumber} of ${reference.length}`;
  elements.timelinePosition.textContent = `Request ${requestNumber} of ${reference.length}`;
  elements.frameLabel.textContent = `${frameCount} ${frameCount === 1 ? "frame" : "frames"}`;
  elements.previous.disabled = stepIndex === 0;
  elements.next.disabled = stepIndex === reference.length - 1;
  elements.timeline.querySelectorAll(".timeline-step").forEach((button, index) => {
    button.classList.toggle("current", index === stepIndex);
    button.setAttribute("aria-current", index === stepIndex ? "step" : "false");
  });
  keepTimelineStepVisible();

  renderFrames(step);
  elements.explanation.innerHTML = `<span class="result-badge ${step.result}">${step.result === "fault" ? "PAGE FAULT" : "HIT"}</span><span>${step.explanation}</span>`;
}

function runSimulation(nextReference, nextFrameCount, selected) {
  stopPlayback();
  reference = nextReference;
  frameCount = nextFrameCount;
  results = algorithms.filter((item) => selected.includes(item.id)).map((item) => item.run(reference, frameCount));
  if (!selected.includes(activeAlgorithm)) activeAlgorithm = selected[0];
  stepIndex = 0;
  elements.caption.textContent = `${reference.length} requests · ${frameCount} ${frameCount === 1 ? "frame" : "frames"}`;
  renderSummary();
  renderTabs();
  renderTimeline(getActiveResult());
  renderPlayback();
}

elements.form.addEventListener("submit", (event) => {
  event.preventDefault();
  document.querySelector("#reference-error").textContent = "";
  document.querySelector("#frame-error").textContent = "";
  document.querySelector("#algorithm-error").textContent = "";
  let nextReference;
  let nextFrameCount;
  try { nextReference = parseReferenceString(elements.reference.value); }
  catch (error) { document.querySelector("#reference-error").textContent = error.message; }
  try { nextFrameCount = parseFrameCount(elements.frameCount.value); }
  catch (error) { document.querySelector("#frame-error").textContent = error.message; }
  const selected = [...document.querySelectorAll('input[name="algorithm"]:checked')].map((input) => input.value);
  if (selected.length === 0) document.querySelector("#algorithm-error").textContent = "Select at least one algorithm to compare.";
  if (!nextReference || !nextFrameCount || selected.length === 0) return;
  runSimulation(nextReference, nextFrameCount, selected);
});

document.querySelector("#example-button").addEventListener("click", () => {
  elements.reference.value = example.join(", ");
  elements.frameCount.value = "3";
  document.querySelector("#reference-error").textContent = "";
  document.querySelector("#frame-error").textContent = "";
});

document.querySelector("#decrease-frames").addEventListener("click", () => {
  elements.frameCount.value = String(Math.max(1, Number(elements.frameCount.value || 1) - 1));
});
document.querySelector("#increase-frames").addEventListener("click", () => {
  elements.frameCount.value = String(Math.min(12, Number(elements.frameCount.value || 0) + 1));
});

elements.previous.addEventListener("click", () => {
  stopPlayback();
  stepIndex = Math.max(0, stepIndex - 1);
  renderPlayback();
});
elements.next.addEventListener("click", () => {
  stopPlayback();
  stepIndex = Math.min(reference.length - 1, stepIndex + 1);
  renderPlayback();
});
elements.play.addEventListener("click", () => {
  if (playTimer !== null) {
    stopPlayback();
    return;
  }
  if (stepIndex >= reference.length - 1) stepIndex = -1;
  elements.playIcon.textContent = "Ⅱ";
  elements.playLabel.textContent = "Pause";
  elements.play.setAttribute("aria-label", "Pause simulation");
  playTimer = window.setInterval(() => {
    if (stepIndex >= reference.length - 1) {
      stopPlayback();
      return;
    }
    stepIndex += 1;
    renderPlayback();
    if (stepIndex >= reference.length - 1) stopPlayback();
  }, 850);
});

runSimulation(example, frameCount, algorithms.map((item) => item.id));
