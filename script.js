/* ==========================================================================
   Birthday Card for Ghada • Quarter-Century Candles • Audio • Mic Blow
   ========================================================================== */

(() => {
  const TOTAL_CANDLES = 25;
  const CANDLE_DISTRIBUTION = { top: 7, mid: 9, bot: 9 };
  const CANDLE_COLORS = [
    "#ff6b35",
    "#ffd23f",
    "#22b573",
    "#ff5d8f",
    "#2f5dff",
    "#a77dff",
    "#5cc8ff",
  ];

  const welcomeOverlay = document.getElementById("welcomeOverlay");
  const openGiftBtn = document.getElementById("openGiftBtn");
  const mainContent = document.getElementById("mainContent");
  const musicControls = document.getElementById("musicControls");
  const musicToggleBtn = document.getElementById("musicToggleBtn");
  const musicLabel = document.getElementById("musicLabel");

  const confettiCanvas = document.getElementById("confettiCanvas");
  const ctx = confettiCanvas.getContext("2d");

  const candlesTop = document.getElementById("candlesTop");
  const candlesMid = document.getElementById("candlesMid");
  const candlesBot = document.getElementById("candlesBot");
  const cakeStage = document.getElementById("cakeStage");
  const windLayer = document.getElementById("windLayer");
  const candleCounter = document.getElementById("candleCounter");
  const litCountText = document.getElementById("litCountText");

  const wishStep1 = document.getElementById("wishStep1");
  const wishStep2 = document.getElementById("wishStep2");
  const wishStep3 = document.getElementById("wishStep3");
  const wishReadyBtn = document.getElementById("wishReadyBtn");
  const blowBtn = document.getElementById("blowBtn");
  const retryMicBtn = document.getElementById("retryMicBtn");
  const micLiveBadge = document.getElementById("micLiveBadge");
  const micLabel = document.getElementById("micLabel");
  const micMeterFill = document.getElementById("micMeterFill");
  const micStatus = document.getElementById("micStatus");
  const relightBtn = document.getElementById("relightBtn");
  const confettiBtn = document.getElementById("confettiBtn");
  const stageGlow = document.getElementById("stageGlow");

  let candles = [];
  let litCount = TOTAL_CANDLES;
  let isBlowing = false;

  let audioCtx = null;
  let musicPlaying = false;
  let melodyTimer = null;
  let noteIndex = 0;

  let micStream = null;
  let micAnalyser = null;
  let micFrameId = null;
  let micActive = false;
  let loudStreak = 0;

  /* Build 25 candles (7 + 9 + 9) */
  function createCandles() {
    candlesTop.innerHTML = "";
    candlesMid.innerHTML = "";
    candlesBot.innerHTML = "";
    candles = [];

    let idx = 0;
    const rows = [
      { el: candlesTop, count: CANDLE_DISTRIBUTION.top },
      { el: candlesMid, count: CANDLE_DISTRIBUTION.mid },
      { el: candlesBot, count: CANDLE_DISTRIBUTION.bot },
    ];

    rows.forEach(({ el, count }) => {
      for (let i = 0; i < count; i++) {
        const candle = document.createElement("div");
        candle.className = "candle";
        candle.style.setProperty("--c-color", CANDLE_COLORS[idx % CANDLE_COLORS.length]);

        const flame = document.createElement("span");
        flame.className = "flame";
        flame.style.setProperty("--f-speed", `${0.68 + (idx % 5) * 0.12}s`);

        const smoke = document.createElement("span");
        smoke.className = "smoke";

        candle.appendChild(flame);
        candle.appendChild(smoke);
        el.appendChild(candle);
        candles.push(candle);
        idx++;
      }
    });

    litCount = candles.length;
    updateCounter();
  }

  function updateCounter() {
    if (litCount === TOTAL_CANDLES) {
      litCountText.textContent = "All lit";
      candleCounter.classList.remove("all-out");
    } else if (litCount > 0) {
      litCountText.textContent = `${litCount} left`;
      candleCounter.classList.remove("all-out");
    } else {
      litCountText.textContent = "All out";
      candleCounter.classList.add("all-out");
    }
  }

  /* Web Audio Birthday Tune */
  function ensureAudioContext() {
    if (!audioCtx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) audioCtx = new AudioCtx();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  const BIRTHDAY_MELODY = [
    [392.0, 0.36], [392.0, 0.22], [440.0, 0.56], [392.0, 0.56], [523.25, 0.56], [493.88, 0.98],
    [392.0, 0.36], [392.0, 0.22], [440.0, 0.56], [392.0, 0.56], [587.33, 0.56], [523.25, 0.98],
    [392.0, 0.36], [392.0, 0.22], [783.99, 0.56], [659.25, 0.56], [523.25, 0.56], [493.88, 0.56], [440.0, 0.9],
    [698.46, 0.36], [698.46, 0.22], [659.25, 0.56], [523.25, 0.56], [587.33, 0.56], [523.25, 1.2],
  ];

  function playNote(freq, duration) {
    const ac = ensureAudioContext();
    if (!ac) return;

    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const harmonic = ac.createOscillator();
    const gain = ac.createGain();
    const hGain = ac.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);
    harmonic.type = "triangle";
    harmonic.frequency.setValueAtTime(freq * 2, now);

    hGain.gain.setValueAtTime(0.05, now);
    hGain.gain.exponentialRampToValueAtTime(0.001, now + duration * 0.8);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.1, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration * 1.15);

    osc.connect(gain);
    harmonic.connect(hGain);
    hGain.connect(gain);
    gain.connect(ac.destination);

    osc.start(now);
    harmonic.start(now);
    osc.stop(now + duration * 1.2);
    harmonic.stop(now + duration * 1.2);
  }

  function scheduleNextNote() {
    if (!musicPlaying) return;
    const [freq, dur] = BIRTHDAY_MELODY[noteIndex];
    playNote(freq, dur);
    noteIndex = (noteIndex + 1) % BIRTHDAY_MELODY.length;
    melodyTimer = window.setTimeout(scheduleNextNote, noteIndex === 0 ? 1200 : dur * 780);
  }

  function startMusic() {
    if (musicPlaying) return;
    ensureAudioContext();
    musicPlaying = true;
    musicToggleBtn.setAttribute("aria-pressed", "true");
    musicLabel.textContent = "Sound on";
    scheduleNextNote();
  }

  function stopMusic() {
    musicPlaying = false;
    window.clearTimeout(melodyTimer);
    melodyTimer = null;
    musicToggleBtn.setAttribute("aria-pressed", "false");
    musicLabel.textContent = "Muted";
  }

  function playWhoosh() {
    const ac = ensureAudioContext();
    if (!ac) return;

    const duration = 0.85;
    const buffer = ac.createBuffer(1, ac.sampleRate * duration, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

    const noise = ac.createBufferSource();
    noise.buffer = buffer;

    const filter = ac.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(920, ac.currentTime);
    filter.frequency.exponentialRampToValueAtTime(260, ac.currentTime + duration);
    filter.Q.setValueAtTime(1.1, ac.currentTime);

    const gain = ac.createGain();
    gain.gain.setValueAtTime(0.001, ac.currentTime);
    gain.gain.linearRampToValueAtTime(0.22, ac.currentTime + 0.12);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ac.destination);
    noise.start();
  }

  /* Warm Paper Confetti */
  let confettiPieces = [];
  let confettiRaf = null;

  function resizeCanvas() {
    confettiCanvas.width = window.innerWidth * window.devicePixelRatio;
    confettiCanvas.height = window.innerHeight * window.devicePixelRatio;
    ctx.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
  }

  function launchConfetti(count = 100) {
    resizeCanvas();
    const colors = ["#ff6b35", "#ffd23f", "#ff5d8f", "#2f5dff", "#22b573", "#a77dff", "#5cc8ff"];

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 3 + Math.random() * 6.5;
      confettiPieces.push({
        x: window.innerWidth * (0.25 + Math.random() * 0.5),
        y: window.innerHeight * 0.42,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 5.2,
        size: 5 + Math.random() * 5,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * 360,
        vRot: (Math.random() - 0.5) * 10,
        life: 1,
        decay: 0.006 + Math.random() * 0.006,
      });
    }

    if (!confettiRaf) renderConfetti();
  }

  function renderConfetti() {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    confettiPieces = confettiPieces.filter((p) => p.life > 0);

    confettiPieces.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.16;
      p.vx *= 0.99;
      p.rotation += p.vRot;
      p.life -= p.decay;

      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rotation * Math.PI) / 180);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.55);
      ctx.restore();
    });

    if (confettiPieces.length > 0) {
      confettiRaf = window.requestAnimationFrame(renderConfetti);
    } else {
      confettiRaf = null;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
  }

  /* Wind & Blow Out */
  function spawnWind() {
    windLayer.innerHTML = "";
    for (let i = 0; i < 8; i++) {
      const streak = document.createElement("span");
      streak.className = "wind-streak";
      streak.style.top = `${14 + i * 9}%`;
      streak.style.width = `${55 + Math.random() * 75}px`;
      streak.style.animationDelay = `${i * 0.06}s`;
      windLayer.appendChild(streak);
    }
  }

  function blowOutCandles() {
    if (isBlowing || litCount === 0) return;
    isBlowing = true;
    stopMicListening();

    blowBtn.disabled = true;
    playWhoosh();
    spawnWind();

    candles.forEach((c) => {
      c.style.setProperty("--tilt-deg", "0deg");
      if (!c.classList.contains("is-out")) c.classList.add("is-blowing");
    });

    const wave = [...candles].sort((a, b) => {
      return a.getBoundingClientRect().left - b.getBoundingClientRect().left + (Math.random() - 0.5) * 40;
    });

    wave.forEach((candle, idx) => {
      window.setTimeout(() => {
        if (!candle.classList.contains("is-out")) {
          candle.classList.remove("is-blowing");
          candle.classList.add("is-out");
          const smoke = candle.querySelector(".smoke");
          if (smoke) {
            smoke.classList.remove("is-rising");
            void smoke.offsetWidth;
            smoke.classList.add("is-rising");
          }
          litCount = Math.max(0, litCount - 1);
          updateCounter();
        }

        if (idx === wave.length - 1) {
          cakeStage.classList.add("lights-out");
          launchConfetti(120);

          window.setTimeout(() => {
            wishStep2.hidden = true;
            wishStep3.hidden = false;
            isBlowing = false;
            blowBtn.disabled = false;
          }, 480);
        }
      }, 140 + idx * 42);
    });
  }

  function relightCandles() {
    cakeStage.classList.remove("lights-out");
    windLayer.innerHTML = "";
    candles.forEach((c) => {
      c.classList.remove("is-out", "is-blowing");
      c.style.setProperty("--tilt-deg", "0deg");
      const smoke = c.querySelector(".smoke");
      if (smoke) smoke.classList.remove("is-rising");
    });
    litCount = TOTAL_CANDLES;
    updateCounter();
    wishStep3.hidden = true;
    wishStep1.hidden = true;
    wishStep2.hidden = false;
    startMicListening();
  }

  /* Always-on Microphone Blow Detection */
  async function startMicListening() {
    if (micActive || litCount === 0) return;

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      micLiveBadge.classList.add("is-off");
      micLabel.textContent = "Mic unavailable";
      micStatus.textContent = "Your browser blocked the mic. Use the button below instead.";
      retryMicBtn.hidden = true;
      return;
    }

    try {
      ensureAudioContext();
      micStream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
      });

      const source = audioCtx.createMediaStreamSource(micStream);
      micAnalyser = audioCtx.createAnalyser();
      micAnalyser.fftSize = 256;
      micAnalyser.smoothingTimeConstant = 0.55;
      source.connect(micAnalyser);

      micActive = true;
      loudStreak = 0;
      micLiveBadge.classList.remove("is-off");
      micLabel.textContent = "Listening... blow into your mic";
      micStatus.textContent = "Hold your phone close and blow steadily to put out the flames.";
      retryMicBtn.hidden = true;

      const dataArray = new Uint8Array(micAnalyser.frequencyBinCount);
      let ambientBaseline = 18;
      let frameCount = 0;

      const monitor = () => {
        if (!micActive) return;
        micAnalyser.getByteFrequencyData(dataArray);

        // Air/breath energy concentrates in low-to-mid frequencies
        let sum = 0;
        const count = Math.min(44, dataArray.length);
        for (let i = 0; i < count; i++) sum += dataArray[i];
        const avg = sum / count;

        // Track gentle room noise baseline during first ~30 frames
        frameCount++;
        if (frameCount < 30 && avg < 45) {
          ambientBaseline = ambientBaseline * 0.85 + avg * 0.15;
        }

        const effective = Math.max(0, avg - ambientBaseline * 0.6);
        const pct = Math.min(100, Math.round((effective / 72) * 100));
        micMeterFill.style.width = `${pct}%`;

        // Tilt flames in real time as she blows!
        const tilt = Math.min(34, (pct / 100) * 34);
        candles.forEach((c) => {
          if (!c.classList.contains("is-out")) {
            c.style.setProperty("--tilt-deg", `${tilt.toFixed(1)}deg`);
          }
        });
        if (stageGlow) {
          stageGlow.style.transform = `translate(${(-50 + tilt * 0.35).toFixed(1)}%, -50%) scale(${(1 - tilt * 0.005).toFixed(3)})`;
        }

        const triggerLevel = Math.max(38, ambientBaseline + 24);
        if (avg > triggerLevel) {
          loudStreak++;
          if (loudStreak >= 5) {
            blowOutCandles();
            return;
          }
        } else {
          loudStreak = Math.max(0, loudStreak - 1);
        }

        micFrameId = window.requestAnimationFrame(monitor);
      };

      monitor();
    } catch {
      micLiveBadge.classList.add("is-off");
      micLabel.textContent = "Mic permission needed";
      micStatus.textContent = "Allow microphone access so you can blow the candles out.";
      retryMicBtn.hidden = false;
      stopMicListening();
    }
  }

  function stopMicListening() {
    micActive = false;
    loudStreak = 0;
    if (micFrameId) {
      window.cancelAnimationFrame(micFrameId);
      micFrameId = null;
    }
    if (micStream) {
      micStream.getTracks().forEach((t) => t.stop());
      micStream = null;
    }
    micMeterFill.style.width = "0%";
    candles.forEach((c) => c.style.setProperty("--tilt-deg", "0deg"));
    if (stageGlow) {
      stageGlow.style.transform = "translate(-50%, -50%) scale(1)";
    }
  }

  /* Events */
  openGiftBtn.addEventListener("click", () => {
    startMusic();
    welcomeOverlay.classList.add("is-hidden");
    mainContent.hidden = false;
    musicControls.hidden = false;
    launchConfetti(60);
    window.setTimeout(() => {
      welcomeOverlay.style.display = "none";
    }, 480);
  });

  musicToggleBtn.addEventListener("click", () => {
    if (musicPlaying) stopMusic();
    else startMusic();
  });

  wishReadyBtn.addEventListener("click", () => {
    wishStep1.hidden = true;
    wishStep2.hidden = false;
    ensureAudioContext();
    startMicListening();
  });

  blowBtn.addEventListener("click", blowOutCandles);
  retryMicBtn.addEventListener("click", startMicListening);
  relightBtn.addEventListener("click", relightCandles);
  confettiBtn.addEventListener("click", () => launchConfetti(75));
  window.addEventListener("resize", resizeCanvas);

  createCandles();
  resizeCanvas();
})();
