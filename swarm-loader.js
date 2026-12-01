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

  // Inject self-contained CSS for the full-screen 0-100% preloader + Swarm cursors + scroll HUD.
  const style = document.createElement("style");
  style.textContent = `
    @keyframes swarmOrbitSpin {
      from { transform: translate(-50%, -50%) rotate(0deg); }
      to { transform: translate(-50%, -50%) rotate(360deg); }
    }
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
      background: #050816;
      opacity: 1;
      transition: opacity .55s ease, visibility .55s ease;
    }
    .swarm-overlay.is-splash.is-exiting {
      opacity: 0;
    }
    .swarm-frame-layer, .swarm-cursor-layer {
      position: absolute;
      inset: 0;
      overflow: hidden;
      pointer-events: none;
      z-index: 5;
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
    /* Full-screen cosmic preloader */
    .swarm-splash[hidden] { display: none; }
    .swarm-splash {
      position: fixed;
      inset: 0;
      z-index: 3;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 24px;
      text-align: center;
      color: #e2e8f0;
      user-select: none;
    }
    .swarm-splash-glow {
      position: absolute;
      left: 50%;
      top: 50%;
      width: min(360px, 80vw);
      height: min(360px, 80vw);
      transform: translate(-50%, -50%);
      border-radius: 50%;
      background: radial-gradient(circle, rgba(59, 130, 246, .24) 0%, rgba(64, 93, 168, .08) 45%, transparent 72%);
      filter: blur(40px);
      pointer-events: none;
    }
    .swarm-splash-orbit {
      position: absolute;
      left: 50%;
      top: 50%;
      width: min(260px, 68vw);
      height: min(260px, 68vw);
      border-radius: 50%;
      border: 1px dashed rgba(96, 165, 250, .28);
      animation: swarmOrbitSpin 9s linear infinite;
      pointer-events: none;
    }
    .swarm-splash-orb {
      position: absolute;
      top: -4px;
      left: 50%;
      width: 8px;
      height: 8px;
      transform: translateX(-50%);
      border-radius: 50%;
      background: #38bdf8;
      box-shadow: 0 0 12px #38bdf8, 0 0 24px rgba(56, 189, 248, .65);
    }
    .swarm-splash-eyebrow {
      position: relative;
      z-index: 1;
      font: 700 11px/1.4 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      letter-spacing: .28em;
      text-transform: uppercase;
      color: rgba(147, 197, 253, .92);
      margin-bottom: 12px;
    }
    .swarm-splash-pct {
      position: relative;
      z-index: 1;
      font: 800 clamp(56px, 9vw, 76px)/1 "Be Vietnam Pro", system-ui, sans-serif;
      font-variant-numeric: tabular-nums;
      background: linear-gradient(180deg, #93c5fd 0%, #60a5fa 45%, #3b82f6 100%);
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
      margin-bottom: 10px;
    }
    .swarm-splash-title {
      position: relative;
      z-index: 1;
      font: 500 clamp(14px, 2vw, 16px)/1.5 "Be Vietnam Pro", system-ui, sans-serif;
      color: #cbd5e1;
      margin-bottom: 20px;
    }
    .swarm-splash-track {
      position: relative;
      z-index: 1;
      width: min(320px, 76vw);
      height: 6px;
      overflow: hidden;
      border-radius: 999px;
      background: rgba(30, 41, 59, .85);
      border: 1px solid rgba(59, 130, 246, .25);
      margin-bottom: 16px;
    }
    .swarm-splash-track > span {
      display: block;
      width: 0;
      height: 100%;
      border-radius: inherit;
      background: linear-gradient(90deg, #2563eb, #60a5fa, #7dd3fc);
      box-shadow: 0 0 14px rgba(59, 130, 246, .8);
      transition: width .12s ease-out;
    }
    .swarm-splash-roles {
      position: relative;
      z-index: 1;
      font: 600 10px/1.5 "Be Vietnam Pro", system-ui, sans-serif;
      letter-spacing: .08em;
      color: rgba(168, 186, 255, .75);
      margin-bottom: 18px;
      max-width: min(440px, 88vw);
    }
    .swarm-splash-skip {
      position: relative;
      z-index: 1;
      padding: 6px 14px;
      border: 1px solid rgba(148, 163, 184, .28);
      border-radius: 999px;
      background: rgba(30, 41, 59, .65);
      color: #cbd5e1;
      font: 600 11px/1.3 "Be Vietnam Pro", system-ui, sans-serif;
      cursor: pointer;
      transition: background .2s ease, color .2s ease, border-color .2s ease;
    }
    .swarm-splash-skip:hover {
      background: rgba(59, 130, 246, .28);
      border-color: rgba(147, 197, 253, .5);
      color: #fff;
    }
    /* Bottom floating HUD during scroll */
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

  // Build overlay DOM dynamically (full-screen 0-100% preloader + scroll HUD).
  const overlay = document.createElement("div");
  overlay.id = "swarm-overlay";
  overlay.className = "swarm-overlay";
  overlay.hidden = true;
  overlay.innerHTML = `
    <div class="swarm-frame-layer" aria-hidden="true"></div>
    <div class="swarm-cursor-layer" aria-hidden="true"></div>
    <div class="swarm-splash" role="dialog" aria-live="polite" hidden>
      <div class="swarm-splash-glow" aria-hidden="true"></div>
      <div class="swarm-splash-orbit" aria-hidden="true"><span class="swarm-splash-orb"></span></div>
      <div class="swarm-splash-eyebrow">DUY.DEV • SWARM SYSTEM</div>
      <strong id="swarm-splash-pct" class="swarm-splash-pct">0%</strong>
      <div id="swarm-splash-title" class="swarm-splash-title"></div>
      <div class="swarm-splash-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
        <span id="swarm-splash-fill"></span>
      </div>
      <div id="swarm-splash-roles" class="swarm-splash-roles"></div>
      <button id="swarm-splash-skip" class="swarm-splash-skip" type="button"></button>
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
  let splashProgressRaf = 0;
  let running = false;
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
          splashInit: "Loading Le Nhat Duy's portfolio",
          splashDone: "Portfolio ready",
          title: "Rebuilding this section",
          done: "Section ready",
          skip: "Skip",
          progress: "Page build progress"
        }
      : {
          splashInit: "Đang tải portfolio của Lê Nhật Duy",
          splashDone: "Hồ sơ đã sẵn sàng",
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

  function moveCursorToPoint(agent, targetX, targetY, duration) {
    const startX = agent.x;
    const startY = agent.y;
    const startTime = performance.now();
    return new Promise((resolve) => {
      function step(now) {
        if (complete || !initialSplashActive) {
          resolve();
          return;
        }
        const progress = Math.min(1, (now - startTime) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        placeCursor(agent, startX + (targetX - startX) * eased, startY + (targetY - startY) * eased);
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
    const y = index < 4 ? 24 : innerHeight - 76;
    const agent = { ...config, node, x, y };
    placeCursor(agent, x, y);
    return agent;
  }

  function cleanupListeners() {
    clearTimeout(idleTimer);
    clearTimeout(scrollTimer);
    window.cancelAnimationFrame(scrollSyncRaf);
    window.cancelAnimationFrame(splashProgressRaf);
    scrollSyncRaf = 0;
    splashProgressRaf = 0;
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
    const holdDelay = wasSplash ? 320 : 0;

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
      }, 520);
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

  async function buildTarget(agent, element) {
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
    revealElement(element);
  }

  async function runInitialSplash() {
    const batch = visiblePending();
    running = true;
    isDoneState = false;
    overlay.hidden = false;
    overlay.classList.remove("is-exiting");
    overlay.classList.add("is-splash");
    splash.hidden = false;
    hud.hidden = true;
    splashTitle.textContent = getCopy().splashInit;

    const maxCursors = innerWidth < 600 ? 5 : agents.length;
    const pool = agents.slice(0, maxCursors).map(makeAgent);
    splashRoles.textContent = pool.map((a) => a.name).join(" · ");

    // Smoothly animate 0 -> 100% over ~1.45s while IT-role cursors swarm around the screen.
    const totalDuration = 1450;
    const startTime = performance.now();

    const counterDone = new Promise((resolve) => {
      function tick(now) {
        if (complete || !initialSplashActive) {
          resolve();
          return;
        }
        const elapsed = now - startTime;
        const t = Math.min(1, elapsed / totalDuration);
        const eased = 1 - Math.pow(1 - t, 2.2);
        const pct = Math.round(eased * 100);
        splashPct.textContent = `${pct}%`;
        splashFill.style.width = `${pct}%`;
        splashTrack.setAttribute("aria-valuenow", String(pct));
        if (t < 1) {
          splashProgressRaf = window.requestAnimationFrame(tick);
        } else {
          resolve();
        }
      }
      splashProgressRaf = window.requestAnimationFrame(tick);
    });

    // Swarm IT-role cursors around the preloader orbit & corners during loading.
    const cx = innerWidth / 2;
    const cy = innerHeight / 2;
    const rx = Math.min(280, innerWidth * 0.38);
    const ry = Math.min(170, innerHeight * 0.28);
    const cursorSwarm = Promise.all(
      pool.map(async (agent, idx) => {
        const baseAngle = (idx / pool.length) * Math.PI * 2;
        for (let step = 0; step < 3 && !complete && initialSplashActive; step++) {
          const angle = baseAngle + step * 0.85 + (Math.random() - 0.5) * 0.35;
          const tx = Math.max(12, Math.min(innerWidth - 95, cx + Math.cos(angle) * rx * (0.75 + Math.random() * 0.45)));
          const ty = Math.max(16, Math.min(innerHeight - 48, cy + Math.sin(angle) * ry * (0.75 + Math.random() * 0.45)));
          await moveCursorToPoint(agent, tx, ty, 380 + Math.random() * 140);
        }
      })
    );

    // Reveal initial hero targets cleanly behind the preloader so hero is ready when preloader fades.
    batch.forEach((el) => revealElement(el));

    await Promise.all([counterDone, cursorSwarm]);
    if (complete) return;

    cursorLayer.replaceChildren();
    frameLayer.replaceChildren();
    activeFrames.clear();
    running = false;
    revealPassedPending();
    if (!pending.length) {
      finishSection(true);
    } else {
      finishSection(false);
    }
  }

  async function runVisible() {
    if (complete || initialSplashActive) return;
    revealPassedPending();
    if (!pending.length) {
      if (!running) finishSection(true);
      return;
    }
    if (running) return;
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
    overlay.classList.remove("is-exiting", "is-splash");
    splash.hidden = true;
    hud.hidden = false;
    statusText.textContent = getCopy().title;

    const maxCursors = innerWidth < 600 ? 5 : agents.length;
    const pool = agents.slice(0, Math.min(maxCursors, batch.length)).map(makeAgent);

    let next = 0;
    await Promise.all(
      pool.map(async (agent) => {
        while (next < batch.length && !complete) {
          const element = batch[next++];
          const index = pending.indexOf(element);
          if (index !== -1) pending.splice(index, 1);
          await buildTarget(agent, element);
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
    if (visiblePending().length > 0) {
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
    window.cancelAnimationFrame(splashProgressRaf);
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
  runInitialSplash();
  idleTimer = window.setTimeout(revealEverything, 60000);
})();
