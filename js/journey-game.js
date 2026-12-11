(() => {
  const canvas = document.getElementById("journey-canvas");
  if (!canvas) return;

  const context = canvas.getContext("2d");
  if (!context) return;

  const LEVELS = [
    {
      name: "EDUCATION",
      title: "01 / EDUCATION",
      environment: "city",
      subtitle: "The first coordinates",
      facts: ["ADA University", "English for Academic Purposes Program (EAPP)", "Chemistry and Biology Lyceum"],
      theme: { top: "#07100b", bottom: "#102019", far: "#0b1710", near: "#10251a", ground: "#0b1710", glow: "#00a86b", soft: "#78d7a4" },
      hazards: [[435, 76], [870, 82], [1300, 72], [1650, 68]],
      platforms: [[280, 294, 132], [660, 270, 142], [1060, 292, 148], [1460, 266, 136]],
      movingPlatforms: [[520, 242, 122, "x", 72, 0.016, 0.2], [1190, 230, 124, "y", 34, 0.014, 1.4]],
      coins: [[205, 316], [345, 250], [700, 225], [1100, 248], [1485, 224], [1780, 320]],
      checkpoints: [700, 1160, 1510]
    },
    {
      name: "ACHIEVEMENTS",
      title: "02 / ACHIEVEMENTS",
      environment: "vault",
      subtitle: "A score earned through focus",
      facts: ["DİM University Entrance Exam", "601 points"],
      theme: { top: "#080b13", bottom: "#0e1a18", far: "#101926", near: "#13261d", ground: "#0c1713", glow: "#28bb82", soft: "#9ce9bd" },
      hazards: [[385, 88], [780, 98], [1205, 92], [1600, 88]],
      platforms: [[230, 278, 142], [565, 252, 146], [1010, 278, 150], [1450, 248, 140]],
      movingPlatforms: [[820, 236, 126, "x", 65, 0.019, 1.8], [1740, 226, 116, "y", 30, 0.016, 0.5]],
      coins: [[270, 236], [610, 207], [850, 318], [1055, 232], [1490, 204], [1815, 316]],
      checkpoints: [650, 1050, 1430]
    },
    {
      name: "MMA & SPORTS",
      title: "03 / MMA & SPORTS",
      environment: "arena",
      subtitle: "Discipline in motion",
      facts: ["I actively practice MMA.", "I follow UFC and professional fighters.", "Combat sports and athletic development are important parts of my lifestyle."],
      theme: { top: "#0b1009", bottom: "#1b2112", far: "#151d11", near: "#242d16", ground: "#141a0f", glow: "#8ebf56", soft: "#c4e982" },
      hazards: [[470, 100], [900, 78], [1310, 104], [1695, 76]],
      platforms: [[310, 274, 140], [650, 288, 138], [1010, 254, 152], [1390, 278, 140]],
      movingPlatforms: [[545, 230, 124, "y", 36, 0.017, 1], [1160, 218, 132, "x", 72, 0.015, 2.5]],
      coins: [[245, 316], [370, 220], [710, 244], [1085, 205], [1455, 234], [1805, 320]],
      checkpoints: [700, 1120, 1500]
    },
    {
      name: "INTERESTS",
      title: "04 / INTERESTS",
      environment: "grove",
      subtitle: "A world of questions",
      facts: ["Mathematics", "Technology and programming", "Sports and fitness"],
      theme: { top: "#06100c", bottom: "#102319", far: "#0c1a12", near: "#12301c", ground: "#0c1a11", glow: "#8ebf56", soft: "#c4e982" },
      hazards: [[400, 94], [800, 82], [1205, 100], [1610, 84]],
      platforms: [[245, 274, 140], [560, 290, 142], [915, 264, 150], [1295, 284, 142]],
      movingPlatforms: [[455, 222, 118, "x", 54, 0.018, 2.2], [1015, 220, 126, "y", 40, 0.016, 0.4], [1510, 225, 124, "x", 58, 0.019, 1]],
      coins: [[215, 316], [300, 218], [625, 244], [990, 204], [1360, 230], [1780, 318]],
      checkpoints: [650, 1030, 1450],
      secret: [1135, 305]
    }
  ];

  const WORLD_WIDTH = 2080;
  const WIDTH = canvas.width;
  const HEIGHT = canvas.height;
  const GROUND_Y = 360;
  const PLAYER_WIDTH = 25;
  const PLAYER_HEIGHT = 35;
  const MAX_SPEED = 5.1;
  const GRAVITY = 0.54;
  const JUMP_SPEED = -13.6;
  const MAX_LIVES = 3;
  const SAVE_KEY = "ramin-journey-save-v2";

  const screens = Object.fromEntries(
    [...document.querySelectorAll("[data-game-screen]")].map((screen) => [screen.dataset.gameScreen, screen])
  );
  const startButton = document.getElementById("journey-start");
  const continueButton = document.getElementById("journey-continue");
  const levelSelectButton = document.getElementById("journey-open-levels");
  const instructionsButton = document.getElementById("journey-open-instructions");
  const pauseButton = document.getElementById("journey-pause");
  const resumeButton = document.getElementById("journey-resume");
  const restartButton = document.getElementById("journey-restart");
  const pauseRestartButton = document.getElementById("journey-pause-restart");
  const soundButton = document.getElementById("journey-sound");
  const levelOutput = document.getElementById("journey-level");
  const scoreOutput = document.getElementById("journey-score");
  const bestOutput = document.getElementById("journey-best");
  const coinsOutput = document.getElementById("journey-coins");
  const healthOutput = document.getElementById("journey-health");
  const unlockedOutput = document.getElementById("journey-unlocked-count");
  const progressFill = document.getElementById("journey-progress-fill");
  const stageMarkers = document.querySelectorAll("[data-stage-marker]");
  const statusOutput = document.getElementById("journey-status");
  const saveStatus = document.getElementById("journey-save-status");
  const unlockList = document.getElementById("journey-unlock-list");
  const levelGrid = document.getElementById("journey-level-grid");
  const resultKicker = document.getElementById("journey-result-kicker");
  const resultTitle = document.getElementById("journey-result-title");
  const resultFacts = document.getElementById("journey-result-facts");
  const resultContinue = document.getElementById("journey-result-continue");
  const resultSecret = document.getElementById("journey-secret-note");
  const finalProfile = document.getElementById("journey-final-profile");

  const keys = new Set();
  const touch = { left: false, right: false };
  const particles = [];
  let phase = "menu";
  let levelIndex = 0;
  let score = 0;
  let totalCoins = 0;
  let levelCoins = 0;
  let levelScore = 0;
  let unlockedCount = 0;
  let completed = LEVELS.map(() => false);
  let secretFound = false;
  let bestScore = 0;
  let level = null;
  let player = null;
  let lives = MAX_LIVES;
  let checkpointX = 52;
  let cameraX = 0;
  let cameraShake = 0;
  let jumpBufferFrames = 0;
  let coyoteFrames = 0;
  let jumpHeld = false;
  let muted = true;
  let audioContext = null;
  let hitCooldown = 0;
  let lastFrameTime = 0;
  let animationTime = 0;
  let saveAvailable = true;

  function makeLevel(index) {
    const data = LEVELS[index];
    const platforms = [
      { x: 0, y: GROUND_Y, w: WORLD_WIDTH, h: HEIGHT - GROUND_Y, ground: true, dx: 0, dy: 0 },
      ...data.platforms.map(([x, y, w], id) => ({ id: `static-${id}`, x, y, w, h: 13, dx: 0, dy: 0 }))
    ];
    data.movingPlatforms.forEach(([x, y, w, axis, distance, speed, phaseOffset], id) => {
      platforms.push({
        id: `moving-${id}`,
        x,
        y,
        baseX: x,
        baseY: y,
        w,
        h: 13,
        axis,
        distance,
        speed,
        phase: phaseOffset,
        dx: 0,
        dy: 0
      });
    });

    return {
      ...data,
      worldWidth: WORLD_WIDTH,
      platforms,
      hazards: data.hazards.map(([x, w]) => ({ x, y: GROUND_Y - 20, w, h: 20 })),
      checkpoints: data.checkpoints,
      coins: data.coins.map(([x, y]) => ({ x, y, collected: false })),
      secret: data.secret ? { x: data.secret[0], y: data.secret[1], collected: secretFound } : null,
      goalX: 1880
    };
  }

  function loadProgress() {
    try {
      const raw = window.localStorage.getItem(SAVE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (!saved || saved.version !== 2) return;
      if (Array.isArray(saved.completed) && saved.completed.length === LEVELS.length) {
        completed = saved.completed.map((value) => value === true);
      }
      unlockedCount = completed.reduce((count, value, index) => {
        if (index === count && value) return count + 1;
        return count;
      }, 0);
      secretFound = saved.secretFound === true;
      bestScore = Number.isFinite(saved.bestScore) && saved.bestScore >= 0 ? saved.bestScore : 0;
      saveStatus.textContent = "· PROGRESS SAVED";
    } catch (error) {
      saveAvailable = false;
      saveStatus.textContent = "· SAVE UNAVAILABLE";
      console.warn("Ramin's Journey could not read saved progress.", error);
    }
  }

  function persistProgress() {
    if (!saveAvailable) return;
    try {
      window.localStorage.setItem(SAVE_KEY, JSON.stringify({
        version: 2,
        completed,
        unlockedCount,
        secretFound,
        bestScore
      }));
      saveStatus.textContent = "· PROGRESS SAVED";
    } catch (error) {
      saveAvailable = false;
      saveStatus.textContent = "· SAVE UNAVAILABLE";
      console.warn("Ramin's Journey could not save progress.", error);
    }
  }

  function makePlayer() {
    return {
      x: 52,
      y: GROUND_Y - PLAYER_HEIGHT,
      vx: 0,
      vy: 0,
      grounded: false,
      standingPlatform: null,
      landingFrames: 0,
      collectFrames: 0
    };
  }

  function resetPlayer(x = 52) {
    player = makePlayer();
    player.x = x;
    checkpointX = x;
    cameraX = Math.max(0, x - WIDTH * 0.36);
    hitCooldown = 0;
    coyoteFrames = 0;
  }

  function showScreen(name) {
    Object.entries(screens).forEach(([key, screen]) => {
      screen.hidden = key !== name;
    });
  }

  function updateHud() {
    levelOutput.textContent = phase === "menu" ? "READY"
      : phase === "victory" ? "COMPLETE"
        : `${String(levelIndex + 1).padStart(2, "0")} / 04`;
    scoreOutput.textContent = String(score).padStart(5, "0");
    bestOutput.textContent = String(Math.max(bestScore, score)).padStart(5, "0");
    coinsOutput.textContent = String(totalCoins);
    healthOutput.textContent = "● ".repeat(lives).trim() + (lives < MAX_LIVES ? ` ${"○ ".repeat(MAX_LIVES - lives).trim()}` : "");
    healthOutput.setAttribute("aria-label", `${lives} of ${MAX_LIVES} lives remaining`);
    unlockedOutput.textContent = String(unlockedCount);
    progressFill.style.width = `${(unlockedCount / LEVELS.length) * 100}%`;
    stageMarkers.forEach((marker, index) => {
      marker.classList.toggle("is-unlocked", completed[index]);
      marker.classList.toggle("is-current", phase === "playing" && index === levelIndex);
    });
    pauseButton.disabled = phase !== "playing";
    restartButton.disabled = !["playing", "paused"].includes(phase);
    continueButton.textContent = unlockedCount === LEVELS.length ? "REPLAY JOURNEY ↗" : `CONTINUE · WORLD ${String(unlockedCount + 1).padStart(2, "0")} ↗`;
  }

  function addUnlockCard(index, animate = true) {
    if (unlockList.querySelector(`[data-unlock-level="${index}"]`)) return;
    const hint = unlockList.querySelector(".journey-lock-hint");
    if (hint) hint.remove();

    const note = LEVELS[index];
    const card = document.createElement("article");
    card.className = "journey-unlock-card";
    card.dataset.unlockLevel = String(index);
    if (!animate) card.classList.add("is-restored");
    const heading = document.createElement("h3");
    heading.textContent = note.title;
    const list = document.createElement("ul");
    note.facts.forEach((fact) => {
      const item = document.createElement("li");
      item.textContent = fact;
      list.append(item);
    });
    card.append(heading, list);
    unlockList.append(card);
  }

  function addSecretCard(animate = true) {
    if (!secretFound || unlockList.querySelector(".journey-secret-card")) return;
    const hint = unlockList.querySelector(".journey-lock-hint");
    if (hint) hint.remove();
    const card = document.createElement("article");
    card.className = "journey-unlock-card journey-secret-card";
    if (!animate) card.classList.add("is-restored");
    card.innerHTML = "<h3>SECRET SIGNAL</h3><ul><li>I actively practice MMA — it is part of my life beyond following UFC.</li></ul>";
    unlockList.append(card);
  }

  function restoreUnlockCards() {
    unlockList.replaceChildren();
    let restored = false;
    completed.forEach((isComplete, index) => {
      if (!isComplete) return;
      addUnlockCard(index, false);
      restored = true;
    });
    if (secretFound) {
      addSecretCard(false);
      restored = true;
    }
    if (!restored) {
      const hint = document.createElement("p");
      hint.className = "journey-lock-hint";
      hint.textContent = "Complete a world to decrypt its profile data. Your discoveries will collect here.";
      unlockList.append(hint);
    }
  }

  function buildLevelSelect() {
    levelGrid.replaceChildren();
    LEVELS.forEach((item, index) => {
      const button = document.createElement("button");
      const accessible = index <= unlockedCount;
      button.type = "button";
      button.className = `journey-level-card${accessible ? " is-available" : " is-locked"}${completed[index] ? " is-complete" : ""}`;
      button.disabled = !accessible;
      button.dataset.level = String(index);
      button.setAttribute("aria-label", `${item.name}, ${accessible ? completed[index] ? "completed" : "available" : "locked"}`);
      const number = document.createElement("span");
      number.className = "journey-level-number";
      number.textContent = `WORLD ${String(index + 1).padStart(2, "0")}`;
      const title = document.createElement("strong");
      title.textContent = item.name;
      const status = document.createElement("small");
      status.textContent = completed[index] ? "CLEARED · REPLAY" : accessible ? "READY TO PLAY" : "LOCKED";
      button.append(number, title, status);
      levelGrid.append(button);
    });
  }

  function startLevel(index) {
    if (index > unlockedCount || index < 0 || index >= LEVELS.length) return;
    levelIndex = index;
    level = makeLevel(index);
    levelCoins = 0;
    levelScore = 0;
    lives = MAX_LIVES;
    resetPlayer();
    phase = "playing";
    keys.clear();
    touch.left = false;
    touch.right = false;
    jumpBufferFrames = 0;
    jumpHeld = false;
    showScreen(null);
    updateHud();
    statusOutput.textContent = `${level.subtitle}. Reach the portal and avoid the hazards.`;
    canvas.focus({ preventScroll: true });
  }

  function nextLevelIndex() {
    const next = completed.findIndex((isComplete) => !isComplete);
    return next === -1 ? 0 : next;
  }

  function returnToMenu() {
    phase = "menu";
    keys.clear();
    touch.left = false;
    touch.right = false;
    jumpHeld = false;
    showScreen("menu");
    updateHud();
    statusOutput.textContent = "Choose a world when you are ready.";
  }

  function openLevelSelect() {
    phase = "menu";
    buildLevelSelect();
    showScreen("level-select");
  }

  function openInstructions() {
    phase = "menu";
    showScreen("instructions");
  }

  function pauseGame() {
    if (phase !== "playing") return;
    phase = "paused";
    keys.clear();
    touch.left = false;
    touch.right = false;
    jumpHeld = false;
    showScreen("pause");
    updateHud();
    statusOutput.textContent = "Run paused.";
  }

  function resumeGame() {
    if (phase !== "paused") return;
    phase = "playing";
    showScreen(null);
    updateHud();
    canvas.focus({ preventScroll: true });
  }

  function showFacts(facts) {
    resultFacts.replaceChildren();
    facts.forEach((fact) => {
      const item = document.createElement("p");
      item.textContent = fact;
      resultFacts.append(item);
    });
  }

  function completeLevel() {
    if (phase !== "playing") return;
    phase = "complete";
    completed[levelIndex] = true;
    while (unlockedCount < LEVELS.length && completed[unlockedCount]) unlockedCount += 1;
    bestScore = Math.max(bestScore, score);
    persistProgress();
    addUnlockCard(levelIndex);
    resultKicker.textContent = `WORLD ${String(levelIndex + 1).padStart(2, "0")} CLEARED · PROFILE DATA DECRYPTED`;
    resultTitle.textContent = LEVELS[levelIndex].title;
    showFacts(LEVELS[levelIndex].facts);
    finalProfile.hidden = true;
    resultSecret.hidden = !secretFound;
    resultContinue.innerHTML = levelIndex === LEVELS.length - 1
      ? 'MEET RAMIN <span aria-hidden="true">→</span>'
      : 'NEXT WORLD <span aria-hidden="true">→</span>';
    document.getElementById("journey-result-replay").hidden = false;
    document.getElementById("journey-result-menu").hidden = false;
    createBurst(player.x + PLAYER_WIDTH / 2, player.y + PLAYER_HEIGHT / 2, 36, "#9ce9bd");
    cameraShake = 7;
    showScreen("result");
    updateHud();
    statusOutput.textContent = `${LEVELS[levelIndex].name} complete. New profile information unlocked and saved.`;
    playTone(680, 0.17, "sine");
    window.setTimeout(() => playTone(920, 0.22, "sine"), 100);
  }

  function showVictory() {
    phase = "victory";
    resultKicker.textContent = "ALL WORLDS CLEARED · FINAL PROFILE UNLOCKED";
    resultTitle.textContent = "MEET RAMIN";
    finalProfile.hidden = false;
    showFacts(LEVELS.flatMap((item) => item.facts));
    resultSecret.hidden = !secretFound;
    resultContinue.innerHTML = 'PLAY AGAIN <span aria-hidden="true">↻</span>';
    document.getElementById("journey-result-replay").hidden = true;
    document.getElementById("journey-result-menu").hidden = false;
    const completion = document.createElement("article");
    completion.className = "journey-complete";
    completion.innerHTML = "<h3>Journey complete</h3><p>Four worlds. One story, uncovered one jump at a time.</p>";
    if (!unlockList.querySelector(".journey-complete")) unlockList.append(completion);
    createBurst(player.x + PLAYER_WIDTH / 2, player.y + PLAYER_HEIGHT / 2, 90, "#c4e982");
    cameraShake = 12;
    showScreen("result");
    updateHud();
    statusOutput.textContent = "All worlds cleared. Ramin's full profile is now unlocked.";
    playTone(520, 0.2, "triangle");
    window.setTimeout(() => playTone(780, 0.25, "triangle"), 120);
    window.setTimeout(() => playTone(1040, 0.3, "triangle"), 260);
  }

  function continueFromResult() {
    if (phase === "victory") {
      startLevel(0);
      return;
    }
    if (phase !== "complete") return;
    if (levelIndex === LEVELS.length - 1) showVictory();
    else startLevel(levelIndex + 1);
  }

  function restartLevel() {
    if (!["playing", "paused"].includes(phase)) return;
    score = Math.max(0, score - levelScore);
    totalCoins = Math.max(0, totalCoins - levelCoins);
    startLevel(levelIndex);
  }

  function collectSecret() {
    if (!level.secret || level.secret.collected) return;
    level.secret.collected = true;
    secretFound = true;
    score += 500;
    levelScore += 500;
    player.collectFrames = 24;
    persistProgress();
    addSecretCard();
    updateHud();
    statusOutput.textContent = "Secret signal found. A hidden profile note has been saved.";
    createBurst(level.secret.x, level.secret.y, 30, "#c4e982");
    cameraShake = 4;
    playTone(1040, 0.22, "triangle");
  }

  function ensureAudio() {
    if (muted) return false;
    const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextConstructor) return false;
    if (!audioContext) audioContext = new AudioContextConstructor();
    if (audioContext.state === "suspended") audioContext.resume();
    return true;
  }

  function playTone(frequency, duration, type = "square") {
    if (!ensureAudio()) return;
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.045, audioContext.currentTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + duration);
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start();
    oscillator.stop(audioContext.currentTime + duration + 0.02);
  }

  function toggleSound() {
    muted = !muted;
    soundButton.textContent = muted ? "SOUND: OFF" : "SOUND: ON";
    soundButton.setAttribute("aria-pressed", String(!muted));
    if (!muted) playTone(620, 0.09, "sine");
  }

  function createBurst(x, y, count, color = "#78d7a4") {
    for (let i = 0; i < count; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1 + Math.random() * 4;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1,
        life: 32 + Math.random() * 24,
        maxLife: 56,
        size: 2 + Math.random() * 3,
        color
      });
    }
  }

  function updateParticles(scale) {
    for (let i = particles.length - 1; i >= 0; i -= 1) {
      const particle = particles[i];
      particle.x += particle.vx * scale;
      particle.y += particle.vy * scale;
      particle.vy += 0.08 * scale;
      particle.life -= scale;
      if (particle.life <= 0) particles.splice(i, 1);
    }
  }

  function intersects(rectA, rectB) {
    return rectA.x < rectB.x + rectB.w
      && rectA.x + rectA.w > rectB.x
      && rectA.y < rectB.y + rectB.h
      && rectA.y + rectA.h > rectB.y;
  }

  function updateMovingPlatforms() {
    level.platforms.forEach((platform) => {
      if (!platform.axis) return;
      const previousX = platform.x;
      const previousY = platform.y;
      const offset = Math.sin(animationTime * platform.speed + platform.phase) * platform.distance;
      platform.x = platform.baseX + (platform.axis === "x" ? offset : 0);
      platform.y = platform.baseY + (platform.axis === "y" ? offset : 0);
      platform.dx = platform.x - previousX;
      platform.dy = platform.y - previousY;
    });
  }

  function respawnPlayer() {
    lives -= 1;
    cameraShake = 9;
    createBurst(player.x + PLAYER_WIDTH / 2, player.y + PLAYER_HEIGHT / 2, 20, "#e5bd70");
    if (lives <= 0) {
      lives = MAX_LIVES;
      statusOutput.textContent = "Checkpoint rescue. Your vitality is restored — keep going.";
    } else {
      statusOutput.textContent = `Hazard hit. ${lives} ${lives === 1 ? "life" : "lives"} left; returning to checkpoint.`;
    }
    player.x = checkpointX;
    player.y = GROUND_Y - PLAYER_HEIGHT;
    player.vx = 0;
    player.vy = 0;
    player.grounded = true;
    player.standingPlatform = level.platforms[0];
    hitCooldown = 90;
    updateHud();
    playTone(110, 0.13, "sawtooth");
  }

  function movePlayer(scale) {
    if (phase !== "playing") return;

    updateMovingPlatforms();
    const previousGrounded = player.grounded;
    if (previousGrounded && player.standingPlatform && !player.standingPlatform.ground) {
      player.x += player.standingPlatform.dx;
      player.y += player.standingPlatform.dy;
    }

    const left = keys.has("arrowleft") || keys.has("a") || touch.left;
    const right = keys.has("arrowright") || keys.has("d") || touch.right;
    const direction = (right ? 1 : 0) - (left ? 1 : 0);
    const targetSpeed = direction * MAX_SPEED;
    player.vx += (targetSpeed - player.vx) * Math.min(1, 0.25 * scale);
    if (!direction) player.vx *= Math.pow(0.78, scale);
    player.x = Math.max(0, Math.min(level.worldWidth - PLAYER_WIDTH, player.x + player.vx * scale));

    if (previousGrounded) coyoteFrames = 8;
    else coyoteFrames = Math.max(0, coyoteFrames - scale);
    if (jumpBufferFrames > 0 && coyoteFrames > 0) {
      player.vy = JUMP_SPEED;
      player.grounded = false;
      player.standingPlatform = null;
      jumpBufferFrames = 0;
      coyoteFrames = 0;
      playTone(300, 0.08, "square");
    } else if (jumpBufferFrames > 0) {
      jumpBufferFrames = Math.max(0, jumpBufferFrames - scale);
    }

    const oldBottom = player.y + PLAYER_HEIGHT;
    const gravity = jumpHeld && player.vy < 0 ? GRAVITY * 0.68 : GRAVITY;
    player.vy = Math.min(15, player.vy + gravity * scale);
    player.y += player.vy * scale;
    player.grounded = false;
    player.standingPlatform = null;
    let landed = false;

    for (const platform of level.platforms) {
      const overlapsX = player.x + PLAYER_WIDTH > platform.x && player.x < platform.x + platform.w;
      const previousPlatformY = platform.y - platform.dy;
      if (overlapsX && player.vy >= 0 && oldBottom <= previousPlatformY + 2 && player.y + PLAYER_HEIGHT >= platform.y) {
        player.y = platform.y - PLAYER_HEIGHT;
        player.vy = 0;
        player.grounded = true;
        player.standingPlatform = platform;
        landed = true;
      }
    }
    if (landed && !previousGrounded) {
      player.landingFrames = 8;
      createBurst(player.x + PLAYER_WIDTH / 2, player.y + PLAYER_HEIGHT, 5, "#78d7a4");
    }
    if (player.landingFrames > 0) player.landingFrames = Math.max(0, player.landingFrames - scale);
    if (player.collectFrames > 0) player.collectFrames = Math.max(0, player.collectFrames - scale);

    level.checkpoints.forEach((checkpoint) => {
      if (player.x > checkpoint && checkpointX < checkpoint) {
        checkpointX = checkpoint;
        statusOutput.textContent = "Checkpoint secured.";
        createBurst(checkpoint, GROUND_Y - 30, 12, level.theme.soft);
        playTone(540, 0.08, "sine");
      }
    });

    const playerBox = { x: player.x + 3, y: player.y + 2, w: PLAYER_WIDTH - 6, h: PLAYER_HEIGHT - 3 };
    if (hitCooldown <= 0 && level.hazards.some((hazard) => intersects(playerBox, hazard))) respawnPlayer();
    if (hitCooldown > 0) hitCooldown -= scale;

    for (const coin of level.coins) {
      if (coin.collected) continue;
      const dx = player.x + PLAYER_WIDTH / 2 - coin.x;
      const dy = player.y + PLAYER_HEIGHT / 2 - coin.y;
      if (Math.hypot(dx, dy) < 30) {
        coin.collected = true;
        totalCoins += 1;
        levelCoins += 1;
        score += 100;
        levelScore += 100;
        player.collectFrames = 18;
        createBurst(coin.x, coin.y, 15, "#c4e982");
        statusOutput.textContent = "Coin collected · +100 points.";
        playTone(760, 0.1, "sine");
        updateHud();
      }
    }

    if (level.secret && !level.secret.collected) {
      const dx = player.x + PLAYER_WIDTH / 2 - level.secret.x;
      const dy = player.y + PLAYER_HEIGHT / 2 - level.secret.y;
      if (Math.hypot(dx, dy) < 48) collectSecret();
    }

    if (player.y > HEIGHT + 70) respawnPlayer();
    const portal = { x: level.goalX, y: GROUND_Y - 88, w: 48, h: 88 };
    if (intersects(playerBox, portal)) completeLevel();
  }

  function drawBackground() {
    const theme = level.theme;
    const sky = context.createLinearGradient(0, 0, 0, HEIGHT);
    sky.addColorStop(0, theme.top);
    sky.addColorStop(1, theme.bottom);
    context.fillStyle = sky;
    context.fillRect(0, 0, WIDTH, HEIGHT);

    const glow = context.createRadialGradient(WIDTH * 0.62, HEIGHT * 0.35, 10, WIDTH * 0.62, HEIGHT * 0.35, WIDTH * 0.78);
    glow.addColorStop(0, `${theme.glow}26`);
    glow.addColorStop(1, "rgba(0,0,0,0)");
    context.fillStyle = glow;
    context.fillRect(0, 0, WIDTH, HEIGHT);

    context.save();
    context.translate(-cameraX * 0.11, 0);
    context.fillStyle = theme.far;
    for (let i = 0; i < 20; i += 1) {
      const x = i * 122 - 16;
      const height = 66 + ((i * 43) % 105);
      if (level.environment === "grove") {
        context.fillRect(x + 40, GROUND_Y - height, 12, height);
        context.beginPath();
        context.moveTo(x - 4, GROUND_Y - height + 42);
        context.lineTo(x + 46, GROUND_Y - height - 50);
        context.lineTo(x + 96, GROUND_Y - height + 42);
        context.closePath();
        context.fill();
      } else if (level.environment === "arena") {
        context.fillRect(x + 22, 70 + (i % 3) * 17, 8, GROUND_Y - 70);
        context.fillRect(x + 84, 70 + (i % 3) * 17, 8, GROUND_Y - 70);
        context.fillRect(x + 22, 70 + (i % 3) * 17, 70, 5);
      } else if (level.environment === "vault") {
        context.fillRect(x + 13, GROUND_Y - height, 88, height);
        context.fillStyle = `${theme.glow}25`;
        for (let row = 0; row < Math.floor(height / 16); row += 1) {
          context.fillRect(x + 27, GROUND_Y - height + 12 + row * 16, 3, 5);
          context.fillRect(x + 53, GROUND_Y - height + 12 + row * 16, 3, 5);
          context.fillRect(x + 79, GROUND_Y - height + 12 + row * 16, 3, 5);
        }
        context.fillStyle = theme.far;
      } else {
        context.fillRect(x + 5, GROUND_Y - height, 100, height);
        context.fillStyle = `${theme.glow}22`;
        context.fillRect(x + 22, GROUND_Y - height + 19, 3, 3);
        context.fillRect(x + 50, GROUND_Y - height + 43, 3, 3);
        context.fillRect(x + 82, GROUND_Y - height + 24, 3, 3);
        context.fillStyle = theme.far;
      }
    }
    context.restore();

    context.save();
    context.translate(-cameraX * 0.28, 0);
    context.fillStyle = theme.near;
    for (let i = 0; i < 24; i += 1) {
      const x = i * 96 - 12;
      if (level.environment === "grove") {
        const height = 45 + ((i * 19) % 68);
        context.beginPath();
        context.moveTo(x, GROUND_Y);
        context.lineTo(x + 42, GROUND_Y - height);
        context.lineTo(x + 84, GROUND_Y);
        context.closePath();
        context.fill();
      } else if (level.environment === "arena") {
        context.fillRect(x + 8, GROUND_Y - 78 - (i % 4) * 12, 12, 78 + (i % 4) * 12);
        context.fillRect(x + 69, GROUND_Y - 78 - (i % 4) * 12, 12, 78 + (i % 4) * 12);
      } else {
        const height = 42 + ((i * 23) % 64);
        context.fillRect(x, GROUND_Y - height, 74, height);
        context.fillStyle = `${theme.glow}20`;
        context.fillRect(x + 13, GROUND_Y - height + 12, 3, Math.max(4, height - 20));
        context.fillStyle = theme.near;
      }
    }
    context.restore();

    context.strokeStyle = `${theme.soft}12`;
    context.lineWidth = 1;
    const gridOffset = -(cameraX * 0.55 % 40);
    for (let x = gridOffset; x < WIDTH; x += 40) {
      context.beginPath();
      context.moveTo(x, 0);
      context.lineTo(x, GROUND_Y);
      context.stroke();
    }
    for (let y = 28; y < GROUND_Y; y += 40) {
      context.beginPath();
      context.moveTo(0, y);
      context.lineTo(WIDTH, y);
      context.stroke();
    }
    for (let i = 0; i < 40; i += 1) {
      const x = ((i * 139 + animationTime * (5 + (i % 3) * 2) - cameraX * 0.07) % WIDTH + WIDTH) % WIDTH;
      const y = 22 + ((i * 71) % 246);
      context.fillStyle = i % 4 === 0 ? `${theme.soft}aa` : `${theme.glow}62`;
      context.fillRect(x, y + Math.sin(animationTime * 0.025 + i) * 3, i % 6 === 0 ? 3 : 2, i % 6 === 0 ? 3 : 2);
    }
    if (level.environment === "arena") {
      context.strokeStyle = `${theme.soft}21`;
      context.beginPath();
      context.ellipse(WIDTH * 0.72, 114, 132, 38 + Math.sin(animationTime * 0.018) * 4, 0, 0, Math.PI * 2);
      context.stroke();
    }
  }

  function drawPlatforms() {
    for (const platform of level.platforms) {
      const x = platform.x - cameraX;
      if (x + platform.w < -12 || x > WIDTH + 12) continue;
      if (platform.ground) {
        context.fillStyle = level.theme.ground;
        context.fillRect(x, platform.y, platform.w, platform.h);
        context.fillStyle = `${level.theme.glow}75`;
        context.fillRect(x, platform.y, platform.w, 2);
        context.fillStyle = `${level.theme.soft}0c`;
        for (let mark = x + 12; mark < x + platform.w; mark += 32) {
          context.fillRect(mark, platform.y + 14 + (Math.floor(mark / 32) % 3) * 12, 11, 2);
        }
        continue;
      }
      context.save();
      context.shadowColor = level.theme.glow;
      context.shadowBlur = platform.axis ? 15 : 8;
      context.fillStyle = platform.axis ? "#16281b" : "#121d14";
      context.fillRect(x, platform.y, platform.w, platform.h);
      context.shadowBlur = 0;
      context.fillStyle = level.theme.glow;
      context.fillRect(x, platform.y, platform.w, 2);
      context.fillStyle = `${level.theme.soft}45`;
      for (let mark = x + 12; mark < x + platform.w; mark += 28) context.fillRect(mark, platform.y + 7, 8, 1);
      if (platform.axis) {
        context.fillStyle = level.theme.soft;
        context.fillRect(x + 7, platform.y + 5, 3, 3);
        context.fillRect(x + platform.w - 10, platform.y + 5, 3, 3);
      }
      context.restore();
    }
  }

  function drawHazards() {
    level.hazards.forEach((hazard, index) => {
      const x = hazard.x - cameraX;
      if (x + hazard.w < -10 || x > WIDTH + 10) return;
      const spikes = Math.max(3, Math.floor(hazard.w / 17));
      context.save();
      context.shadowColor = level.theme.glow;
      context.shadowBlur = 8;
      for (let i = 0; i < spikes; i += 1) {
        const left = x + (hazard.w / spikes) * i;
        const spikeWidth = hazard.w / spikes;
        context.beginPath();
        context.moveTo(left, GROUND_Y);
        context.lineTo(left + spikeWidth / 2, hazard.y + Math.sin(animationTime * 0.04 + index) * 1.5);
        context.lineTo(left + spikeWidth, GROUND_Y);
        context.closePath();
        context.fillStyle = "#183c27";
        context.fill();
        context.strokeStyle = level.theme.glow;
        context.lineWidth = 1;
        context.stroke();
      }
      context.restore();
    });
  }

  function drawCoins() {
    level.coins.forEach((coin, index) => {
      if (coin.collected) return;
      const x = coin.x - cameraX;
      if (x < -20 || x > WIDTH + 20) return;
      const bob = Math.sin(animationTime * 0.07 + index) * 4;
      const rotation = 0.72 + Math.abs(Math.sin(animationTime * 0.045 + index)) * 0.28;
      context.save();
      context.translate(x, coin.y + bob);
      context.scale(rotation, 1);
      context.shadowColor = level.theme.soft;
      context.shadowBlur = 16;
      context.strokeStyle = level.theme.soft;
      context.lineWidth = 3;
      context.beginPath();
      context.arc(0, 0, 8, 0, Math.PI * 2);
      context.stroke();
      context.shadowBlur = 0;
      context.fillStyle = `${level.theme.soft}45`;
      context.beginPath();
      context.arc(0, 0, 4, 0, Math.PI * 2);
      context.fill();
      context.restore();
    });
  }

  function drawSecret() {
    if (!level.secret || level.secret.collected) return;
    const x = level.secret.x - cameraX;
    if (x < -24 || x > WIDTH + 24) return;
    const pulse = 1 + Math.sin(animationTime * 0.08) * 0.08;
    context.save();
    context.translate(x, level.secret.y + Math.sin(animationTime * 0.05) * 5);
    context.rotate(Math.PI / 4);
    context.scale(pulse, pulse);
    context.shadowColor = "#c4e982";
    context.shadowBlur = 20;
    context.strokeStyle = "#c4e982";
    context.lineWidth = 2;
    context.strokeRect(-9, -9, 18, 18);
    context.fillStyle = "#c4e982";
    context.fillRect(-3, -3, 6, 6);
    context.restore();
    context.fillStyle = "#c4e982";
    context.font = "7px monospace";
    context.textAlign = "center";
    context.fillText("SIGNAL", x, level.secret.y - 20);
    context.textAlign = "left";
  }

  function drawCheckpoints() {
    level.checkpoints.forEach((checkpoint) => {
      const x = checkpoint - cameraX;
      if (x < -15 || x > WIDTH + 15) return;
      const reached = checkpointX >= checkpoint;
      context.fillStyle = reached ? level.theme.soft : "#285339";
      context.fillRect(x, GROUND_Y - 43, 3, 43);
      context.beginPath();
      context.moveTo(x + 3, GROUND_Y - 42);
      context.lineTo(x + 20, GROUND_Y - 35);
      context.lineTo(x + 3, GROUND_Y - 28);
      context.closePath();
      context.fillStyle = reached ? level.theme.glow : "#193723";
      context.fill();
      if (reached) {
        context.globalAlpha = 0.4 + Math.sin(animationTime * 0.08) * 0.2;
        context.fillRect(x - 4, GROUND_Y - 46, 10, 48);
        context.globalAlpha = 1;
      }
    });
  }

  function drawGoal() {
    const x = level.goalX - cameraX;
    if (x < -60 || x > WIDTH + 60) return;
    const pulse = 1 + Math.sin(animationTime * 0.07) * 0.08;
    context.save();
    context.translate(x + 22, GROUND_Y - 43);
    context.scale(pulse, 1);
    context.shadowColor = level.theme.glow;
    context.shadowBlur = 24;
    context.strokeStyle = level.theme.soft;
    context.lineWidth = 3;
    context.beginPath();
    context.ellipse(0, 0, 18, 39, 0, 0, Math.PI * 2);
    context.stroke();
    context.shadowBlur = 0;
    context.strokeStyle = `${level.theme.glow}99`;
    context.lineWidth = 1;
    context.beginPath();
    context.ellipse(0, 0, 10, 29, 0, 0, Math.PI * 2);
    context.stroke();
    context.fillStyle = "#e9ffd7";
    context.fillRect(-2, -3, 4, 6);
    context.restore();
    context.fillStyle = level.theme.soft;
    context.font = "8px monospace";
    context.textAlign = "center";
    context.fillText("EXIT", x + 22, GROUND_Y - 91);
    context.textAlign = "left";
  }

  function drawPlayer() {
    if (!player) return;
    const x = Math.round(player.x - cameraX);
    let y = Math.round(player.y);
    const running = player.grounded && Math.abs(player.vx) > 0.6;
    const jumping = !player.grounded && player.vy < 0;
    const falling = !player.grounded && player.vy >= 0;
    const stride = running ? Math.sin(animationTime * 0.32) : 0;
    const idleBob = player.grounded && !running ? Math.sin(animationTime * 0.07) * 1.2 : 0;
    const collectPulse = player.collectFrames > 0 ? 1 + Math.sin((24 - player.collectFrames) * 0.28) * 0.12 : 1;
    let squashY = player.landingFrames > 0 ? 0.84 : 1;
    let squashX = player.landingFrames > 0 ? 1.12 : 1;
    if (jumping) {
      squashY = 1.08;
      squashX = 0.94;
    }
    if (falling) {
      squashY = 0.94;
      squashX = 1.06;
    }
    y = Math.round(y + idleBob + (player.landingFrames > 0 ? 4 : 0));
    if (hitCooldown > 0 && Math.floor(hitCooldown / 5) % 2 === 0) return;

    context.save();
    context.translate(x + PLAYER_WIDTH / 2, y + PLAYER_HEIGHT);
    context.scale(squashX * collectPulse, squashY / collectPulse);
    context.translate(-PLAYER_WIDTH / 2, -PLAYER_HEIGHT);
    context.shadowColor = level.theme.glow;
    context.shadowBlur = 16;

    const facing = player.vx < -0.3 ? -1 : 1;
    context.fillStyle = "#183824";
    const legOffset = running ? stride * 4 : jumping ? -2 : 0;
    context.fillRect(6 + legOffset, 27, 5, 8);
    context.fillRect(15 - legOffset, 27, 5, 8);
    context.fillStyle = level.theme.glow;
    context.fillRect(5, 13, 16, 14);
    context.fillStyle = level.theme.soft;
    context.fillRect(7, 0, 12, 12);
    context.fillStyle = "#e8ffe9";
    context.fillRect(facing > 0 ? 14 : 8, 4, 3, 3);
    context.fillStyle = level.theme.glow;
    const armLift = jumping ? -5 : running ? Math.round(stride * 3) : 0;
    context.fillRect(2, 15 + armLift, 4, 9);
    context.fillRect(20, 15 - armLift, 4, 9);
    context.fillStyle = "#0b1710";
    context.fillRect(7, 27, 5, 2);
    context.fillRect(15, 27, 5, 2);
    context.restore();
  }

  function drawParticles() {
    particles.forEach((particle) => {
      const alpha = Math.max(0, particle.life / particle.maxLife);
      context.globalAlpha = alpha;
      context.fillStyle = particle.color;
      context.fillRect(particle.x - cameraX, particle.y, particle.size, particle.size);
    });
    context.globalAlpha = 1;
  }

  function drawGame() {
    if (!level) return;
    if (player) {
      const target = Math.max(0, Math.min(level.worldWidth - WIDTH, player.x - WIDTH * 0.36));
      cameraX += (target - cameraX) * 0.12;
    }
    const shakeX = cameraShake > 0 ? (Math.random() - 0.5) * cameraShake : 0;
    const shakeY = cameraShake > 0 ? (Math.random() - 0.5) * cameraShake * 0.5 : 0;
    if (cameraShake > 0) cameraShake = Math.max(0, cameraShake - 0.55);
    context.save();
    context.translate(shakeX, shakeY);
    drawBackground();
    drawPlatforms();
    drawCheckpoints();
    drawHazards();
    drawCoins();
    drawSecret();
    drawGoal();
    drawPlayer();
    drawParticles();
    context.restore();

    context.fillStyle = level.theme.soft;
    context.font = "9px monospace";
    context.textAlign = "left";
    context.fillText(`WORLD ${String(levelIndex + 1).padStart(2, "0")}  /  ${level.name}`, 20, 24);
    const progress = Math.max(0, Math.min(1, player ? player.x / level.goalX : 0));
    context.fillStyle = "rgba(120,215,164,0.16)";
    context.fillRect(20, 33, 150, 2);
    context.fillStyle = level.theme.glow;
    context.fillRect(20, 33, 150 * progress, 2);
  }

  function animate(time) {
    const frameScale = lastFrameTime ? Math.min(2, Math.max(0.5, (time - lastFrameTime) / 16.67)) : 1;
    lastFrameTime = time;
    animationTime += frameScale;
    if (phase === "playing") movePlayer(frameScale);
    updateParticles(frameScale);
    drawGame();
    requestAnimationFrame(animate);
  }

  function normalizedKey(key) {
    return key.toLowerCase();
  }

  window.addEventListener("keydown", (event) => {
    const key = normalizedKey(event.key);
    if (key === "escape") {
      event.preventDefault();
      if (phase === "playing") pauseGame();
      else if (phase === "paused") resumeGame();
      else if (phase === "menu" && !screens.menu.hidden) return;
      else returnToMenu();
      return;
    }
    const controlledKeys = ["arrowleft", "arrowright", "arrowup", "a", "d", "w", " ", "space"];
    if (!controlledKeys.includes(key) || phase !== "playing") return;
    event.preventDefault();
    if (key === "arrowup" || key === "w" || key === " " || key === "space") {
      if (!keys.has(key)) jumpBufferFrames = 10;
      jumpHeld = true;
    }
    keys.add(key);
  });

  window.addEventListener("keyup", (event) => {
    const key = normalizedKey(event.key);
    keys.delete(key);
    if (key === "arrowup" || key === "w" || key === " " || key === "space") jumpHeld = false;
  });

  window.addEventListener("blur", () => {
    keys.clear();
    touch.left = false;
    touch.right = false;
    jumpBufferFrames = 0;
    jumpHeld = false;
  });

  document.querySelectorAll("[data-touch]").forEach((button) => {
    const action = button.dataset.touch;
    button.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      if (phase !== "playing") return;
      button.setPointerCapture(event.pointerId);
      button.classList.add("is-pressed");
      if (action === "jump") {
        jumpBufferFrames = 10;
        jumpHeld = true;
      } else touch[action] = true;
    });
    const release = () => {
      button.classList.remove("is-pressed");
      if (action === "jump") jumpHeld = false;
      else touch[action] = false;
    };
    button.addEventListener("pointerup", release);
    button.addEventListener("pointercancel", release);
    button.addEventListener("lostpointercapture", release);
  });

  startButton.addEventListener("click", () => startLevel(nextLevelIndex()));
  continueButton.addEventListener("click", () => startLevel(nextLevelIndex()));
  levelSelectButton.addEventListener("click", openLevelSelect);
  instructionsButton.addEventListener("click", openInstructions);
  resumeButton.addEventListener("click", resumeGame);
  pauseButton.addEventListener("click", pauseGame);
  restartButton.addEventListener("click", restartLevel);
  pauseRestartButton.addEventListener("click", restartLevel);
  soundButton.addEventListener("click", toggleSound);
  resultContinue.addEventListener("click", continueFromResult);
  document.getElementById("journey-result-replay").addEventListener("click", () => startLevel(levelIndex));
  document.getElementById("journey-result-menu").addEventListener("click", returnToMenu);
  document.getElementById("journey-pause-menu").addEventListener("click", returnToMenu);
  document.querySelectorAll("[data-return-menu]").forEach((button) => button.addEventListener("click", returnToMenu));
  levelGrid.addEventListener("click", (event) => {
    const button = event.target.closest("[data-level]");
    if (button && !button.disabled) startLevel(Number(button.dataset.level));
  });

  level = makeLevel(0);
  resetPlayer();
  loadProgress();
  restoreUnlockCards();
  buildLevelSelect();
  showScreen("menu");
  updateHud();
  requestAnimationFrame(animate);
})();
