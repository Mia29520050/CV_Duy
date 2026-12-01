(() => {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const overlay = document.getElementById("swarm-overlay");
  if (!overlay || reducedMotion) return;

  const cursorLayer = overlay.querySelector(".swarm-cursor-layer");
  const frameLayer = overlay.querySelector(".swarm-frame-layer");
  const statusText = document.getElementById("swarm-status-text");
  const progressText = document.getElementById("swarm-progress-text");
  const progressFill = document.getElementById("swarm-progress-fill");
  const progressTrack = overlay.querySelector('[role="progressbar"]');
  const skipButton = document.getElementById("swarm-skip");
  const language = document.documentElement.lang === "en" ? "en" : "vi";
  const copy = language === "en"
    ? { title: "Rebuilding your profile", skip: "Skip", done: "Profile ready" }
    : { title: "Đang dựng hồ sơ", skip: "Bỏ qua", done: "Hồ sơ đã sẵn sàng" };
  const agents = [
    { name: "Duy", color: "#a8baff" },
    { name: "UI", color: "#f0b86d" },
    { name: "Dev", color: "#f49ac2" },
    { name: "QA", color: "#7bd6ce" }
  ];
  const targets = Array.from(document.querySelectorAll("[data-swarm-target]"))
    .map((element) => ({ element, rect: element.getBoundingClientRect() }))
    .filter(({ rect }) => rect.width > 12 && rect.height > 8 && rect.bottom > 0 && rect.top < window.innerHeight)
    .sort((a, b) => a.rect.top - b.rect.top || a.rect.left - b.rect.left);

  if (!targets.length) return;

  let complete = false;
  let finishedCount = 0;
  const activeAnimations = new Set();
  const pending = [...targets];
  const nodes = [];
  const frames = [];
  let fallbackTimer;
  const svgMarkup = '<svg viewBox="0 0 24 28" aria-hidden="true"><path d="M3 2.5 21 16l-7.1 1.2-3.4 7.2L3 2.5Z" fill="currentColor" stroke="#10131d" stroke-width="1.6" stroke-linejoin="round"/></svg>';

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

  async function moveCursor(agent, x, y, duration) {
    const start = `translate3d(${agent.x}px,${agent.y}px,0)`;
    const end = `translate3d(${x}px,${y}px,0)`;
    await runAnimation(agent.node, [{ transform: start }, { transform: end }], {
      duration, easing: "cubic-bezier(.18,.8,.25,1)", fill: "forwards"
    });
    placeCursor(agent, x, y);
  }

  function updateProgress() {
    const percent = Math.round(finishedCount / targets.length * 100);
    progressText.textContent = `${percent}%`;
    progressFill.style.width = `${percent}%`;
    progressTrack.setAttribute("aria-valuenow", String(percent));
  }

  function finish() {
    if (complete) return;
    complete = true;
    clearTimeout(fallbackTimer);
    document.removeEventListener("keydown", onKeydown);
    window.removeEventListener("resize", finish);
    activeAnimations.forEach((animation) => animation.cancel());
    targets.forEach(({ element }) => {
      element.classList.remove("swarm-pending");
      element.classList.add("swarm-built");
    });
    document.documentElement.classList.remove("swarm-running");
    statusText.textContent = copy.done;
    progressText.textContent = "100%";
    progressFill.style.width = "100%";
    progressTrack.setAttribute("aria-valuenow", "100");
    overlay.classList.add("is-exiting");
    window.setTimeout(() => {
      overlay.hidden = true;
      overlay.classList.remove("is-exiting");
      cursorLayer.replaceChildren();
      frameLayer.replaceChildren();
      targets.forEach(({ element }) => element.classList.remove("swarm-built"));
    }, 420);
  }

  function onKeydown(event) {
    if (event.key === "Escape") finish();
  }

  function makeAgent(config, index) {
    const node = document.createElement("div");
    node.className = "swarm-cursor";
    node.style.setProperty("--swarm-color", config.color);
    node.innerHTML = svgMarkup + `<span class="swarm-cursor-tag">${config.name}</span>`;
    cursorLayer.appendChild(node);
    const edgeX = index % 2 ? window.innerWidth - 28 : 18;
    const edgeY = index < 2 ? 18 : window.innerHeight - 80;
    const agent = { ...config, node, x: edgeX, y: edgeY };
    placeCursor(agent, edgeX, edgeY);
    return agent;
  }

  async function buildOne(agent, target) {
    if (complete) return;
    const rect = target.element.getBoundingClientRect();
    const x = Math.max(4, Math.min(rect.left, window.innerWidth - 30));
    const y = Math.max(4, Math.min(rect.top, window.innerHeight - 30));
    await moveCursor(agent, x, y, 340 + Math.random() * 130);
    if (complete) return;

    const frame = document.createElement("div");
    frame.className = "swarm-selection";
    frame.style.setProperty("--swarm-color", agent.color);
    frame.style.left = `${rect.left}px`;
    frame.style.top = `${rect.top}px`;
    frame.style.width = `${rect.width}px`;
    frame.style.height = `${rect.height}px`;
    frame.innerHTML = `<span class="swarm-size">${Math.round(rect.width)} × ${Math.round(rect.height)}</span>`;
    frameLayer.appendChild(frame);
    frames.push(frame);
    target.element.classList.remove("swarm-pending");
    target.element.classList.add("swarm-built");
    await runAnimation(frame, [{ transform: "scale(.035)" }, { transform: "scale(1)" }], {
      duration: 290, easing: "cubic-bezier(.22,1,.36,1)", fill: "forwards"
    });
    frame.remove();
    finishedCount += 1;
    updateProgress();
  }

  async function worker(agent) {
    while (pending.length && !complete) {
      const target = pending.shift();
      await buildOne(agent, target);
    }
  }

  targets.forEach(({ element }) => element.classList.add("swarm-pending"));
  overlay.hidden = false;
  overlay.setAttribute("aria-label", copy.title);
  statusText.textContent = copy.title;
  skipButton.textContent = copy.skip;
  document.documentElement.classList.add("swarm-running");
  const activeAgents = agents.slice(0, Math.min(agents.length, targets.length)).map(makeAgent);
  skipButton.addEventListener("click", finish, { once: true });
  document.addEventListener("keydown", onKeydown);
  window.addEventListener("resize", finish, { once: true });
  fallbackTimer = window.setTimeout(finish, 5200);
  Promise.all(activeAgents.map(worker)).then(() => {
    if (!complete) window.setTimeout(finish, 180);
  }).catch(finish);
})();
