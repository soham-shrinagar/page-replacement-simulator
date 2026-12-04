const cloneFrames = (frames) => frames.map((page) => page);

function createSnapshot({ index, page, frames, result, replaced, faultCount, hitCount, explanation }) {
  return {
    index,
    page,
    frames: cloneFrames(frames),
    result,
    replaced,
    faultCount,
    hitCount,
    explanation,
  };
}

function simulate(referenceString, frameCount, strategy) {
  const frames = [];
  const history = [];
  let faultCount = 0;
  let hitCount = 0;

  referenceString.forEach((page, index) => {
    const residentIndex = frames.indexOf(page);
    if (residentIndex !== -1) {
      hitCount += 1;
      strategy.onHit?.(page, index, frames);
      history.push(createSnapshot({
        index, page, frames, result: "hit", replaced: null, faultCount, hitCount,
        explanation: `${page} is already in memory.`,
      }));
      return;
    }

    faultCount += 1;
    let replaced = null;
    if (frames.length < frameCount) {
      frames.push(page);
    } else {
      const victimIndex = strategy.chooseVictim(frames, index, referenceString);
      replaced = frames[victimIndex];
      frames[victimIndex] = page;
    }
    strategy.onLoad?.(page, index, frames);

    history.push(createSnapshot({
      index, page, frames, result: "fault", replaced, faultCount, hitCount,
      explanation: replaced === null
        ? `Loaded ${page} into an empty frame.`
        : `Loaded ${page}, replacing ${replaced}. ${strategy.reason?.(replaced, index, referenceString) ?? ""}`.trim(),
    }));
  });

  return { algorithm: strategy.name, history, faultCount, hitCount };
}

export function simulateFIFO(referenceString, frameCount) {
  let nextVictim = 0;
  return simulate(referenceString, frameCount, {
    name: "FIFO",
    chooseVictim(frames) {
      const victim = nextVictim;
      nextVictim = (nextVictim + 1) % frames.length;
      return victim;
    },
    reason: (page) => `It was the earliest page loaded among those still in memory.`,
  });
}

export function simulateLRU(referenceString, frameCount) {
  const lastUsed = new Map();
  return simulate(referenceString, frameCount, {
    name: "LRU",
    onHit(page, index) {
      lastUsed.set(page, index);
    },
    onLoad(page, index) {
      lastUsed.set(page, index);
    },
    chooseVictim(frames, index) {
      let victimIndex = 0;
      for (let frameIndex = 1; frameIndex < frames.length; frameIndex += 1) {
        if ((lastUsed.get(frames[frameIndex]) ?? -1) < (lastUsed.get(frames[victimIndex]) ?? -1)) {
          victimIndex = frameIndex;
        }
      }
      return victimIndex;
    },
    reason: (page, index, reference) => {
      const previous = reference.slice(0, index).lastIndexOf(page);
      return previous === -1
        ? `${page} had not been requested since it was loaded.`
        : `${page} was the page used least recently.`;
    },
  });
}

export function simulateOptimal(referenceString, frameCount) {
  return simulate(referenceString, frameCount, {
    name: "Optimal",
    chooseVictim(frames, index, reference) {
      let victimIndex = 0;
      let farthestNextUse = -1;
      frames.forEach((page, frameIndex) => {
        const nextUse = reference.indexOf(page, index + 1);
        if (nextUse === -1) {
          victimIndex = frameIndex;
          farthestNextUse = Number.POSITIVE_INFINITY;
        } else if (nextUse > farthestNextUse) {
          victimIndex = frameIndex;
          farthestNextUse = nextUse;
        }
      });
      return victimIndex;
    },
    reason: (page, index, reference) => reference.indexOf(page, index + 1) === -1
      ? `${page} is never requested again.`
      : `${page} is needed later than the other pages in memory.`,
  });
}

export function simulateSecondChance(referenceString, frameCount) {
  const recentlyUsed = new Map();
  let hand = 0;

  return simulate(referenceString, frameCount, {
    name: "Second-Chance",
    onHit(page) {
      recentlyUsed.set(page, true);
    },
    onLoad(page) {
      recentlyUsed.set(page, true);
    },
    chooseVictim(frames) {
      while (recentlyUsed.get(frames[hand]) === true) {
        recentlyUsed.set(frames[hand], false);
        hand = (hand + 1) % frames.length;
      }
      const victimIndex = hand;
      hand = (hand + 1) % frames.length;
      return victimIndex;
    },
    reason: (page) => `${page}'s recent-use bit was clear when the clock hand reached it.`,
  });
}

export function simulateMRU(referenceString, frameCount) {
  const lastUsed = new Map();
  return simulate(referenceString, frameCount, {
    name: "MRU",
    onHit(page, index) {
      lastUsed.set(page, index);
    },
    onLoad(page, index) {
      lastUsed.set(page, index);
    },
    chooseVictim(frames) {
      let victimIndex = 0;
      for (let frameIndex = 1; frameIndex < frames.length; frameIndex += 1) {
        if ((lastUsed.get(frames[frameIndex]) ?? -1) > (lastUsed.get(frames[victimIndex]) ?? -1)) {
          victimIndex = frameIndex;
        }
      }
      return victimIndex;
    },
    reason: (page) => `${page} was the most recently used page in memory.`,
  });
}

export const algorithms = [
  { id: "FIFO", label: "First in, first out", run: simulateFIFO },
  { id: "LRU", label: "Least recently used", run: simulateLRU },
  { id: "Optimal", label: "Optimal (future-aware)", run: simulateOptimal },
  { id: "Second-Chance", label: "Second-Chance (Clock)", run: simulateSecondChance },
  { id: "MRU", label: "Most recently used", run: simulateMRU },
];
