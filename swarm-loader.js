(() => {
  if (window.__swarmLoaderInitialized) return;
  window.__swarmLoaderInitialized = true;

  const currentScript = document.currentScript;
  const userConfig = window.SwarmLoaderConfig || {};
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducedMotion) return;

  // Auto-tag CV introduction and scroll sections when present.
  document.querySelectorAll(
    "#overview > .section-label, #overview .section-main > *, #overview .about-photo, #overview .quick-spec > *"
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

  // Inject self-contained CSS for the phusa-inspired Swarm intro, rulers, mouse-following cursors, and HUD.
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
      background:
        linear-gradient(rgba(148, 163, 184, .05) 1px, transparent 1px),
        linear-gradient(90deg, rgba(148, 163, 184, .05) 1px, transparent 1px),
        radial-gradient(ellipse 520px 320px at 50% 46%, rgba(250, 204, 21, .10), transparent 65%),
        radial-gradient(ellipse 680px 420px at 50% 52%, rgba(99, 102, 241, .14), transparent 70%),
        #0b0d13;
      background-size: 32px 32px, 32px 32px, 100% 100%, 100% 100%, 100% 100%;
      opacity: 1;
      transition: opacity .5s cubic-bezier(.22, 1, .36, 1);
    }
    .swarm-overlay.is-splash.is-fade { opacity: 0; pointer-events: none; }
    .swarm-frame-layer, .swarm-cursor-layer {
      position: absolute;
      inset: 0;
      overflow: hidden;
      pointer-events: none;
      z-index: 4;
    }
    /* Figma-style pixel rulers */
    .swarm-ruler-top, .swarm-ruler-left {
      position: fixed;
      z-index: 2;
      pointer-events: none;
      opacity: .75;
      transition: transform .5s cubic-bezier(.2, .8, .2, 1), opacity .4s ease;
    }
    .swarm-ruler-top {
      top: 0;
      left: 18px;
      right: 0;
      height: 18px;
      border-bottom: 1px solid rgba(148, 163, 184, .18);
      background:
        repeating-linear-gradient(90deg, rgba(148, 163, 184, .35) 0 1px, transparent 1px 10px) 0 100% / 100% 5px no-repeat,
        repeating-linear-gradient(90deg, rgba(148, 163, 184, .6) 0 1px, transparent 1px 100px) 0 100% / 100% 10px no-repeat,
        rgba(15, 20, 32, .52);
      backdrop-filter: blur(8px);
    }
    .swarm-ruler-left {
      top: 18px;
      left: 0;
      bottom: 0;
      width: 18px;
      border-right: 1px solid rgba(148, 163, 184, .18);
      background:
        repeating-linear-gradient(180deg, rgba(148, 163, 184, .35) 0 1px, transparent 1px 10px) 100% 0 / 5px 100% no-repeat,
        repeating-linear-gradient(180deg, rgba(148, 163, 184, .6) 0 1px, transparent 1px 100px) 100% 0 / 10px 100% no-repeat,
        rgba(15, 20, 32, .52);
      backdrop-filter: blur(8px);
    }
    .swarm-overlay.is-exiting .swarm-ruler-top { transform: translateY(-20px); opacity: 0; }
    .swarm-overlay.is-exiting .swarm-ruler-left { transform: translateX(-20px); opacity: 0; }
    .swarm-guide {
      position: fixed;
      z-index: 2;
      top: 18px;
      bottom: 0;
      width: 1px;
      background: rgba(242, 72, 34, .45);
      pointer-events: none;
      opacity: 0;
      transition: opacity .25s ease, transform .25s ease;
    }
    .swarm-guide.is-active { opacity: 1; }
    /* Selection box with 4 corner handles */
    .swarm-selection {
      position: fixed;
      z-index: 1;
      border: 1.5px solid var(--swarm-color, #0d99ff);
      border-radius: 3px;
      background: color-mix(in srgb, var(--swarm-color, #0d99ff), transparent 93%);
      transform: scale(.035);
      transform-origin: top left;
      will-change: transform;
    }
    .swarm-handle {
      position: absolute;
      width: 5px;
      height: 5px;
      background: #fff;
      border: 1.5px solid var(--swarm-color, #0d99ff);
      border-radius: 1px;
    }
    .swarm-handle.tl { left: -3.5px; top: -3.5px; }
    .swarm-handle.tr { right: -3.5px; top: -3.5px; }
    .swarm-handle.bl { left: -3.5px; bottom: -3.5px; }
    .swarm-handle.br { right: -3.5px; bottom: -3.5px; }
    .swarm-size {
      position: absolute;
      right: 0;
      bottom: -21px;
      padding: 1px 6px;
      border-radius: 3px;
      background: var(--swarm-color, #0d99ff);
      color: #0b101d;
      font: 700 9px/1.5 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      white-space: nowrap;
    }
    /* Virtual IT-role cursors */
    .swarm-cursor {
      position: fixed;
      z-index: 5;
      top: 0;
      left: 0;
      display: flex;
      align-items: flex-start;
      gap: 2px;
      color: var(--swarm-color, #a8baff);
      transform: translate3d(0, 0, 0);
      will-change: transform;
    }
    .swarm-cursor svg {
      width: 17px;
      height: 19px;
      filter: drop-shadow(0 1px 2px rgba(0, 0, 0, .55));
    }
    .swarm-cursor-tag {
      margin: 13px 0 0 -1px;
      padding: 2px 8px;
      border-radius: 4px 10px 10px 10px;
      background: var(--swarm-color, #a8baff);
      color: #0f1422;
      font: 700 10px/1.4 "Be Vietnam Pro", system-ui, sans-serif;
      box-shadow: 0 4px 12px rgba(0, 0, 0, .28);
      white-space: nowrap;
    }
    /* Centered Studio Developer Boot Card */
    .swarm-intro[hidden] { display: none; }
    .swarm-intro {
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      z-index: 6;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 12px;
      min-width: min(320px, calc(100vw - 40px));
      padding: 28px 34px;
      border-radius: 16px;
      border: 1px solid rgba(255, 255, 255, .12);
      background: rgba(15, 18, 28, .86);
      box-shadow: 0 28px 64px rgba(0, 0, 0, .55), inset 0 1px 0 rgba(255, 255, 255, .12);
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      text-align: center;
      color: #f8fafc;
      transition: opacity .42s ease, transform .42s cubic-bezier(.22, 1, .36, 1);
    }
    .swarm-intro.is-leaving {
      opacity: 0;
      transform: translate(-50%, -54%) scale(.96);
    }
    .swarm-intro-head {
      display: flex;
      align-items: center;
      gap: 10px;
      font: 700 11px/1 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      letter-spacing: .14em;
      color: #94a3b8;
    }
    .swarm-intro-emblem {
      padding: 5px 10px;
      border-radius: 6px;
      background: rgba(255, 255, 255, .07);
      border: 1px solid rgba(255, 255, 255, .14);
      color: #ffffff;
      font: 800 14px/1 "Be Vietnam Pro", system-ui, sans-serif;
      letter-spacing: -.02em;
    }
    .swarm-intro-emblem i {
      font-style: normal;
      color: #facc15;
    }
    .swarm-intro-pct {
      font: 800 48px/1 "Be Vietnam Pro", system-ui, sans-serif;
      font-variant-numeric: tabular-nums;
      letter-spacing: -.04em;
      color: #facc15;
    }
    .swarm-intro-sub {
      font: 500 12px/1.5 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      color: #cbd5e1;
      letter-spacing: .02em;
    }
    .swarm-intro-track {
      width: 100%;
      height: 2px;
      margin-top: 4px;
      overflow: hidden;
      border-radius: 999px;
      background: rgba(255, 255, 255, .1);
    }
    .swarm-intro-track > span {
      display: block;
      width: 0;
      height: 100%;
      border-radius: inherit;
      background: linear-gradient(90deg, #facc15, #22d3ee);
      transition: width .08s linear;
    }
    /* Floating glass control bar */
    .swarm-hud[hidden] { display: none; }
    .swarm-hud {
      position: fixed;
      z-index: 6;
      bottom: max(20px, env(safe-area-inset-bottom));
      left: 50%;
      transform: translateX(-50%);
      pointer-events: auto;
      display: flex;
      align-items: center;
      gap: 10px;
      width: max-content;
      max-width: calc(100vw - 24px);
      padding: 8px 10px 8px 13px;
      border: 1px solid rgba(255, 255, 255, .2);
      border-radius: 999px;
      background: rgba(15, 20, 32, .84);
      color: #f0f2f8;
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, .24), 0 14px 36px rgba(0, 0, 0, .32);
      backdrop-filter: blur(18px) saturate(180%);
      -webkit-backdrop-filter: blur(18px) saturate(180%);
      transition: opacity .35s ease, transform .35s ease;
    }
    .swarm-hud-copy {
      display: flex;
      align-items: center;
      gap: 7px;
      font: 600 10.5px/1.4 "Be Vietnam Pro", system-ui, sans-serif;
      white-space: nowrap;
    }
    .swarm-hud-copy strong { color: #7dd3fc; font-size: 10.5px; font-variant-numeric: tabular-nums; }
    .swarm-pulse {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: #14ae5c;
      box-shadow: 0 0 0 4px rgba(20, 174, 92, .22);
    }
    .swarm-progress-track {
      width: 68px;
      height: 4px;
      overflow: hidden;
      border-radius: 99px;
      background: rgba(255, 255, 255, .14);
    }
    .swarm-progress-track > span {
      display: block;
      width: 0;
      height: 100%;
      border-radius: inherit;
      background: linear-gradient(90deg, #0d99ff, #7dd3fc);
      transition: width .2s ease;
    }
    .swarm-toggle-btn, .swarm-speed-btn {
      padding: 4px 9px;
      border: 1px solid rgba(255, 255, 255, .18);
      border-radius: 999px;
      background: rgba(255, 255, 255, .08);
      color: #e2e8f0;
      font: 700 9.5px/1.3 "Be Vietnam Pro", system-ui, sans-serif;
      cursor: pointer;
      white-space: nowrap;
    }
    .swarm-toggle-btn:hover, .swarm-speed-btn:hover { background: rgba(255, 255, 255, .16); color: #fff; }
    .swarm-toggle-btn[aria-pressed="false"] {
      color: #94a3b8;
      background: rgba(255, 255, 255, .04);
    }
    .swarm-skip-btn {
      padding: 5px 10px;
      border: 0;
      border-radius: 999px;
      background: #0d99ff;
      color: #fff;
      font: 700 9.5px/1.3 "Be Vietnam Pro", system-ui, sans-serif;
      cursor: pointer;
      white-space: nowrap;
    }
    .swarm-skip-btn:hover { background: #38bdf8; color: #08101e; }
    .swarm-overlay.is-complete .swarm-ruler-top { transform: translateY(-20px); opacity: 0; }
    .swarm-overlay.is-complete .swarm-ruler-left { transform: translateX(-20px); opacity: 0; }
    .swarm-overlay.is-complete .swarm-progress-track,
    .swarm-overlay.is-complete .swarm-speed-btn,
    .swarm-overlay.is-complete .swarm-skip-btn { display: none; }
    .swarm-overlay.is-complete .swarm-hud {
      top: 96px;
      bottom: auto;
      left: auto;
      right: 16px;
      transform: none;
      padding: 6px 10px;
      gap: 8px;
      opacity: .9;
    }
    .swarm-overlay.is-complete .swarm-hud:hover { opacity: 1; }
    .swarm-overlay.is-complete .swarm-hud-copy span { display: none; }
    @media (max-width: 960px) {
      .swarm-overlay.is-complete .swarm-hud {
        top: auto;
        bottom: max(12px, env(safe-area-inset-bottom));
        right: 12px;
      }
    }
    .swarm-overlay.is-exiting .swarm-hud,
    .swarm-overlay.is-exiting .swarm-cursor,
    .swarm-overlay.is-exiting .swarm-selection { opacity: 0; }
    .swarm-overlay.is-exiting .swarm-hud { transform: translate(-50%, 10px); }
    [data-swarm-target].swarm-pending { opacity: 0 !important; visibility: hidden !important; }
    [data-swarm-target].swarm-built { opacity: 1 !important; transition: opacity .28s ease; }
    @media (max-width: 560px) {
      .swarm-ruler-top, .swarm-ruler-left { display: none; }
      .swarm-intro-sub { font-size: 11px; max-width: 210px; line-height: 1.45; }
      .swarm-hud { gap: 6px; padding: 7px 10px; max-width: calc(100vw - 16px); }
      .swarm-progress-track { width: 42px; }
      .swarm-hud-copy { font-size: 10px; }
      .swarm-toggle-btn, .swarm-speed-btn, .swarm-skip-btn { padding: 6px 11px; font-size: 10px; }
    }
    @media (prefers-reduced-motion: reduce) {
      .swarm-overlay { display: none !important; }
      [data-swarm-target].swarm-pending { opacity: 1 !important; visibility: visible !important; }
    }
  `;
  document.head.appendChild(style);

  // Build overlay DOM dynamically.
  const overlay = document.createElement("div");
  overlay.id = "swarm-overlay";
  overlay.className = "swarm-overlay";
  overlay.hidden = true;
  overlay.innerHTML = `
    <div class="swarm-ruler-top" aria-hidden="true"></div>
    <div class="swarm-ruler-left" aria-hidden="true"></div>
    <div class="swarm-guide" aria-hidden="true"></div>
    <div class="swarm-frame-layer" aria-hidden="true"></div>
    <div class="swarm-cursor-layer" aria-hidden="true"></div>
    <div class="swarm-intro" role="dialog" aria-live="polite" hidden>
      <div class="swarm-intro-head"><span class="swarm-intro-emblem">LD<i>.</i></span><span>DUY.DEV // BOOT</span></div>
      <strong id="swarm-intro-pct" class="swarm-intro-pct">0%</strong>
      <div id="swarm-intro-sub" class="swarm-intro-sub"></div>
      <div class="swarm-intro-track"><span id="swarm-intro-fill"></span></div>
    </div>
    <div class="swarm-hud" aria-live="polite" hidden>
      <div class="swarm-hud-copy" role="status">
        <span class="swarm-pulse"></span>
        <strong id="swarm-progress-text">0%</strong>
      </div>
      <div class="swarm-progress-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
        <span id="swarm-progress-fill"></span>
      </div>
      <button id="swarm-toggle" class="swarm-toggle-btn" type="button" aria-pressed="true"></button>
      <button id="swarm-speed" class="swarm-speed-btn" type="button">1×</button>
      <button id="swarm-skip" class="swarm-skip-btn" type="button"></button>
    </div>
  `;
  document.body.appendChild(overlay);

  const header = document.querySelector(".site-header, header");
  const cursorLayer = overlay.querySelector(".swarm-cursor-layer");
  const frameLayer = overlay.querySelector(".swarm-frame-layer");
  const guideLine = overlay.querySelector(".swarm-guide");
  const introBox = overlay.querySelector(".swarm-intro");
  const introPct = overlay.querySelector("#swarm-intro-pct");
  const introSub = overlay.querySelector("#swarm-intro-sub");
  const introFill = overlay.querySelector("#swarm-intro-fill");
  const hud = overlay.querySelector(".swarm-hud");
  const progressText = overlay.querySelector("#swarm-progress-text");
  const progressFill = overlay.querySelector("#swarm-progress-fill");
  const progressTrack = overlay.querySelector(".swarm-progress-track");
  const toggleButton = overlay.querySelector("#swarm-toggle");
  const speedButton = overlay.querySelector("#swarm-speed");
  const skipButton = overlay.querySelector("#swarm-skip");

  const agents = userConfig.agents || [
    { name: "Frontend", color: "#a8baff" },
    { name: "Backend", color: "#38bdf8" },
    { name: "UI/UX", color: "#f59e0b" },
    { name: "DevOps", color: "#f472b6" },
    { name: "QA", color: "#10b981" },
    { name: "Database", color: "#a78bfa" },
    { name: "Fullstack", color: "#fb7185" },
    { name: "Mobile", color: "#84cc16" }
  ];

  const pending = [...targets];
  let builtCount = 0;
  let speedMultiplier = 1;
  let cursorsEnabled = true;
  let introActive = true;
  let buildingCount = 0;
  let complete = false;
  let flockRaf = 0;
  let exitTimer = 0;
  let scrollTimer = 0;
  let scrollSyncRaf = 0;
  let revealObserver;
  let langObserver;
  const activeAnimations = new Set();
  const activeFrames = new Map();
  const svgMarkup = '<svg viewBox="0 0 24 28" aria-hidden="true"><path d="M3 2.5 21 16l-7.1 1.2-3.4 7.2L3 2.5Z" fill="currentColor" stroke="#ffffff" stroke-width="1.5" stroke-linejoin="round"/></svg>';

  // Real pointer coordinates for post-loading mouse-following flock.
  const pointer = {
    x: innerWidth * 0.5,
    y: innerHeight * 0.45,
    active: false
  };

  // Persistent pool of IT-role virtual cursors.
  const flock = [];

  function getCopy() {
    const lang = userConfig.lang || currentScript?.getAttribute("data-lang") || document.documentElement.lang;
    return lang === "en"
      ? {
          intro: "IT Team • Initializing Portfolio",
          building: "Building section",
          skip: "Skip ✕",
          hideCursors: "Hide cursors",
          showCursors: "Show cursors",
          progress: "Page build progress"
        }
      : {
          intro: "Đội ngũ IT • Đang khởi tạo hồ sơ",
          building: "Đang dựng trang",
          skip: "Bỏ qua ✕",
          hideCursors: "Tắt chuột",
          showCursors: "Bật chuột",
          progress: "Tiến độ dựng trang"
        };
  }

  function syncLanguage() {
    const copy = getCopy();
    overlay.setAttribute("aria-label", copy.building);
    progressTrack.setAttribute("aria-label", copy.progress);
    introSub.textContent = copy.intro;
    skipButton.textContent = copy.skip;
    toggleButton.textContent = cursorsEnabled ? copy.hideCursors : copy.showCursors;
    toggleButton.setAttribute("aria-pressed", String(cursorsEnabled));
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
    const x = Math.max(22, Math.min(rect.left, innerWidth - 34));
    const y = Math.max(minTop + 22, Math.min(rect.top, innerHeight - 34));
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

  function initFlock() {
    if (flock.length) return;
    const count = innerWidth < 600 ? 5 : agents.length;
    const cx = innerWidth / 2;
    const cy = innerHeight / 2;
    for (let i = 0; i < count; i++) {
      const config = agents[i];
      const node = document.createElement("div");
      node.className = "swarm-cursor";
      node.style.setProperty("--swarm-color", config.color);
      node.innerHTML = svgMarkup + `<span class="swarm-cursor-tag">${config.name}</span>`;
      cursorLayer.appendChild(node);
      const angle = (i / count) * Math.PI * 2;
      const radius = innerWidth < 600 ? 115 : 165;
      const x = cx + Math.cos(angle) * radius;
      const y = cy + Math.sin(angle) * (radius * 0.68);
      const agent = {
        ...config,
        node,
        x,
        y,
        busy: false,
        angle,
        spread: 65 + (i % 3) * 42 + Math.random() * 28,
        speed: 0.055 + (i % 4) * 0.015,
        phase: i * 0.9
      };
      placeCursor(agent, x, y);
      flock.push(agent);
    }
  }

  // Continuous rAF loop: idle IT-role cursors smoothly flock around the user's real mouse!
  function startFlockLoop() {
    if (flockRaf || !cursorsEnabled) return;
    function tick(now) {
      if (!cursorsEnabled) {
        flockRaf = 0;
        return;
      }
      if (!introActive && cursorsEnabled) {
        const t = now * 0.0012;
        for (let i = 0; i < flock.length; i++) {
          const agent = flock[i];
          if (agent.busy) continue;
          const a = agent.angle + Math.sin(t * 0.8 + agent.phase) * 0.32;
          const r = agent.spread + Math.cos(t * 1.1 + agent.phase) * 14;
          const targetX = Math.max(18, Math.min(innerWidth - 95, pointer.x + Math.cos(a) * r));
          const targetY = Math.max(22, Math.min(innerHeight - 48, pointer.y + Math.sin(a) * r * 0.72));
          const nx = agent.x + (targetX - agent.x) * agent.speed;
          const ny = agent.y + (targetY - agent.y) * agent.speed;
          placeCursor(agent, nx, ny);
        }
      }
      flockRaf = window.requestAnimationFrame(tick);
    }
    flockRaf = window.requestAnimationFrame(tick);
  }

  function moveCursorToElement(agent, element) {
    const startX = agent.x;
    const startY = agent.y;
    const duration = (260 + Math.random() * 100) / speedMultiplier;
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
    agent.busy = true;
    await moveCursorToElement(agent, element);
    if (complete) {
      agent.busy = false;
      return;
    }
    const anchor = getAnchorForElement(element);
    guideLine.style.transform = `translate3d(${Math.round(anchor.rect.left)}px, 0, 0)`;
    guideLine.classList.add("is-active");

    const frame = document.createElement("div");
    frame.className = "swarm-selection";
    frame.style.setProperty("--swarm-color", agent.color);
    frame.innerHTML = `
      <i class="swarm-handle tl"></i><i class="swarm-handle tr"></i>
      <i class="swarm-handle bl"></i><i class="swarm-handle br"></i>
      <span class="swarm-size">${Math.round(anchor.rect.width)} × ${Math.round(anchor.rect.height)}</span>
    `;
    applyFrameAndCursor(frame, agent, anchor);
    frameLayer.appendChild(frame);
    activeFrames.set(frame, { element, agent });

    await runAnimation(frame, [{ transform: "scale(.035)" }, { transform: "scale(1)" }], {
      duration: 280 / speedMultiplier,
      easing: "cubic-bezier(.22,1,.36,1)",
      fill: "forwards"
    });
    activeFrames.delete(frame);
    frame.remove();
    agent.busy = false;
    if (complete) return;
    revealElement(element);
  }

  function cleanupListeners() {
    clearTimeout(exitTimer);
    clearTimeout(scrollTimer);
    window.cancelAnimationFrame(scrollSyncRaf);
    window.cancelAnimationFrame(flockRaf);
    scrollSyncRaf = 0;
    flockRaf = 0;
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("pointermove", onPointerMove);
    document.removeEventListener("keydown", onKeydown);
    window.removeEventListener("resize", onScroll);
    revealObserver?.disconnect();
    langObserver?.disconnect();
  }

  function finishAll() {
    if (complete) return;
    complete = true;
    guideLine.classList.remove("is-active");
    overlay.classList.add("is-complete");
    document.documentElement.classList.remove("swarm-running");
    frameLayer.replaceChildren();
    activeFrames.clear();
    flock.forEach((agent) => { agent.busy = false; });
    startFlockLoop();
    // Keep the virtual IT-role cursors following the real mouse + toggle button visible!
  }

  async function buildBatch(batch) {
    if (!batch.length || complete) return;
    buildingCount += 1;

    const freeAgents = flock.filter((a) => !a.busy);
    const pool = freeAgents.length ? freeAgents : flock;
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

    buildingCount = Math.max(0, buildingCount - 1);
    if (complete) return;
    if (buildingCount === 0) {
      guideLine.classList.remove("is-active");
      revealPassedPending();
      if (!pending.length) {
        finishAll();
      } else {
        const more = visiblePending();
        if (more.length) buildBatch(more);
      }
    }
  }

  async function runPhusaIntroAndHero() {
    overlay.hidden = false;
    overlay.classList.add("is-splash");
    introBox.hidden = false;
    hud.hidden = true;
    initFlock();

    const duration = 1150;
    const startTime = performance.now();

    // Animate 0 -> 100% + gentle inward cursor orbit around the centered LD badge.
    await new Promise((resolve) => {
      function tick(now) {
        if (complete) {
          resolve();
          return;
        }
        const t = Math.min(1, (now - startTime) / duration);
        const eased = 1 - Math.pow(1 - t, 2.2);
        const pct = Math.round(eased * 100);
        introPct.textContent = `${pct}%`;
        introFill.style.width = `${pct}%`;

        const cx = innerWidth / 2;
        const cy = innerHeight / 2;
        const isNarrow = innerWidth < 600;
        const rx = isNarrow ? Math.min(155, innerWidth * 0.4) : Math.min(290, innerWidth * 0.36);
        const ry = isNarrow ? Math.min(215, innerHeight * 0.27) : Math.min(185, innerHeight * 0.26);
        const shrink = 1 - eased * 0.06;
        for (let i = 0; i < flock.length; i++) {
          const a = flock[i].angle + eased * 0.35;
          const px = cx + Math.cos(a) * rx * shrink - 42;
          const py = cy + Math.sin(a) * ry * shrink - 14;
          placeCursor(
            flock[i],
            Math.max(10, Math.min(innerWidth - 96, px)),
            Math.max(14, Math.min(innerHeight - 40, py))
          );
        }

        if (t < 1) {
          window.requestAnimationFrame(tick);
        } else {
          resolve();
        }
      }
      window.requestAnimationFrame(tick);
    });

    if (complete) return;

    // Fade out intro badge and reveal the page + rulers + bottom HUD + mouse-following flock.
    introBox.classList.add("is-leaving");
    overlay.classList.add("is-fade");
    await new Promise((r) => window.setTimeout(r, 420));
    if (complete) return;

    introActive = false;
    introBox.hidden = true;
    introBox.classList.remove("is-leaving");
    overlay.classList.remove("is-splash", "is-fade");
    hud.hidden = false;
    startFlockLoop();

    // Build visible hero/header elements with the IT-role Swarm cursors, then auto-complete remaining sections smoothly!
    const heroBatch = visiblePending();
    if (heroBatch.length) {
      await buildBatch(heroBatch);
    }
    if (!complete && pending.length) {
      window.setTimeout(() => {
        if (complete || !pending.length) return;
        pending.splice(0, pending.length).forEach((el) => {
          el.classList.remove("swarm-pending");
          el.classList.add("swarm-built");
        });
        builtCount = targets.length;
        updateProgress();
        finishAll();
        if (window.innerWidth <= 768) {
          setCursorsEnabled(false);
        }
      }, 350);
    } else if (complete && window.innerWidth <= 768) {
      setCursorsEnabled(false);
    }
  }

  function setCursorsEnabled(enabled) {
    cursorsEnabled = enabled;
    cursorLayer.hidden = !enabled;
    if (enabled) {
      startFlockLoop();
    } else if (flockRaf) {
      window.cancelAnimationFrame(flockRaf);
      flockRaf = 0;
    }
    syncLanguage();
  }

  function revealEverything() {
    if (complete) {
      setCursorsEnabled(!cursorsEnabled);
      return;
    }
    introActive = false;
    clearTimeout(exitTimer);
    activeAnimations.forEach((animation) => animation.cancel());
    targets.forEach((element) => {
      if (!element.classList.contains("swarm-built")) {
        element.classList.remove("swarm-pending");
        element.classList.add("swarm-built");
      }
    });
    builtCount = targets.length;
    updateProgress();
    pending.length = 0;
    overlay.hidden = false;
    overlay.classList.remove("is-exiting", "is-splash", "is-fade");
    introBox.hidden = true;
    hud.hidden = false;
    initFlock();
    startFlockLoop();
    finishAll();
  }

  function onPointerMove(event) {
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.active = true;
  }

  function onScroll() {
    if (!scrollSyncRaf) {
      scrollSyncRaf = window.requestAnimationFrame(() => {
        scrollSyncRaf = 0;
        syncActiveFrames();
        revealPassedPending();
      });
    }
    if (introActive || complete) return;
    clearTimeout(scrollTimer);
    scrollTimer = window.setTimeout(() => {
      const batch = visiblePending();
      if (batch.length && buildingCount === 0) {
        buildBatch(batch);
      } else if (!pending.length && buildingCount === 0) {
        finishAll();
      }
    }, 50);
  }

  function onKeydown(event) {
    if (event.key === "Escape") revealEverything();
  }

  speedButton.addEventListener("click", () => {
    speedMultiplier = speedMultiplier === 1 ? 2 : speedMultiplier === 2 ? 3 : 1;
    speedButton.textContent = `${speedMultiplier}×`;
  });
  toggleButton.addEventListener("click", () => setCursorsEnabled(!cursorsEnabled));

  targets.forEach((element) => element.classList.add("swarm-pending"));
  syncLanguage();
  document.documentElement.classList.add("swarm-running");
  skipButton.addEventListener("click", revealEverything);
  window.addEventListener("pointermove", onPointerMove, { passive: true });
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
        if (introActive || complete || buildingCount > 0) return;
        if (entries.some((entry) => entry.isIntersecting && pending.includes(entry.target))) {
          const batch = visiblePending();
          if (batch.length) buildBatch(batch);
        }
      },
      { rootMargin: "0px 0px 32px 0px", threshold: 0 }
    );
    targets.forEach((element) => revealObserver.observe(element));
  }

  runPhusaIntroAndHero();
})();
