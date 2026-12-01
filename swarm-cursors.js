(() => {
  const overlay = document.getElementById("swarm-overlay");
  // Build the introduction in smaller pieces so scrolling visibly continues
  // the same effect through its heading, copy, specs, and availability line.
  const overviewTargets = document.querySelectorAll(
    "#overview > .section-label, #overview .section-main > *, #overview .quick-spec > *"
  );
  overviewTargets.forEach((element, index) => {
    if (!element.hasAttribute("data-swarm-target")) {
      element.setAttribute("data-swarm-target", `overview-${index + 1}`);
    }
  });
  // Target direct content blocks in later sections to avoid nested hiding.
  document.querySelectorAll("main > section:not(.hero):not(#overview) > *, .site-footer > *").forEach((element, index) => {
    if (!element.hasAttribute("data-swarm-target")) {
      element.setAttribute("data-swarm-target", `scroll-${index + 1}`);
    }
  });
  const targets = Array.from(document.querySelectorAll("[data-swarm-target]"));
  if (!overlay || !targets.length) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducedMotion) return;

  const header = document.querySelector(".site-header");
  const cursorLayer = overlay.querySelector(".swarm-cursor-layer");
  const frameLayer = overlay.querySelector(".swarm-frame-layer");
  const statusText = document.getElementById("swarm-status-text");
  const progressText = document.getElementById("swarm-progress-text");
  const progressFill = document.getElementById("swarm-progress-fill");
  const progressTrack = overlay.querySelector('[role="progressbar"]');
  const skipButton = document.getElementById("swarm-skip");
  const agents = [
    { name: "Duy", color: "#a8baff" },
    { name: "UI", color: "#f0b86d" },
    { name: "Dev", color: "#f49ac2" },
    { name: "QA", color: "#7bd6ce" }
  ];
  const pending = [...targets];
  let builtCount = 0;
  let running = false;
  let rerunRequested = false;
  let complete = false;
  let isDoneState = false;
  let idleTimer;
  let exitTimer;
  let scrollTimer;
  let frameSyncRaf = 0;
  let revealObserver;
  let langObserver;
  const activeAnimations = new Set();
  const activeFrames = new Map();
  const svgMarkup = '<svg viewBox="0 0 24 28" aria-hidden="true"><path d="M3 2.5 21 16l-7.1 1.2-3.4 7.2L3 2.5Z" fill="currentColor" stroke="#10131d" stroke-width="1.6" stroke-linejoin="round"/></svg>';

  function getCopy() {
    return document.documentElement.lang === "en"
      ? { title: "Rebuilding this section", done: "Section ready", skip: "Skip" }
      : { title: "Đang dựng phần đang xem", done: "Phần này đã sẵn sàng", skip: "Bỏ qua" };
  }

  function syncLanguage() {
    const copy = getCopy();
    overlay.setAttribute("aria-label", copy.title);
    skipButton.textContent = copy.skip;
    statusText.textContent = isDoneState ? copy.done : copy.title;
  }

  function getStickyHeaderBottom(element) {
    if (!header || header.contains(element)) return 0;
    if (getComputedStyle(header).position !== "sticky") return 0;
    return Math.max(0, header.getBoundingClientRect().bottom);
  }

  function getAnchorForElement(element) {
    const rect = element.getBoundingClientRect();
    const minTop = getStickyHeaderBottom(element);
    const x = Math.max(4, Math.min(rect.left, innerWidth - 30));
    const y = Math.max(minTop + 4, Math.min(rect.top, innerHeight - 30));
    return { rect, minTop, x, y };
  }

  function visiblePending() {
    return pending.filter((element) => {
      const rect = element.getBoundingClientRect();
      const minTop = getStickyHeaderBottom(element);
      return rect.width > 12 && rect.height > 8 && rect.bottom > Math.max(12, minTop + 4) && rect.top < innerHeight - 12;
    });
  }

  function revealElement(element) {
    const index = pending.indexOf(element);
    if (index !== -1) pending.splice(index, 1);
    if (!element.classList.contains("swarm-built")) {
      element.classList.remove("swarm-pending");
      element.classList.add("swarm-built");
      builtCount += 1;
      updateProgress();
    }
  }

  function revealPassedPending() {
    const toReveal = pending.filter((element) => {
      const rect = element.getBoundingClientRect();
      if (rect.width <= 12 || rect.height <= 8) return true;
      return rect.bottom <= 12;
    });
    toReveal.forEach(revealElement);
  }

  function runAnimation(element, keyframes, options) {
    const animation = element.animate(keyframes, options);
    activeAnimations.add(animation);
    return animation.finished.catch(() => {}).finally(() => activeAnimations.delete(animation));
  }

  function placeCursor(agent, x, y) {
    agent.x = x;
    agent.y = y;
    agent.node.style.transform = `translate3d(${x}px,${y}px,0)`;
  }

  function moveCursor(agent, element) {
    const startX = agent.x;
    const startY = agent.y;
    const duration = 320 + Math.random() * 110;
    const startTime = performance.now();
    return new Promise((resolve) => {
      function step(now) {
        if (complete) {
          resolve();
          return;
        }
        const progress = Math.min(1, (now - startTime) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        const target = getAnchorForElement(element);
        const x = startX + (target.x - startX) * eased;
        const y = startY + (target.y - startY) * eased;
        placeCursor(agent, x, y);
        if (progress < 1) {
          window.requestAnimationFrame(step);
        } else {
          resolve();
        }
      }
      window.requestAnimationFrame(step);
    });
  }

  function updateProgress() {
    const percent = Math.round(builtCount / targets.length * 100);
    progressText.textContent = `${percent}%`;
    progressFill.style.width = `${percent}%`;
    progressTrack.setAttribute("aria-valuenow", String(percent));
  }

  function makeAgent(config, index) {
    const node = document.createElement("div");
    node.className = "swarm-cursor";
    node.style.setProperty("--swarm-color", config.color);
    node.innerHTML = svgMarkup + `<span class="swarm-cursor-tag">${config.name}</span>`;
    cursorLayer.appendChild(node);
    const x = index % 2 ? innerWidth - 28 : 18;
    const y = index < 2 ? 18 : innerHeight - 80;
    const agent = { ...config, node, x, y };
    placeCursor(agent, x, y);
    return agent;
  }

  function cleanupListeners() {
    clearTimeout(idleTimer);
    clearTimeout(scrollTimer);
    window.cancelAnimationFrame(frameSyncRaf);
    frameSyncRaf = 0;
    window.removeEventListener("scroll", onScroll);
    document.removeEventListener("keydown", onKeydown);
    window.removeEventListener("resize", onScroll);
    revealObserver?.disconnect();
    langObserver?.disconnect();
  }

  function finishSection(markComplete = false) {
    isDoneState = true;
    statusText.textContent = getCopy().done;
    overlay.classList.add("is-exiting");
    clearTimeout(exitTimer);
    exitTimer = window.setTimeout(() => {
      overlay.hidden = true;
      overlay.classList.remove("is-exiting");
      cursorLayer.replaceChildren();
      frameLayer.replaceChildren();
      if (markComplete) {
        complete = true;
        document.documentElement.classList.remove("swarm-running");
        cleanupListeners();
      } else if (!complete) {
        clearTimeout(idleTimer);
        idleTimer = window.setTimeout(revealEverything, 60000);
      }
    }, 420);
  }

  function positionFrameAndCursor(frame, element, agent) {
    const { rect, minTop, x, y } = getAnchorForElement(element);
    if (rect.bottom <= minTop + 2 || rect.top >= innerHeight) {
      frame.style.display = "none";
    } else {
      frame.style.display = "";
      frame.style.left = `${rect.left}px`;
      frame.style.top = `${rect.top}px`;
      frame.style.width = `${rect.width}px`;
      frame.style.height = `${rect.height}px`;
      const clipTop = Math.max(0, minTop - rect.top);
      frame.style.clipPath = clipTop > 0 ? `inset(${clipTop}px 0 0 0)` : "";
    }
    placeCursor(agent, x, y);
  }

  function syncActiveFrames() {
    activeFrames.forEach(({ element, agent }, frame) => {
      positionFrameAndCursor(frame, element, agent);
    });
  }

  function ensureFrameSyncLoop() {
    if (frameSyncRaf || !activeFrames.size || complete) return;
    function tick() {
      syncActiveFrames();
      if (activeFrames.size && !complete) {
        frameSyncRaf = window.requestAnimationFrame(tick);
      } else {
        frameSyncRaf = 0;
      }
    }
    frameSyncRaf = window.requestAnimationFrame(tick);
  }

  async function buildTarget(agent, element) {
    await moveCursor(agent, element);
    if (complete) return;
    const rect = element.getBoundingClientRect();
    const frame = document.createElement("div");
    frame.className = "swarm-selection";
    frame.style.setProperty("--swarm-color", agent.color);
    frame.innerHTML = `<span class="swarm-size">${Math.round(rect.width)} × ${Math.round(rect.height)}</span>`;
    positionFrameAndCursor(frame, element, agent);
    frameLayer.appendChild(frame);
    activeFrames.set(frame, { element, agent });
    ensureFrameSyncLoop();
    await runAnimation(frame, [{ transform: "scale(.035)" }, { transform: "scale(1)" }], {
      duration: 300, easing: "cubic-bezier(.22,1,.36,1)", fill: "forwards"
    });
    activeFrames.delete(frame);
    frame.remove();
    if (complete) return;
    // Reveal only after the selection frame is gone, so it cannot cover text.
    revealElement(element);
  }

  async function runVisible() {
    if (complete) return;
    revealPassedPending();
    if (!pending.length) {
      if (!running) finishSection(true);
      return;
    }
    if (running) {
      rerunRequested = true;
      return;
    }
    const batch = visiblePending();
    if (!batch.length) return;
    running = true;
    isDoneState = false;
    clearTimeout(idleTimer);
    clearTimeout(exitTimer);
    overlay.hidden = false;
    overlay.classList.remove("is-exiting");
    statusText.textContent = getCopy().title;
    const pool = agents.slice(0, Math.min(agents.length, batch.length)).map(makeAgent);
    let next = 0;
    await Promise.all(pool.map(async (agent) => {
      while (next < batch.length && !complete) {
        const element = batch[next++];
        const index = pending.indexOf(element);
        if (index !== -1) pending.splice(index, 1);
        await buildTarget(agent, element);
      }
    }));
    cursorLayer.replaceChildren();
    frameLayer.replaceChildren();
    activeFrames.clear();
    running = false;
    if (complete) return;
    revealPassedPending();
    if (!pending.length) {
      finishSection(true);
      return;
    }
    if (rerunRequested || visiblePending().length > 0) {
      rerunRequested = false;
      runVisible();
      return;
    }
    finishSection(false);
  }

  function revealEverything() {
    if (complete) return;
    complete = true;
    clearTimeout(exitTimer);
    activeAnimations.forEach((animation) => animation.cancel());
    targets.forEach((element) => element.classList.remove("swarm-pending", "swarm-built"));
    pending.length = 0;
    overlay.hidden = true;
    overlay.classList.remove("is-exiting");
    document.documentElement.classList.remove("swarm-running");
    cursorLayer.replaceChildren();
    frameLayer.replaceChildren();
    activeFrames.clear();
    cleanupListeners();
  }

  function onScroll() {
    syncActiveFrames();
    revealPassedPending();
    clearTimeout(scrollTimer);
    scrollTimer = window.setTimeout(runVisible, 40);
  }

  function onKeydown(event) {
    if (event.key === "Escape") revealEverything();
  }

  targets.forEach((element) => element.classList.add("swarm-pending"));
  syncLanguage();
  overlay.hidden = true;
  document.documentElement.classList.add("swarm-running");
  skipButton.addEventListener("click", revealEverything);
  document.addEventListener("keydown", onKeydown);
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  if ("MutationObserver" in window) {
    langObserver = new MutationObserver(syncLanguage);
    langObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  }
  if ("IntersectionObserver" in window) {
    revealObserver = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting && pending.includes(entry.target))) {
        runVisible();
      }
    }, { rootMargin: "0px 0px 32px 0px", threshold: 0 });
    targets.forEach((element) => revealObserver.observe(element));
  }
  runVisible();
  idleTimer = window.setTimeout(revealEverything, 60000);
})();
