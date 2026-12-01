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

  const cursorLayer = overlay.querySelector(".swarm-cursor-layer");
  const frameLayer = overlay.querySelector(".swarm-frame-layer");
  const statusText = document.getElementById("swarm-status-text");
  const progressText = document.getElementById("swarm-progress-text");
  const progressFill = document.getElementById("swarm-progress-fill");
  const progressTrack = overlay.querySelector('[role="progressbar"]');
  const skipButton = document.getElementById("swarm-skip");
  const language = document.documentElement.lang === "en" ? "en" : "vi";
  const copy = language === "en"
    ? { title: "Rebuilding this section", done: "Section ready", skip: "Skip" }
    : { title: "Đang dựng phần đang xem", done: "Phần này đã sẵn sàng", skip: "Bỏ qua" };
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
  let idleTimer;
  let exitTimer;
  let revealObserver;
  const activeAnimations = new Set();
  const activeFrames = new Map();
  const svgMarkup = '<svg viewBox="0 0 24 28" aria-hidden="true"><path d="M3 2.5 21 16l-7.1 1.2-3.4 7.2L3 2.5Z" fill="currentColor" stroke="#10131d" stroke-width="1.6" stroke-linejoin="round"/></svg>';

  function visiblePending() {
    return pending.filter((element) => {
      const rect = element.getBoundingClientRect();
      return rect.width > 12 && rect.height > 8 && rect.bottom > 12 && rect.top < innerHeight - 12;
    });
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

  async function moveCursor(agent, x, y) {
    const from = `translate3d(${agent.x}px,${agent.y}px,0)`;
    const to = `translate3d(${x}px,${y}px,0)`;
    await runAnimation(agent.node, [{ transform: from }, { transform: to }], {
      duration: 350 + Math.random() * 120,
      easing: "cubic-bezier(.18,.8,.25,1)", fill: "forwards"
    });
    placeCursor(agent, x, y);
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

  function finishSection() {
    overlay.classList.add("is-exiting");
    clearTimeout(exitTimer);
    exitTimer = window.setTimeout(() => {
      overlay.hidden = true;
      overlay.classList.remove("is-exiting");
      cursorLayer.replaceChildren();
      frameLayer.replaceChildren();
    }, 420);
  }

  function syncActiveFrames() {
    activeFrames.forEach(({ element, agent }, frame) => {
      const rect = element.getBoundingClientRect();
      frame.style.left = `${rect.left}px`;
      frame.style.top = `${rect.top}px`;
      frame.style.width = `${rect.width}px`;
      frame.style.height = `${rect.height}px`;
      placeCursor(agent, Math.max(4, Math.min(rect.left, innerWidth - 30)), Math.max(4, Math.min(rect.top, innerHeight - 30)));
    });
  }

  async function buildTarget(agent, element) {
    let rect = element.getBoundingClientRect();
    await moveCursor(agent, Math.max(4, Math.min(rect.left, innerWidth - 30)), Math.max(4, Math.min(rect.top, innerHeight - 30)));
    if (complete) return;
    // Re-read after cursor travel because the user may have scrolled meanwhile.
    rect = element.getBoundingClientRect();
    placeCursor(agent, Math.max(4, Math.min(rect.left, innerWidth - 30)), Math.max(4, Math.min(rect.top, innerHeight - 30)));
    const frame = document.createElement("div");
    frame.className = "swarm-selection";
    frame.style.setProperty("--swarm-color", agent.color);
    frame.style.left = `${rect.left}px`;
    frame.style.top = `${rect.top}px`;
    frame.style.width = `${rect.width}px`;
    frame.style.height = `${rect.height}px`;
    frame.innerHTML = `<span class="swarm-size">${Math.round(rect.width)} × ${Math.round(rect.height)}</span>`;
    frameLayer.appendChild(frame);
    activeFrames.set(frame, { element, agent });
    await runAnimation(frame, [{ transform: "scale(.035)" }, { transform: "scale(1)" }], {
      duration: 300, easing: "cubic-bezier(.22,1,.36,1)", fill: "forwards"
    });
    activeFrames.delete(frame);
    frame.remove();
    if (complete) return;
    // Reveal only after the selection frame is gone, so it cannot cover text.
    element.classList.remove("swarm-pending");
    element.classList.add("swarm-built");
    builtCount += 1;
    updateProgress();
  }

  async function runVisible() {
    if (complete) return;
    if (running) {
      rerunRequested = true;
      return;
    }
    const batch = visiblePending();
    if (!batch.length) return;
    running = true;
    clearTimeout(idleTimer);
    clearTimeout(exitTimer);
    overlay.hidden = false;
    overlay.classList.remove("is-exiting");
    statusText.textContent = copy.title;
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
    statusText.textContent = copy.done;
    finishSection();
    if (rerunRequested) {
      rerunRequested = false;
      window.setTimeout(runVisible, 440);
    }
  }

  function revealEverything() {
    if (complete) return;
    complete = true;
    clearTimeout(idleTimer);
    activeAnimations.forEach((animation) => animation.cancel());
    targets.forEach((element) => element.classList.remove("swarm-pending", "swarm-built"));
    overlay.hidden = true;
    document.documentElement.classList.remove("swarm-running");
    cursorLayer.replaceChildren();
    frameLayer.replaceChildren();
    activeFrames.clear();
    window.removeEventListener("scroll", onScroll);
    document.removeEventListener("keydown", onKeydown);
    window.removeEventListener("resize", onScroll);
    revealObserver?.disconnect();
  }

  let scrollTimer;
  function onScroll() {
    syncActiveFrames();
    clearTimeout(scrollTimer);
    scrollTimer = window.setTimeout(runVisible, 90);
  }
  function onKeydown(event) {
    if (event.key === "Escape") revealEverything();
  }

  targets.forEach((element) => element.classList.add("swarm-pending"));
  overlay.setAttribute("aria-label", copy.title);
  skipButton.textContent = copy.skip;
  overlay.hidden = true;
  document.documentElement.classList.add("swarm-running");
  skipButton.addEventListener("click", revealEverything);
  document.addEventListener("keydown", onKeydown);
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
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
