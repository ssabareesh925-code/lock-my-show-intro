
/* =====================================================
   LOCK MY SHOW — THE GRAND CINEMATIC EXPERIENCE
   10 SCENES | CINEMATIC ENGINE | 2026
   Developer: Sabarish P
===================================================== */

"use strict";

/* ================= CONFIGURATION ================= */

const CONFIG = {
  websiteURL: "https://ssabareesh925-code.github.io/lock-my-show/",
  totalScenes: 10,
  sceneDuration: 12500,
  finalSceneDuration: 0,
  transitionDuration: 1250,
  gestureEnabled: true,
  particleCount: 100
};

/* ================= ELEMENTS ================= */

const scenes = [...document.querySelectorAll(".scene")];

const loader = document.getElementById("loader");
const progressFill = document.getElementById("progressFill");
const sceneCounter = document.getElementById("sceneCounter");
const posterWorld = document.getElementById("posterWorld");
const flash = document.getElementById("transitionFlash");

const nextBtn = document.getElementById("nextScene");
const prevBtn = document.getElementById("prevScene");
const pauseBtn = document.getElementById("playPause");
const soundBtn = document.getElementById("soundToggle");
const fullscreenBtn = document.getElementById("fullscreenBtn");
const skipBtn = document.getElementById("skipIntro");
const enterBtn = document.getElementById("enterWebsite");

const canvas = document.getElementById("particles");
const ctx = canvas.getContext("2d");

/* ================= STATE ================= */

let currentScene = 0;
let isPlaying = false;
let isPaused = false;
let isEntering = false;
let soundEnabled = false;
let audioContext = null;
let masterGain = null;
let ambienceNodes = [];
let sceneTimer = null;
let transitionTimer = null;
let particles = [];
let gestureStream = null;
let gestureRunning = false;
let hands = null;
let lastGestureTime = 0;

const sceneCount = scenes.length;

/* ================= UTILITIES ================= */

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function random(min, max) {
  return Math.random() * (max - min) + min;
}

/* ================= LOADER ================= */

window.addEventListener("load", async () => {
  await delay(1200);

  loader.classList.add("hide");

  await delay(900);

  showScene(0);
  startPresentation();
});

/* ================= SCENE ENGINE ================= */

function clearTimers() {
  clearTimeout(sceneTimer);
  clearTimeout(transitionTimer);
}

function updateProgress() {
  progressFill.style.width =
    `${((currentScene + 1) / sceneCount) * 100}%`;

  sceneCounter.textContent =
    `${String(currentScene + 1).padStart(2, "0")} / ${String(sceneCount).padStart(2, "0")}`;
}

function animateSceneText(scene) {
  const elements = [...scene.querySelectorAll(".reveal")];

  elements.forEach((element, index) => {
    element.style.transitionDelay = `${0.25 + index * 0.38}s`;
  });
}

function showScene(index) {
  if (index < 0 || index >= sceneCount) return;

  currentScene = index;

  scenes.forEach((scene, i) => {
    scene.classList.remove("active", "exit-left");

    if (i === index) {
      scene.classList.add("active");
      animateSceneText(scene);
    }
  });

  updateProgress();

  // Adjust poster visibility for important scenes.
  posterWorld.style.opacity =
    [4, 5, 9].includes(index) ? "0.28" : "0.65";

  // Cinematic impact on every scene change.
  if (soundEnabled && index !== 0) {
    playImpact(index);
  }

  // Reset poster movement.
  document.querySelectorAll(".poster-track").forEach(track => {
    track.style.animationPlayState = "running";
  });
}

function startPresentation() {
  if (isEntering || isPaused) return;

  isPlaying = true;

  scheduleNextScene();
}

function scheduleNextScene() {
  clearTimeout(sceneTimer);

  if (!isPlaying || isPaused || isEntering) return;

  if (currentScene === sceneCount - 1) {
    isPlaying = false;
    return;
  }

  sceneTimer = setTimeout(() => {
    nextScene();
  }, CONFIG.sceneDuration);
}

function nextScene() {
  if (isEntering || currentScene >= sceneCount - 1) return;

  clearTimers();

  const oldScene = scenes[currentScene];
  oldScene.classList.add("exit-left");

  flash.classList.remove("flash");
  void flash.offsetWidth;
  flash.classList.add("flash");

  setTimeout(() => {
    showScene(currentScene + 1);
    scheduleNextScene();
  }, CONFIG.transitionDuration);
}

function previousScene() {
  if (isEntering || currentScene <= 0) return;

  clearTimers();

  const oldScene = scenes[currentScene];
  oldScene.classList.add("exit-left");

  setTimeout(() => {
    showScene(currentScene - 1);
    isPlaying = true;
    scheduleNextScene();
  }, 450);
}

function pausePresentation() {
  if (isEntering) return;

  isPaused = !isPaused;

  if (isPaused) {
    clearTimers();
    isPlaying = false;
    pauseBtn.textContent = "▶";
    pauseBtn.setAttribute("aria-label", "Resume presentation");

    document.querySelectorAll(".poster-track").forEach(track => {
      track.style.animationPlayState = "paused";
    });
  } else {
    pauseBtn.textContent = "II";
    pauseBtn.setAttribute("aria-label", "Pause presentation");

    document.querySelectorAll(".poster-track").forEach(track => {
      track.style.animationPlayState = "running";
    });

    startPresentation();
  }
}

/* ================= BUTTON CONTROLS ================= */

nextBtn.addEventListener("click", () => {
  isPaused = false;
  pauseBtn.textContent = "II";
  isPlaying = true;
  nextScene();
});

prevBtn.addEventListener("click", () => {
  isPaused = false;
  pauseBtn.textContent = "II";
  previousScene();
});

pauseBtn.addEventListener("click", pausePresentation);

skipBtn.addEventListener("click", enterWebsite);

enterBtn.addEventListener("click", enterWebsite);

/* ================= KEYBOARD CONTROLS ================= */

document.addEventListener("keydown", event => {
  if (isEntering) return;

  switch (event.key) {
    case "ArrowRight":
    case " ":
      event.preventDefault();

      if (isPaused) {
        isPaused = false;
        pauseBtn.textContent = "II";
      }

      isPlaying = true;
      nextScene();
      break;

    case "ArrowLeft":
      previousScene();
      break;

    case "Escape":
      if (document.fullscreenElement) {
        document.exitFullscreen();
      }
      break;

    case "p":
    case "P":
      pausePresentation();
      break;

    case "f":
    case "F":
      toggleFullscreen();
      break;

    case "m":
    case "M":
      toggleSound();
      break;
  }
});

/* ================= FULLSCREEN ================= */

async function toggleFullscreen() {
  try {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen();
    } else {
      await document.exitFullscreen();
    }
  } catch (error) {
    console.warn("Fullscreen unavailable:", error);
  }
}

fullscreenBtn.addEventListener("click", toggleFullscreen);

document.addEventListener("fullscreenchange", () => {
  fullscreenBtn.textContent =
    document.fullscreenElement
      ? "⛶ EXIT FULLSCREEN"
      : "⛶ FULLSCREEN";
});

/* =====================================================
   CINEMATIC AUDIO ENGINE
===================================================== */

function initializeAudio() {
  if (audioContext) return true;

  const AudioContextClass =
    window.AudioContext || window.webkitAudioContext;

  if (!AudioContextClass) return false;

  audioContext = new AudioContextClass();

  masterGain = audioContext.createGain();
  masterGain.gain.value = 0.65;
  masterGain.connect(audioContext.destination);

  return true;
}

async function enableAudio() {
  if (!initializeAudio()) {
    alert("Audio is not supported by this browser.");
    return;
  }

  await audioContext.resume();

  soundEnabled = true;

  soundBtn.textContent = "♫ SOUND ON";

  startSoundtrack();
  playImpact(0);
}

function toggleSound() {
  if (!soundEnabled) {
    enableAudio();
  } else {
    soundEnabled = false;
    soundBtn.textContent = "♫ SOUND OFF";
    stopSoundtrack();
  }
}

soundBtn.addEventListener("click", toggleSound);

/* ================= ORIGINAL SOUNDTRACK ================= */

// A synthesized atmospheric drone, not a recorded film soundtrack.

function createDrone(frequency, volume, waveform = "sine") {
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();

  oscillator.type = waveform;
  oscillator.frequency.value = frequency;

  gain.gain.value = volume;

  oscillator.connect(gain);
  gain.connect(masterGain);

  oscillator.start();

  ambienceNodes.push({ oscillator, gain });
}

function startSoundtrack() {
  if (!soundEnabled || !audioContext) return;

  stopSoundtrack();

  createDrone(55, 0.045);
  createDrone(82.41, 0.018);
  createDrone(110, 0.012);

  // Slow atmospheric tonal movement.
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();

  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(
    146.83,
    audioContext.currentTime
  );

  oscillator.frequency.linearRampToValueAtTime(
    164.81,
    audioContext.currentTime + 8
  );

  gain.gain.value = 0.012;

  oscillator.connect(gain);
  gain.connect(masterGain);
  oscillator.start();

  ambienceNodes.push({ oscillator, gain });
}

function stopSoundtrack() {
  ambienceNodes.forEach(node => {
    try {
      node.oscillator.stop();
      node.gain.disconnect();
    } catch (error) {}
  });

  ambienceNodes = [];
}

/* ================= CINEMATIC IMPACT ================= */

function playImpact(sceneIndex) {
  if (!soundEnabled || !audioContext) return;

  const now = audioContext.currentTime;

  const frequencies = [
    45, 55, 65, 50, 70,
    42, 60, 48, 58, 38
  ];

  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();

  oscillator.type = "sine";

  oscillator.frequency.setValueAtTime(
    frequencies[sceneIndex] || 55,
    now
  );

  oscillator.frequency.exponentialRampToValueAtTime(
    25,
    now + 1.1
  );

  gain.gain.setValueAtTime(0.35, now);
  gain.gain.exponentialRampToValueAtTime(
    0.001,
    now + 1.3
  );

  oscillator.connect(gain);
  gain.connect(masterGain);

  oscillator.start(now);
  oscillator.stop(now + 1.3);

  playWhoosh();
}

/* ================= WHOOSH ================= */

function playWhoosh() {
  if (!soundEnabled || !audioContext) return;

  const length = audioContext.sampleRate * 0.7;

  const buffer = audioContext.createBuffer(
    1,
    length,
    audioContext.sampleRate
  );

  const data = buffer.getChannelData(0);

  for (let i = 0; i < length; i++) {
    data[i] =
      (Math.random() * 2 - 1) *
      (1 - i / length);
  }

  const source = audioContext.createBufferSource();
  const filter = audioContext.createBiquadFilter();
  const gain = audioContext.createGain();

  source.buffer = buffer;

  filter.type = "lowpass";
  filter.frequency.setValueAtTime(
    2200,
    audioContext.currentTime
  );

  filter.frequency.exponentialRampToValueAtTime(
    150,
    audioContext.currentTime + 0.7
  );

  gain.gain.value = 0.16;

  source.connect(filter);
  filter.connect(gain);
  gain.connect(masterGain);

  source.start();
}

/* ================= SCENE SOUND DETAILS ================= */

function sceneSound() {
  if (!soundEnabled || !audioContext) return;

  if (currentScene === 1) {
    playTone(110, 1.5, 0.06);
  }

  if (currentScene === 3) {
    playTone(440, 0.5, 0.035);
  }

  if (currentScene === 5) {
    playImpact(5);
  }

  if (currentScene === 9) {
    playImpact(9);
  }
}

/* =====================================================
   PARTICLE SYSTEM
===================================================== */

let width = 0;
let height = 0;

function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  width = window.innerWidth;
  height = window.innerHeight;

  canvas.width = width * dpr;
  canvas.height = height * dpr;

  canvas.style.width = width + "px";
  canvas.style.height = height + "px";

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  particles = [];

  for (let i = 0; i < CONFIG.particleCount; i++) {
    particles.push({
      x: random(0, width),
      y: random(0, height),
      size: random(0.5, 2.1),
      speed: random(0.15, 0.65),
      opacity: random(0.15, 0.7),
      phase: random(0, 6.28)
    });
  }
}

function animateParticles() {
  ctx.clearRect(0, 0, width, height);

  const time = performance.now() * 0.001;

  particles.forEach(p => {
    p.y -= p.speed;
    p.x += Math.sin(time + p.phase) * 0.15;

    if (p.y < -5) {
      p.y = height + 5;
      p.x = random(0, width);
    }

    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);

    ctx.fillStyle =
      `rgba(218,176,109,${p.opacity})`;

    ctx.shadowBlur = 8;
    ctx.shadowColor = "#cba363";
    ctx.fill();
    ctx.shadowBlur = 0;
  });

  requestAnimationFrame(animateParticles);
}

window.addEventListener("resize", resizeCanvas);

resizeCanvas();
animateParticles();

/* =====================================================
   MOUSE PARALLAX
===================================================== */

window.addEventListener("mousemove", event => {
  const x = (event.clientX / window.innerWidth - 0.5) * 2;
  const y = (event.clientY / window.innerHeight - 0.5) * 2;

  posterWorld.style.transform =
    `perspective(1000px) rotateY(${x * 1.5}deg) rotateX(${-y * 1.5}deg)`;
});

/* =====================================================
   TOUCH NAVIGATION
===================================================== */

let touchStartX = 0;

document.addEventListener("touchstart", event => {
  touchStartX = event.changedTouches[0].screenX;
}, { passive: true });

document.addEventListener("touchend", event => {
  const difference =
    event.changedTouches[0].screenX - touchStartX;

  if (Math.abs(difference) < 100) return;

  if (difference < 0) {
    nextScene();
  } else {
    previousScene();
  }
}, { passive: true });

/* =====================================================
   WEBCAM HAND GESTURES
   Swipe right = next scene
   Swipe left = previous scene
===================================================== */

function createGestureButton() {
  const button = document.createElement("button");

  button.id = "gestureControl";
  button.textContent = "✋ ENABLE HAND CONTROL";

  Object.assign(button.style, {
    position: "fixed",
    left: "5%",
    bottom: "40px",
    zIndex: "210",
    padding: "12px 15px",
    background: "rgba(5,5,5,.8)",
    color: "#cba363",
    border: "1px solid rgba(203,163,99,.4)",
    fontSize: "8px",
    letterSpacing: "2px",
    cursor: "pointer"
  });

  document.body.appendChild(button);

  button.addEventListener("click", async () => {
    if (gestureRunning) {
      stopGestureControl();
      button.textContent = "✋ ENABLE HAND CONTROL";
      return;
    }

    button.textContent = "REQUESTING CAMERA...";

    await startGestureControl();

    button.textContent = gestureRunning
      ? "✋ HAND CONTROL ON"
      : "CAMERA UNAVAILABLE";
  });
}

async function startGestureControl() {
  if (!CONFIG.gestureEnabled || gestureRunning) return;

  if (!window.Hands) {
    alert("Gesture library unavailable. Check your internet connection.");
    return;
  }

  let video = null;

  try {
    gestureStream = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: "user",
        width: 320,
        height: 240
      },
      audio: false
    });

    video = document.createElement("video");

    video.muted = true;
    video.playsInline = true;
    video.srcObject = gestureStream;

    video.style.display = "none";

    document.body.appendChild(video);

    await video.play();

    hands = new window.Hands({
      locateFile: file =>
        `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
    });

    hands.setOptions({
      maxNumHands: 1,
      modelComplexity: 0,
      minDetectionConfidence: 0.7,
      minTrackingConfidence: 0.65
    });

    let previousX = null;

    hands.onResults(results => {
      if (isPaused || isEntering) return;

      const landmarks = results.multiHandLandmarks;

      if (!landmarks || !landmarks.length) {
        previousX = null;
        return;
      }

      const hand = landmarks[0];
      const centerX = hand[9].x;

      if (previousX !== null) {
        const movement = centerX - previousX;

        if (
          Math.abs(movement) > 0.13 &&
          Date.now() - lastGestureTime > 1700
        ) {
          lastGestureTime = Date.now();

          if (movement < 0) {
            nextScene();
          } else {
            previousScene();
          }
        }
      }

      previousX = centerX;
    });

    gestureRunning = true;

    async function gestureLoop() {
      if (!gestureRunning) return;

      try {
        await hands.send({ image: video });
      } catch (error) {
        console.warn("Gesture frame error:", error);
      }

      if (gestureRunning) {
        requestAnimationFrame(gestureLoop);
      }
    }

    gestureLoop();

  } catch (error) {
    console.error("Gesture initialization failed:", error);

    stopGestureControl();

    if (video) video.remove();
  }
}

function stopGestureControl() {
  gestureRunning = false;

  if (gestureStream) {
    gestureStream.getTracks().forEach(track => track.stop());
    gestureStream = null;
  }

  if (hands) {
    hands.close().catch(() => {});
    hands = null;
  }

  const video = document.querySelector("video");

  if (video && video.srcObject) {
    video.remove();
  }
}

/* =====================================================
   FINAL CINEMATIC WEBSITE ENTRY
===================================================== */

function enterWebsite() {
  if (isEntering) return;

  isEntering = true;
  isPlaying = false;
  isPaused = true;

  clearTimers();

  if (soundEnabled) {
    playImpact(9);
  }

  document.body.classList.add("website-entering");

  const activeScene = scenes[currentScene];

  activeScene.style.transition =
    "opacity 1.5s ease, transform 2s ease";

  activeScene.style.transform = "scale(1.15)";
  activeScene.style.opacity = "0";

  posterWorld.style.transition = "opacity 1.5s ease";
  posterWorld.style.opacity = "0";

  setTimeout(() => {
    window.location.href = CONFIG.websiteURL;
  }, 1700);
}

/* =====================================================
   FINAL INITIALIZATION
===================================================== */

function initializePresentation() {
  createGestureButton();

  if (sceneCount !== CONFIG.totalScenes) {
    console.warn(
      `Expected ${CONFIG.totalScenes} scenes, found ${sceneCount}.`
    );
  }

  showScene(0);
}

initializePresentation();

window.addEventListener("beforeunload", () => {
  stopGestureControl();
  stopSoundtrack();
  clearTimers();
});
