(() => {
  if (window.__swarmLoaderInitialized) return;
  window.__swarmLoaderInitialized = true;

  const currentScript = document.currentScript;
  const userConfig = window.SwarmLoaderConfig || {};
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducedMotion) return;

  // Auto-tag CV introduction and scroll sections when present.
  document.querySelectorAll(
    "#overview > .section-label, #overview .section-main > *, #overview .quick-spec > *"
  ).forEach((element, index) => {
    if (!element.hasAttribute("data-swarm-target")) {
      element.setAttribute("data-swarm-target", `overview-${index + 1}`);
    }
  });
  document.querySelectorAll("main > section:not(.hero):not(#overview) > *, .site-footer > *").forEach((element, index) => {
    if (!element.hasAttribute("data-swarm-target")) {
      element.setAttribute("data-swarm-target", `scroll-${index + 1}`);
    }
  });

  const targetSelector =
    userConfig.selector ||
    currentScript?.getAttribute("data-targets") ||
    "[data-swarm-target]";

  const targets = Array.from(document.querySelectorAll(targetSelector));
  if (!targets.length) return;

  // Inject self-contained CSS so only 1 <script> tag is needed.
  const style = document.createElement("style");
  style.textContent = `
    .swarm-overlay[hidden] { display: none; }
    .swarm-overlay {
      position: fixed;
      z-index: 1000;
      inset: 0;
      overflow: hidden;
      pointer-events: none;
      font-family: "Be Vietnam Pro", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
    }
    .swarm-overlay.is-splash {
      pointer-events: auto;
      background: rgba(12, 16, 28, .36);
      backdrop-filter: blur(5px);
      -webkit-backdrop-filter: blur(5px);
      transition: opacity .45s ease, background .45s ease;
    }
    .swarm-frame-layer, .swarm-cursor-layer {
      position: absolute;
      inset: 0;
      overflow: hidden;
      pointer-events: none;
    }
    .swarm-selection {
      position: fixed;
      z-index: 1;
      border: 1.5px solid var(--swarm-color, #a8baff);
      border-radius: 4px;
      background: color-mix(in srgb, var(--swarm-color, #a8baff), transparent 92%);
      transform: scale(.035);
      transform-origin: top left;
      will-change: transform;
    }
    .swarm-size {
      position: absolute;
      right: 0;
      bottom: -20px;
      padding: 1px 5px;
      border-radius: 3px;
      background: var(--swarm-color, #a8baff);
      color: #10131d;
      font: 700 9px/1.5 "Be Vietnam Pro", system-ui, sans-serif;
      white-space: nowrap;
    }
    .swarm-cursor {
      position: fixed;
      z-index: 2;
      top: 0;
      left: 0;
      display: flex;
      align-items: flex-start;
      gap: 3px;
      color: var(--swarm-color, #a8baff);
      transform: translate3d(0, 0, 0);
      will-change: transform;
    }
    .swarm-cursor svg {
      width: 17px;
      height: 19px;
      filter: drop-shadow(0 1px 2px #0008);
    }
    .swarm-cursor-tag {
      margin: 13px 0 0 -1px;
      padding: 1px 7px;
      border-radius: 999px;
      background: var(--swarm-color, #a8baff);
      color: #10131d;
      font: 750 9px/1.55 "Be Vietnam Pro", system-ui, sans-serif;
      box-shadow: 0 3px 9px #0003;
      white-space: nowrap;
    }
    .swarm-splash[hidden] { display: none; }
    .swarm-splash {
      position: fixed;
      z-index: 4;
      left: 50%;
      top: 50%;
      transform: translate(-50%, -50%);
      width: min(360px, calc(100vw - 32px));
      padding: 20px 22px 18px;
      border-radius: 22px;
      border: 1px solid rgba(255, 255, 255, .26);
      background: linear-gradient(180deg, rgba(24, 30, 48, .84), rgba(15, 19, 32, .78));
      color: #f2f5ff;
      box-shadow: inset 0 1.5px 1px rgba(255, 255, 255, .34), inset 0 -1px 1px rgba(0, 0, 0, .35), 0 24px 54px rgba(0, 0, 0, .42);
      backdrop-filter: blur(26px) saturate(190%);
      -webkit-backdrop-filter: blur(26px) saturate(190%);
      transition: opacity .38s ease, transform .38s ease;
    }
    .swarm-overlay.is-exiting .swarm-splash {
      opacity: 0;
      transform: translate(-50%, -46%) scale(.96);
    }
    .swarm-splash-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 10px;
    }
    .swarm-splash-brand {
      display: flex;
      align-items: center;
      gap: 8px;
      font: 700 11px/1.3 "Be Vietnam Pro", system-ui, sans-serif;
      letter-spacing: .08em;
      color: #dce4ff;
    }
    .swarm-splash-pct {
      font: 800 22px/1 "Be Vietnam Pro", system-ui, sans-serif;
      color: #a8baff;
      font-variant-numeric: tabular-nums;
    }
    .swarm-splash-title {
      font: 600 13px/1.4 "Be Vietnam Pro", system-ui, sans-serif;
      color: #ffffff;
      margin-bottom: 10px;
    }
    .swarm-splash-track {
      height: 6px;
      overflow: hidden;
      border-radius: 999px;
      background: rgba(255, 255, 255, .14);
      margin-bottom: 12px;
    }
    .swarm-splash-track > span {
      display: block;
      width: 0;
      height: 100%;
      border-radius: inherit;
      background: linear-gradient(90deg, #6f89e8, #a8baff, #7bd6ce);
      transition: width .16s ease-out;
    }
    .swarm-splash-foot {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }
    .swarm-splash-roles {
      font: 500 10px/1.4 "Be Vietnam Pro", system-ui, sans-serif;
      color: #a8b2cc;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .swarm-splash-skip {
      flex: none;
      padding: 6px 12px;
      border: 1px solid rgba(255, 255, 255, .2);
      border-radius: 999px;
      background: rgba(64, 93, 168, .85);
      color: #fff;
      font: 700 10px/1.3 "Be Vietnam Pro", system-ui, sans-serif;
      cursor: pointer;
    }
    .swarm-splash-skip:hover { background: #5875c0; }
    .swarm-hud[hidden] { display: none; }
    .swarm-hud {
      position: fixed;
      z-index: 3;
      bottom: max(20px, env(safe-area-inset-bottom));
      left: 50%;
      transform: translateX(-50%);
      pointer-events: auto;
      display: grid;
      grid-template-columns: auto minmax(72px, 130px) auto;
      align-items: center;
      gap: 13px;
      width: max-content;
      max-width: calc(100vw - 24px);
      padding: 9px 12px;
      border: 1px solid rgba(255, 255, 255, .24);
      border-radius: 999px;
      background: linear-gradient(180deg, rgba(28, 34, 52, .74), rgba(18, 22, 35, .66));
      color: #f0f2f8;
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, .32), inset 0 -1px 0 rgba(0, 0, 0, .3), 0 14px 36px rgba(0, 0, 0, .28);
      backdrop-filter: blur(24px) saturate(190%);
      -webkit-backdrop-filter: blur(24px) saturate(190%);
      transition: opacity .35s ease, transform .35s ease;
    }
    .swarm-hud-copy {
      display: flex;
      align-items: center;
      gap: 8px;
      font: 600 10px/1.4 "Be Vietnam Pro", system-ui, sans-serif;
      white-space: nowrap;
    }
    .swarm-hud-copy strong { color: #a8baff; font-size: 10px; }
    .swarm-pulse {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: #a8baff;
      box-shadow: 0 0 0 4px #a8baff22;
    }
    .swarm-progress-track {
      height: 4px;
      overflow: hidden;
      border-radius: 99px;
      background: #ffffff24;
    }
    .swarm-progress-track > span {
      display: block;
      width: 0;
      height: 100%;
      border-radius: inherit;
      background: linear-gradient(90deg, #8198ed, #c3ccff);
      transition: width .2s ease;
    }
    .swarm-hud button {
      padding: 5px 9px;
      border: 0;
      border-radius: 999px;
      background: #405da8;
      color: #fff;
      font: 700 9px/1.4 "Be Vietnam Pro", system-ui, sans-serif;
      cursor: pointer;
    }
    .swarm-hud button:hover { background: #5875c0; }
    .swarm-overlay.is-exiting .swarm-hud,
    .swarm-overlay.is-exiting .swarm-cursor,
    .swarm-overlay.is-exiting .swarm-selection { opacity: 0; }
    .swarm-overlay.is-exiting .swarm-hud { transform: translate(-50%, 10px); }
    [data-swarm-target].swarm-pending { opacity: 0 !important; visibility: hidden !important; }
    [data-swarm-target].swarm-built { opacity: 1 !important; transition: opacity .25s ease; }
    @media (max-width: 560px) {
      .swarm-hud { grid-template-columns: minmax(0, 1fr) minmax(38px, 56px) auto; gap: 7px; padding: 8px 10px; max-width: calc(100vw - 20px); }
      .swarm-hud-copy { gap: 6px; font-size: 9px; min-width: 0; overflow: hidden; }
      .swarm-hud-copy > span:nth-child(2) { overflow: hidden; text-overflow: ellipsis; }
      .swarm-hud button { padding: 5px 8px; flex: none; }
    }
    @media (prefers-reduced-motion: reduce) {
      .swarm-overlay { display: none !important; }
      [data-swarm-target].swarm-pending { opacity: 1 !important; visibility: visible !important; }
    }
  `;
  document.head.appendChild(style);

  // Build overlay DOM dynamically (includes initial 0-100% Loading Screen + scroll HUD).
  const overlay = document.createElement("div");
  overlay.id = "swarm-overlay";
  overlay.className = "swarm-overlay";
  overlay.hidden = true;
  overlay.innerHTML = `
    <div class="swarm-frame-layer" aria-hidden="true"></div>
    <div class="swarm-cursor-layer" aria-hidden="true"></div>
    <div class="swarm-splash" role="dialog" aria-live="polite" hidden>
      <div class="swarm-splash-top">
        <div class="swarm-splash-brand"><span class="swarm-pulse"></span><span>DUY.DEV · SWARM</span></div>
        <strong id="swarm-splash-pct" class="swarm-splash-pct">0%</strong>
      </div>
      <div id="swarm-splash-title" class="swarm-splash-title"></div>
      <div class="swarm-splash-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
        <span id="swarm-splash-fill"></span>
      </div>
      <div class="swarm-splash-foot">
        <span id="swarm-splash-roles" class="swarm-splash-roles">Frontend · Backend · UI/UX · QA · DevOps</span>
        <button id="swarm-splash-skip" class="swarm-splash-skip" type="button"></button>
      </div>
    </div>
    <div class="swarm-hud" aria-live="polite" hidden>
      <div class="swarm-hud-copy" role="status">
        <span class="swarm-pulse"></span>
        <span id="swarm-status-text"></span>
        <strong id="swarm-progress-text">0%</strong>
      </div>
      <div class="swarm-progress-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
        <span id="swarm-progress-fill"></span>
      </div>
      <button id="swarm-skip" type="button"></button>
    </div>
  `;
  document.body.appendChild(overlay);

  const header = document.querySelector(".site-header, header");
  const cursorLayer = overlay.querySelector(".swarm-cursor-layer");
  const frameLayer = overlay.querySelector(".swarm-frame-layer");
  const splash = overlay.querySelector(".swarm-splash");
  const splashPct = overlay.querySelector("#swarm-splash-pct");
  const splashTitle = overlay.querySelector("#swarm-splash-title");
  const splashFill = overlay.querySelector("#swarm-splash-fill");
  const splashTrack = overlay.querySelector(".swarm-splash-track");
  const splashRoles = overlay.querySelector("#swarm-splash-roles");
  const splashSkip = overlay.querySelector("#swarm-splash-skip");
  const hud = overlay.querySelector(".swarm-hud");
  const statusText = overlay.querySelector("#swarm-status-text");
  const progressText = overlay.querySelector("#swarm-progress-text");
  const progressFill = overlay.querySelector("#swarm-progress-fill");
  const progressTrack = overlay.querySelector(".swarm-progress-track");
  const skipButton = overlay.querySelector("#swarm-skip");

  const agents = userConfig.agents || [
    { name: "Frontend", color: "#a8baff" },
    { name: "Backend", color: "#7bd6ce" },
    { name: "UI/UX", color: "#f0b86d" },
    { name: "DevOps", color: "#f49ac2" },
    { name: "QA", color: "#9be58b" },
    { name: "Database", color: "#c7a6ff" },
    { name: "Fullstack", color: "#ffd089" },
    { name: "Mobile", color: "#7fc8ff" }
  ];

  const pending = [...targets];
  let builtCount = 0;
  let initialSplashActive = true;
  let initialBatchTotal = 0;
  let initialBatchBuilt = 0;
  let running = false;
  let rerunRequested = false;
  let complete = false;
  let isDoneState = false;
  let idleTimer;
  let exitTimer;
  let scrollTimer;
  let scrollSyncRaf = 0;
  let revealObserver;
  let langObserver;
  const activeAnimations = new Set();
  const activeFrames = new Map();
  const svgMarkup = '<svg viewBox="0 0 24 28" aria-hidden="true"><path d="M3 2.5 21 16l-7.1 1.2-3.4 7.2L3 2.5Z" fill="currentColor" stroke="#10131d" stroke-width="1.6" stroke-linejoin="round"/></svg>';

  function getCopy() {
    const lang = userConfig.lang || currentScript?.getAttribute("data-lang") || document.documentElement.lang;
    return lang === "en"
      ? {
          splashInit: "IT team is building your portfolio...",
          splashDone: "Portfolio ready — 100%",
          title: "Rebuilding this section",
          done: "Section ready",
          skip: "Skip",
          progress: "Page build progress"
        }
      : {
          splashInit: "Đội ngũ IT đang khởi tạo hồ sơ...",
          splashDone: "Hồ sơ đã sẵn sàng — 100%",
          title: "Đang dựng phần đang xem",
          done: "Phần này đã sẵn sàng",
          skip: "Bỏ qua",
          progress: "Tiến độ dựng trang"
        };
  }

  function syncLanguage() {
    const copy = getCopy();
    overlay.setAttribute("aria-label", initialSplashActive ? copy.splashInit : copy.title);
    progressTrack.setAttribute("aria-label", copy.progress);
    splashTrack.setAttribute("aria-label", copy.progress);
    skipButton.textContent = copy.skip;
    splashSkip.textContent = copy.skip;
    splashTitle.textContent = isDoneState ? copy.splashDone : copy.splashInit;
    statusText.textContent = isDoneState ? copy.done : copy.title;
  }

  function getStickyHeaderBottom(element) {
    if (!header || header.contains(element)) return 0;
    const pos = getComputedStyle(header).position;
    if (pos !== "sticky" && pos !== "fixed") return 0;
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

  function updateProgress() {
    const percent = Math.round((builtCount / targets.length) * 100);
    progressText.textContent = `${percent}%`;
    progressFill.style.width = `${percent}%`;
    progressTrack.setAttribute("aria-valuenow", String(percent));

    if (initialSplashActive && initialBatchTotal > 0) {
      const splashPercent = Math.min(100, Math.round((initialBatchBuilt / initialBatchTotal) * 100));
      splashPct.textContent = `${splashPercent}%`;
      splashFill.style.width = `${splashPercent}%`;
      splashTrack.setAttribute("aria-valuenow", String(splashPercent));
    }
  }

  function revealElement(element, isInitialBatch = false) {
    const index = pending.indexOf(element);
    if (index !== -1) pending.splice(index, 1);
    if (!element.classList.contains("swarm-built")) {
      element.classList.remove("swarm-pending");
      element.classList.add("swarm-built");
      builtCount += 1;
      if (isInitialBatch) initialBatchBuilt += 1;
      updateProgress();
    }
  }

  function revealPassedPending() {
    const toReveal = pending.filter((element) => {
      const rect = element.getBoundingClientRect();
      if (rect.width <= 12 || rect.height <= 8) return true;
      return rect.bottom <= 12;
    });
    toReveal.forEach((el) => revealElement(el, false));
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
    const duration = 260 + Math.random() * 110;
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
        placeCursor(agent, startX + (target.x - startX) * eased, startY + (target.y - startY) * eased);
        if (progress < 1) {
          window.requestAnimationFrame(step);
        } else {
          resolve();
        }
      }
      window.requestAnimationFrame(step);
    });
  }

  function makeAgent(config, index) {
    const node = document.createElement("div");
    node.className = "swarm-cursor";
    node.style.setProperty("--swarm-color", config.color);
    node.innerHTML = svgMarkup + `<span class="swarm-cursor-tag">${config.name}</span>`;
    cursorLayer.appendChild(node);
    const col = index % 4;
    const x = Math.round(((col + 0.5) / 4) * innerWidth);
    const y = index < 4 ? 22 : innerHeight - 76;
    const agent = { ...config, node, x, y };
    placeCursor(agent, x, y);
    return agent;
  }

  function cleanupListeners() {
    clearTimeout(idleTimer);
    clearTimeout(scrollTimer);
    window.cancelAnimationFrame(scrollSyncRaf);
    scrollSyncRaf = 0;
    window.removeEventListener("scroll", onScroll);
    document.removeEventListener("keydown", onKeydown);
    window.removeEventListener("resize", onScroll);
    revealObserver?.disconnect();
    langObserver?.disconnect();
  }

  function finishSection(markComplete = false) {
    isDoneState = true;
    const copy = getCopy();
    statusText.textContent = copy.done;
    splashTitle.textContent = copy.splashDone;
    const wasSplash = initialSplashActive;
    const holdDelay = wasSplash ? 340 : 0;

    clearTimeout(exitTimer);
    exitTimer = window.setTimeout(() => {
      overlay.classList.add("is-exiting");
      exitTimer = window.setTimeout(() => {
        overlay.hidden = true;
        overlay.classList.remove("is-exiting", "is-splash");
        splash.hidden = true;
        hud.hidden = false;
        initialSplashActive = false;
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
    }, holdDelay);
  }

  function applyFrameAndCursor(frame, agent, anchor) {
    const { rect, minTop, x, y } = anchor;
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
    if (!activeFrames.size) return;
    const updates = [];
    activeFrames.forEach(({ element, agent }, frame) => {
      updates.push({ frame, agent, anchor: getAnchorForElement(element) });
    });
    updates.forEach(({ frame, agent, anchor }) => applyFrameAndCursor(frame, agent, anchor));
  }

  async function buildTarget(agent, element, isInitialBatch) {
    await moveCursor(agent, element);
    if (complete) return;
    const anchor = getAnchorForElement(element);
    const frame = document.createElement("div");
    frame.className = "swarm-selection";
    frame.style.setProperty("--swarm-color", agent.color);
    frame.innerHTML = `<span class="swarm-size">${Math.round(anchor.rect.width)} × ${Math.round(anchor.rect.height)}</span>`;
    applyFrameAndCursor(frame, agent, anchor);
    frameLayer.appendChild(frame);
    activeFrames.set(frame, { element, agent });
    await runAnimation(frame, [{ transform: "scale(.035)" }, { transform: "scale(1)" }], {
      duration: 280,
      easing: "cubic-bezier(.22,1,.36,1)",
      fill: "forwards"
    });
    activeFrames.delete(frame);
    frame.remove();
    if (complete) return;
    revealElement(element, isInitialBatch);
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
    if (!batch.length) {
      if (!overlay.hidden && !running) finishSection(false);
      return;
    }
    running = true;
    isDoneState = false;
    clearTimeout(idleTimer);
    clearTimeout(exitTimer);
    overlay.hidden = false;
    overlay.classList.remove("is-exiting");

    const isInitialBatch = initialSplashActive;
    if (isInitialBatch) {
      initialBatchTotal = batch.length;
      initialBatchBuilt = 0;
      overlay.classList.add("is-splash");
      splash.hidden = false;
      hud.hidden = true;
      splashTitle.textContent = getCopy().splashInit;
    } else {
      overlay.classList.remove("is-splash");
      splash.hidden = true;
      hud.hidden = false;
      statusText.textContent = getCopy().title;
    }

    const maxCursors = innerWidth < 600 ? 5 : agents.length;
    const pool = agents.slice(0, Math.min(maxCursors, batch.length)).map(makeAgent);
    splashRoles.textContent = pool.map((a) => a.name).join(" · ");

    let next = 0;
    await Promise.all(
      pool.map(async (agent) => {
        while (next < batch.length && !complete) {
          const element = batch[next++];
          const index = pending.indexOf(element);
          if (index !== -1) pending.splice(index, 1);
          await buildTarget(agent, element, isInitialBatch);
        }
      })
    );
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
    rerunRequested = false;
    if (visiblePending().length > 0) {
      if (isInitialBatch) initialSplashActive = false;
      runVisible();
      return;
    }
    finishSection(false);
  }

  function revealEverything() {
    if (complete) return;
    complete = true;
    initialSplashActive = false;
    clearTimeout(exitTimer);
    activeAnimations.forEach((animation) => animation.cancel());
    targets.forEach((element) => element.classList.remove("swarm-pending", "swarm-built"));
    pending.length = 0;
    overlay.hidden = true;
    overlay.classList.remove("is-exiting", "is-splash");
    splash.hidden = true;
    document.documentElement.classList.remove("swarm-running");
    cursorLayer.replaceChildren();
    frameLayer.replaceChildren();
    activeFrames.clear();
    cleanupListeners();
  }

  function onScroll() {
    if (!scrollSyncRaf) {
      scrollSyncRaf = window.requestAnimationFrame(() => {
        scrollSyncRaf = 0;
        syncActiveFrames();
        revealPassedPending();
      });
    }
    clearTimeout(scrollTimer);
    scrollTimer = window.setTimeout(runVisible, 40);
  }

  function onKeydown(event) {
    if (event.key === "Escape") revealEverything();
  }

  targets.forEach((element) => element.classList.add("swarm-pending"));
  syncLanguage();
  document.documentElement.classList.add("swarm-running");
  skipButton.addEventListener("click", revealEverything);
  splashSkip.addEventListener("click", revealEverything);
  document.addEventListener("keydown", onKeydown);
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  if ("MutationObserver" in window) {
    langObserver = new MutationObserver(syncLanguage);
    langObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  }
  if ("IntersectionObserver" in window) {
    revealObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting && pending.includes(entry.target))) {
          runVisible();
        }
      },
      { rootMargin: "0px 0px 32px 0px", threshold: 0 }
    );
    targets.forEach((element) => revealObserver.observe(element));
  }
  runVisible();
  idleTimer = window.setTimeout(revealEverything, 60000);
})();
