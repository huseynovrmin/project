(() => {
  const canvas = document.getElementById("journey-canvas");
  if (!canvas) return;

  const context = canvas.getContext("2d");
  if (!context) return;

  const LEVELS = [
    {
      name: "EDUCATION",
      title: "01 / EDUCATION",
      facts: [
        "ADA University",
        "English for Academic Purposes Program (EAPP)",
        "Graduated from Chemistry and Biology Lyceum."
      ],
      hazards: [[430, 74], [815, 82], [1210, 76], [1570, 68]],
      platforms: [[270, 298, 130], [620, 276, 145], [1045, 294, 140], [1420, 270, 130]],
      shards: [[205, 329], [345, 257], [690, 235], [1095, 253], [1470, 230]]
    },
    {
      name: "ACHIEVEMENT",
      title: "02 / ACHIEVEMENT",
      facts: [
        "DİM University Entrance Exam",
        "601 points"
      ],
      hazards: [[360, 66], [700, 92], [1080, 70], [1460, 94]],
      platforms: [[220, 285, 145], [550, 265, 150], [940, 286, 145], [1330, 264, 145]],
      shards: [[270, 245], [610, 225], [850, 330], [1000, 246], [1390, 225]]
    },
    {
      name: "SPORTS & LIFESTYLE",
      title: "03 / SPORTS & LIFESTYLE",
      facts: [
        "I actively practice MMA.",
        "I follow UFC and professional fighters.",
        "Combat sports, athletic development, and fitness are important parts of my lifestyle."
      ],
      hazards: [[470, 94], [870, 70], [1190, 96], [1585, 76]],
      platforms: [[310, 280, 150], [650, 292, 140], [1010, 264, 155], [1390, 286, 140]],
      shards: [[245, 329], [370, 240], [710, 250], [1085, 224], [1455, 245]]
    },
    {
      name: "INTERESTS",
      title: "04 / INTERESTS",
      facts: [
        "Mathematics",
        "Technology and programming",
        "Sports and fitness"
      ],
      hazards: [[390, 82], [760, 72], [1130, 90], [1505, 84]],
      platforms: [[245, 278, 140], [560, 295, 140], [915, 270, 155], [1295, 290, 145]],
      shards: [[215, 329], [300, 240], [625, 256], [990, 232], [1360, 250]]
    }
  ];

  const WORLD_WIDTH = 1900;
  const WIDTH = canvas.width;
  const HEIGHT = canvas.height;
  const GROUND_Y = 360;
  const PLAYER_WIDTH = 25;
  const PLAYER_HEIGHT = 35;
  const MAX_SPEED = 4.7;
  const GRAVITY = 0.52;
  const JUMP_SPEED = -13.2;

  const screenIntro = document.querySelector('[data-game-screen="intro"]');
  const screenResult = document.querySelector('[data-game-screen="result"]');
  const startButton = document.getElementById("journey-start");
  const continueButton = document.getElementById("journey-continue");
  const restartButton = document.getElementById("journey-restart");
  const soundButton = document.getElementById("journey-sound");
  const levelOutput = document.getElementById("journey-level");
  const scoreOutput = document.getElementById("journey-score");
  const shardsOutput = document.getElementById("journey-shards");
  const unlockedOutput = document.getElementById("journey-unlocked-count");
  const progressFill = document.getElementById("journey-progress-fill");
  const stageMarkers = document.querySelectorAll("[data-stage-marker]");
  const statusOutput = document.getElementById("journey-status");
  const unlockList = document.getElementById("journey-unlock-list");
  const resultKicker = document.getElementById("journey-result-kicker");
  const resultTitle = document.getElementById("journey-result-title");
  const resultFacts = document.getElementById("journey-result-facts");
  const finalProfile = document.getElementById("journey-final-profile");

  const keys = new Set();
  const touch = { left: false, right: false };
  const particles = [];
  let phase = "intro";
  let levelIndex = 0;
  let score = 0;
  let totalShards = 0;
  let collectedShards = [];
  let unlockedLevels = 0;
  let level = null;
  let player = null;
  let checkpointX = 52;
  let cameraX = 0;
  let jumpBufferFrames = 0;
  let jumpHeld = false;
  let muted = true;
  let audioContext = null;
  let hitCooldown = 0;
  let lastFrameTime = 0;
  let animationTime = 0;

  function makeLevel(index) {
    const data = LEVELS[index];
    return {
      ...data,
      worldWidth: WORLD_WIDTH,
      platforms: [
        { x: 0, y: GROUND_Y, w: WORLD_WIDTH, h: HEIGHT - GROUND_Y },
        ...data.platforms.map(([x, y, w]) => ({ x, y, w, h: 13 }))
      ],
      hazards: data.hazards.map(([x, w]) => ({ x, y: GROUND_Y - 20, w, h: 20 })),
      checkpoints: [920, 1435],
      shards: data.shards.map(([x, y]) => ({ x, y, collected: false })),
      goalX: 1770
    };
  }

  function resetPlayer() {
    player = {
      x: 52,
      y: GROUND_Y - PLAYER_HEIGHT,
      vx: 0,
      vy: 0,
      grounded: false,
      blink: 0
    };
    checkpointX = 52;
    cameraX = 0;
    hitCooldown = 0;
  }

  function startLevel(index) {
    levelIndex = index;
    level = makeLevel(index);
    collectedShards = [];
    resetPlayer();
    phase = "playing";
    screenIntro.hidden = true;
    screenResult.hidden = true;
    finalProfile.hidden = true;
    restartButton.disabled = false;
    updateHud();
    statusOutput.textContent = `Level ${index + 1}: ${level.name}. Reach the exit to unlock this profile note.`;
    canvas.focus({ preventScroll: true });
  }

  function resetRun() {
    phase = "intro";
    levelIndex = 0;
    score = 0;
    totalShards = 0;
    unlockedLevels = 0;
    collectedShards = [];
    level = makeLevel(0);
    resetPlayer();
    particles.length = 0;
    keys.clear();
    touch.left = false;
    touch.right = false;
    jumpBufferFrames = 0;
    jumpHeld = false;
    unlockList.replaceChildren();
    const hint = document.createElement("p");
    hint.className = "journey-lock-hint";
    hint.textContent = "Complete a level to decrypt its profile data. Your discoveries will collect here.";
    unlockList.append(hint);
    screenIntro.hidden = false;
    screenResult.hidden = true;
    finalProfile.hidden = true;
    restartButton.disabled = true;
    continueButton.innerHTML = 'CONTINUE <span aria-hidden="true">→</span>';
    statusOutput.textContent = "Start the game when you’re ready.";
    updateHud();
  }

  function updateHud() {
    levelOutput.textContent = phase === "intro" ? "READY" : phase === "victory" ? "COMPLETE" : `${String(levelIndex + 1).padStart(2, "0")} / 04`;
    scoreOutput.textContent = String(score).padStart(4, "0");
    shardsOutput.textContent = String(totalShards);
    unlockedOutput.textContent = String(unlockedLevels);
    progressFill.style.width = `${(unlockedLevels / LEVELS.length) * 100}%`;
    stageMarkers.forEach((marker, index) => {
      marker.classList.toggle("is-unlocked", index < unlockedLevels);
      marker.classList.toggle("is-current", phase === "playing" && index === levelIndex);
    });
  }

  function addUnlockCard(index) {
    const note = LEVELS[index];
    const hint = unlockList.querySelector(".journey-lock-hint");
    if (hint) hint.remove();

    const card = document.createElement("article");
    card.className = "journey-unlock-card";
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

  function showResultFacts(facts) {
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
    unlockedLevels = Math.max(unlockedLevels, levelIndex + 1);
    createBurst(player.x + PLAYER_WIDTH / 2, player.y + PLAYER_HEIGHT / 2, 28);
    addUnlockCard(levelIndex);
    resultKicker.textContent = `LEVEL ${String(levelIndex + 1).padStart(2, "0")} COMPLETE · DATA DECRYPTED`;
    resultTitle.textContent = level.title;
    showResultFacts(level.facts);
    finalProfile.hidden = true;
    continueButton.innerHTML = levelIndex === LEVELS.length - 1
      ? 'UNLOCK FINAL PROFILE <span aria-hidden="true">→</span>'
      : 'NEXT LEVEL <span aria-hidden="true">→</span>';
    screenResult.hidden = false;
    statusOutput.textContent = `${level.name} complete. New profile information unlocked.`;
    updateHud();
    playTone(680, 0.17, "sine");
    window.setTimeout(() => playTone(920, 0.22, "sine"), 100);
  }

  function showVictory() {
    phase = "victory";
    resultKicker.textContent = "FINAL PROFILE UNLOCKED";
    resultTitle.textContent = "RAMIN HUSEYNOV";
    finalProfile.hidden = false;
    showResultFacts(LEVELS.flatMap((item) => item.facts));
    continueButton.innerHTML = 'PLAY AGAIN <span aria-hidden="true">↻</span>';
    screenResult.hidden = false;
    statusOutput.textContent = "Journey complete. All profile information has been unlocked.";
    const completion = document.createElement("article");
    completion.className = "journey-complete";
    completion.innerHTML = "<h3>Journey complete</h3><p>All four profile levels cleared. You can replay the journey any time.</p>";
    unlockList.append(completion);
    updateHud();
    createBurst(player.x + PLAYER_WIDTH / 2, player.y + PLAYER_HEIGHT / 2, 60);
    playTone(520, 0.2, "triangle");
    window.setTimeout(() => playTone(780, 0.25, "triangle"), 120);
    window.setTimeout(() => playTone(1040, 0.3, "triangle"), 260);
  }

  function continueJourney() {
    if (phase === "complete") {
      if (levelIndex === LEVELS.length - 1) showVictory();
      else startLevel(levelIndex + 1);
      return;
    }
    if (phase === "victory") resetRun();
  }

  function ensureAudio() {
    if (muted) return false;
    const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextConstructor) return false;
    if (!audioContext) audioContext = new AudioContextConstructor();
    if (audioContext.state === "suspended") audioContext.resume();
    return true;
  }

  function playTone(frequency, duration, type) {
    if (!ensureAudio()) return;
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = type || "square";
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.055, audioContext.currentTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + duration);
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start();
    oscillator.stop(audioContext.currentTime + duration + 0.02);
  }

  function setSound() {
    muted = !muted;
    soundButton.textContent = muted ? "SOUND: OFF" : "SOUND: ON";
    soundButton.setAttribute("aria-pressed", String(!muted));
    if (!muted) playTone(620, 0.09, "sine");
  }

  function createBurst(x, y, count) {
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
        size: 2 + Math.random() * 3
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

  function movePlayer(scale) {
    if (phase !== "playing") return;

    const left = keys.has("arrowleft") || keys.has("a") || touch.left;
    const right = keys.has("arrowright") || keys.has("d") || touch.right;
    const direction = (right ? 1 : 0) - (left ? 1 : 0);
    const targetSpeed = direction * MAX_SPEED;
    player.vx += (targetSpeed - player.vx) * Math.min(1, 0.24 * scale);
    if (!direction) player.vx *= Math.pow(0.78, scale);
    player.x = Math.max(0, Math.min(level.worldWidth - PLAYER_WIDTH, player.x + player.vx * scale));

    if (jumpBufferFrames > 0 && player.grounded) {
      player.vy = JUMP_SPEED;
      player.grounded = false;
      jumpBufferFrames = 0;
      playTone(300, 0.08, "square");
    }
    else if (jumpBufferFrames > 0) jumpBufferFrames = Math.max(0, jumpBufferFrames - scale);

    const oldBottom = player.y + PLAYER_HEIGHT;
    const gravity = jumpHeld && player.vy < 0 ? GRAVITY * 0.72 : GRAVITY;
    player.vy = Math.min(15, player.vy + gravity * scale);
    player.y += player.vy * scale;
    player.grounded = false;
    const newBottom = player.y + PLAYER_HEIGHT;

    for (const platform of level.platforms) {
      const overlapsX = player.x + PLAYER_WIDTH > platform.x && player.x < platform.x + platform.w;
      if (overlapsX && player.vy >= 0 && oldBottom <= platform.y && newBottom >= platform.y) {
        player.y = platform.y - PLAYER_HEIGHT;
        player.vy = 0;
        player.grounded = true;
      }
    }

    for (const checkpoint of level.checkpoints) {
      if (player.x > checkpoint && checkpointX < checkpoint) {
        checkpointX = checkpoint;
        statusOutput.textContent = "Checkpoint reached.";
        createBurst(checkpoint - cameraX, GROUND_Y - 20, 10);
      }
    }

    const playerBox = { x: player.x, y: player.y, w: PLAYER_WIDTH, h: PLAYER_HEIGHT };
    if (hitCooldown <= 0 && level.hazards.some((hazard) => intersects(playerBox, hazard))) {
      player.x = checkpointX;
      player.y = GROUND_Y - PLAYER_HEIGHT;
      player.vx = 0;
      player.vy = 0;
      player.grounded = true;
      hitCooldown = 48;
      statusOutput.textContent = "Hazard hit — back to the last checkpoint.";
      playTone(110, 0.13, "sawtooth");
    }
    if (hitCooldown > 0) hitCooldown -= scale;

    for (const shard of level.shards) {
      if (shard.collected) continue;
      const dx = player.x + PLAYER_WIDTH / 2 - shard.x;
      const dy = player.y + PLAYER_HEIGHT / 2 - shard.y;
      if (Math.hypot(dx, dy) < 25) {
        shard.collected = true;
        collectedShards.push(shard);
        totalShards += 1;
        score += 100;
        createBurst(shard.x, shard.y, 13);
        statusOutput.textContent = "Data shard collected. +100 points.";
        playTone(760, 0.1, "sine");
        updateHud();
      }
    }

    const portal = { x: level.goalX, y: GROUND_Y - 84, w: 42, h: 84 };
    if (intersects(playerBox, portal)) completeLevel();
  }

  function drawBackground() {
    context.fillStyle = "#080a08";
    context.fillRect(0, 0, WIDTH, HEIGHT);
    const glow = context.createRadialGradient(WIDTH * 0.55, HEIGHT * 0.4, 10, WIDTH * 0.55, HEIGHT * 0.4, WIDTH * 0.82);
    glow.addColorStop(0, "rgba(0,168,107,0.12)");
    glow.addColorStop(1, "rgba(0,0,0,0)");
    context.fillStyle = glow;
    context.fillRect(0, 0, WIDTH, HEIGHT);

    context.save();
    context.translate(-cameraX * 0.18, 0);
    context.fillStyle = "#0a110c";
    for (let i = 0; i < 16; i += 1) {
      const x = i * 145 - 20;
      const height = 68 + ((i * 37) % 95);
      context.fillRect(x, GROUND_Y - height, 92, height);
      context.fillStyle = "rgba(0,168,107,0.13)";
      for (let row = 0; row < Math.floor(height / 18); row += 1) {
        context.fillRect(x + 13, GROUND_Y - height + 12 + row * 18, 3, 3);
        context.fillRect(x + 32, GROUND_Y - height + 12 + row * 18, 3, 3);
      }
      context.fillStyle = "#0a110c";
    }
    context.restore();

    context.strokeStyle = "rgba(120,215,164,0.055)";
    context.lineWidth = 1;
    const gridOffset = -(cameraX % 40);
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
    for (let i = 0; i < 36; i += 1) {
      const x = ((i * 139 + animationTime * (8 + (i % 3) * 3)) % WIDTH);
      const y = 22 + ((i * 71) % 245);
      context.fillStyle = i % 4 === 0 ? "rgba(120,215,164,0.62)" : "rgba(0,168,107,0.32)";
      context.fillRect(x, y, 2, 2);
    }
  }

  function drawPlatforms() {
    for (const platform of level.platforms) {
      const x = platform.x - cameraX;
      if (x + platform.w < -10 || x > WIDTH + 10) continue;
      context.fillStyle = platform.y === GROUND_Y ? "#0e1710" : "#121d14";
      context.fillRect(x, platform.y, platform.w, platform.h);
      context.fillStyle = "#14532d";
      context.fillRect(x, platform.y, platform.w, 2);
      context.fillStyle = "rgba(120,215,164,0.22)";
      for (let mark = x + 12; mark < x + platform.w; mark += 30) {
        context.fillRect(mark, platform.y + 8, 8, 1);
      }
      context.fillStyle = "rgba(0,168,107,0.08)";
      context.fillRect(x, platform.y + 3, platform.w, Math.max(0, platform.h - 3));
    }
  }

  function drawHazards() {
    for (const hazard of level.hazards) {
      const x = hazard.x - cameraX;
      if (x + hazard.w < -10 || x > WIDTH + 10) continue;
      const spikes = Math.max(2, Math.floor(hazard.w / 18));
      for (let i = 0; i < spikes; i += 1) {
        const left = x + (hazard.w / spikes) * i;
        const sw = hazard.w / spikes;
        context.beginPath();
        context.moveTo(left, GROUND_Y);
        context.lineTo(left + sw / 2, hazard.y);
        context.lineTo(left + sw, GROUND_Y);
        context.closePath();
        context.fillStyle = "#133c25";
        context.fill();
        context.strokeStyle = "#00a86b";
        context.lineWidth = 1;
        context.stroke();
      }
      context.fillStyle = "rgba(0,168,107,0.13)";
      context.fillRect(x, GROUND_Y - 2, hazard.w, 2);
    }
  }

  function drawShards() {
    level.shards.forEach((shard, index) => {
      if (shard.collected) return;
      const x = shard.x - cameraX;
      if (x < -20 || x > WIDTH + 20) return;
      const bob = Math.sin(animationTime * 0.08 + index) * 4;
      context.save();
      context.translate(x, shard.y + bob);
      context.shadowColor = "#00a86b";
      context.shadowBlur = 17;
      context.fillStyle = "#78d7a4";
      context.beginPath();
      context.moveTo(0, -10);
      context.lineTo(8, 0);
      context.lineTo(0, 10);
      context.lineTo(-8, 0);
      context.closePath();
      context.fill();
      context.shadowBlur = 0;
      context.fillStyle = "#0c2818";
      context.fillRect(-1, -4, 2, 8);
      context.restore();
    });
  }

  function drawCheckpoints() {
    for (const checkpoint of level.checkpoints) {
      const x = checkpoint - cameraX;
      if (x < -12 || x > WIDTH + 12) continue;
      const reached = checkpointX >= checkpoint;
      context.fillStyle = reached ? "#78d7a4" : "#14532d";
      context.fillRect(x, GROUND_Y - 42, 3, 42);
      context.beginPath();
      context.moveTo(x + 3, GROUND_Y - 42);
      context.lineTo(x + 18, GROUND_Y - 35);
      context.lineTo(x + 3, GROUND_Y - 28);
      context.closePath();
      context.fillStyle = reached ? "#00a86b" : "#173522";
      context.fill();
    }
  }

  function drawGoal() {
    const x = level.goalX - cameraX;
    if (x < -60 || x > WIDTH + 60) return;
    const pulse = 1 + Math.sin(animationTime * 0.07) * 0.08;
    context.save();
    context.translate(x + 20, GROUND_Y - 42);
    context.scale(pulse, 1);
    context.shadowColor = "#00a86b";
    context.shadowBlur = 23;
    context.strokeStyle = "#78d7a4";
    context.lineWidth = 3;
    context.beginPath();
    context.ellipse(0, 0, 17, 38, 0, 0, Math.PI * 2);
    context.stroke();
    context.shadowBlur = 0;
    context.strokeStyle = "rgba(0,168,107,0.55)";
    context.lineWidth = 1;
    context.beginPath();
    context.ellipse(0, 0, 9, 29, 0, 0, Math.PI * 2);
    context.stroke();
    context.fillStyle = "#a9f5c2";
    context.fillRect(-2, -3, 4, 6);
    context.restore();
    context.fillStyle = "#78d7a4";
    context.font = "8px monospace";
    context.textAlign = "center";
    context.fillText("EXIT", x + 20, GROUND_Y - 90);
    context.textAlign = "left";
  }

  function drawPlayer() {
    if (!player) return;
    const x = Math.round(player.x - cameraX);
    const y = Math.round(player.y);
    if (hitCooldown > 0 && Math.floor(hitCooldown / 5) % 2 === 0) return;
    context.save();
    context.shadowColor = "#00a86b";
    context.shadowBlur = 14;
    context.fillStyle = "#78d7a4";
    context.fillRect(x + 7, y, 12, 12);
    context.fillStyle = "#c7f5d5";
    context.fillRect(x + 10, y + 4, 3, 3);
    context.fillStyle = "#00a86b";
    context.fillRect(x + 5, y + 13, 16, 14);
    context.fillStyle = "#14532d";
    context.fillRect(x + 7, y + 27, 5, 8);
    context.fillRect(x + 16, y + 27, 5, 8);
    context.fillStyle = "#a9f5c2";
    context.fillRect(x + (player.vx < 0 ? 1 : 20), y + 15, 5, 4);
    context.restore();
  }

  function drawParticles() {
    particles.forEach((particle) => {
      const alpha = Math.max(0, particle.life / particle.maxLife);
      context.fillStyle = `rgba(120,215,164,${alpha})`;
      context.fillRect(particle.x - cameraX, particle.y, particle.size, particle.size);
    });
  }

  function drawGame() {
    if (!level) return;
    if (player) {
      cameraX = Math.max(0, Math.min(level.worldWidth - WIDTH, player.x - WIDTH * 0.36));
    }
    drawBackground();
    context.fillStyle = "#78d7a4";
    context.font = "9px monospace";
    context.textAlign = "left";
    context.fillText(`STAGE ${String(levelIndex + 1).padStart(2, "0")}  /  ${level.name}`, 20, 24);
    const progress = Math.max(0, Math.min(1, player ? player.x / level.goalX : 0));
    context.fillStyle = "rgba(120,215,164,0.16)";
    context.fillRect(20, 33, 150, 2);
    context.fillStyle = "#00a86b";
    context.fillRect(20, 33, 150 * progress, 2);
    drawPlatforms();
    drawCheckpoints();
    drawHazards();
    drawShards();
    drawGoal();
    drawPlayer();
    drawParticles();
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

  function keyName(key) {
    return key.toLowerCase();
  }

  window.addEventListener("keydown", (event) => {
    const key = keyName(event.key);
    const controlledKeys = ["arrowleft", "arrowright", "arrowup", "a", "d", "w", " ", "space"];
    if (!controlledKeys.includes(key)) return;
    if (phase !== "playing") return;
    event.preventDefault();
    if (key === "arrowup" || key === "w" || key === " " || key === "space") {
      if (!keys.has(key)) jumpBufferFrames = 9;
      jumpHeld = true;
    }
    keys.add(key);
  });

  window.addEventListener("keyup", (event) => {
    const key = keyName(event.key);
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
        jumpBufferFrames = 9;
        jumpHeld = true;
      }
      else touch[action] = true;
    });
    const release = () => {
      button.classList.remove("is-pressed");
      if (action !== "jump") touch[action] = false;
      else jumpHeld = false;
    };
    button.addEventListener("pointerup", release);
    button.addEventListener("pointercancel", release);
    button.addEventListener("lostpointercapture", release);
  });

  startButton.addEventListener("click", () => startLevel(0));
  continueButton.addEventListener("click", continueJourney);
  restartButton.addEventListener("click", resetRun);
  soundButton.addEventListener("click", setSound);

  level = makeLevel(0);
  resetPlayer();
  restartButton.disabled = true;
  updateHud();
  requestAnimationFrame(animate);
})();
