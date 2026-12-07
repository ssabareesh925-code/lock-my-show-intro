
/* ==========================================
   LOCK MY SHOW — CINEMATIC EXPERIENCE
   Interactive engine | 2026
========================================== */

const CONFIG = {
  websiteURL: "https://ssabareesh925-code.github.io/lock-my-show/",
  particleCount: 95,
  gestureEnabled: true
};

const loader = document.getElementById("loader");
const canvas = document.getElementById("particles");
const ctx = canvas.getContext("2d");

const soundToggle = document.getElementById("soundToggle");
const enterBtn = document.getElementById("enterBtn");
const skipBtn = document.getElementById("skipBtn");
const posters = document.querySelectorAll(".poster");
const posterUniverse = document.getElementById("posterUniverse");

let width, height;
let particles = [];
let mouse = { x: -1000, y: -1000 };
let audioContext = null;
let soundEnabled = false;
let entered = false;

/* ==========================================
   CANVAS PARTICLES
========================================== */

function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  width = window.innerWidth;
  height = window.innerHeight;

  canvas.width = width * dpr;
  canvas.height = height * dpr;

  canvas.style.width = width + "px";
  canvas.style.height = height + "px";

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  createParticles();
}

function createParticles() {
  particles = [];

  for (let i = 0; i < CONFIG.particleCount; i++) {
    particles.push({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 2 + 0.4,
      speed: Math.random() * 0.45 + 0.12,
      opacity: Math.random() * 0.7 + 0.1,
      phase: Math.random() * Math.PI * 2,
      drift: Math.random() * 0.5 - 0.25
    });
  }
}

function animateParticles() {
  ctx.clearRect(0, 0, width, height);

  const time = Date.now() * 0.001;

  particles.forEach(p => {
    p.y -= p.speed;
    p.x += Math.sin(time + p.phase) * p.drift;

    if (p.y < -10) {
      p.y = height + 10;
      p.x = Math.random() * width;
    }

    if (p.x < 0) p.x = width;
    if (p.x > width) p.x = 0;

    const distance = Math.hypot(
      mouse.x - p.x,
      mouse.y - p.y
    );

    let alpha = p.opacity;

    if (distance < 120) {
      alpha = Math.min(1, alpha + 0.4);
    }

    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);

    ctx.fillStyle = `rgba(225, 183, 112, ${alpha})`;
    ctx.shadowBlur = 9;
    ctx.shadowColor = "rgba(214,173,101,.7)";
    ctx.fill();
    ctx.shadowBlur = 0;
  });

  requestAnimationFrame(animateParticles);
}

window.addEventListener("resize", resizeCanvas);

resizeCanvas();
animateParticles();

/* ==========================================
   MOUSE INTERACTION
========================================== */

window.addEventListener("mousemove", event => {
  mouse.x = event.clientX;
  mouse.y = event.clientY;

  const x = (event.clientX / width - 0.5) * 2;
  const y = (event.clientY / height - 0.5) * 2;

  posters.forEach((poster, index) => {
    const factor = (index + 1) * 3;

    poster.style.marginLeft = `${x * factor}px`;
    poster.style.marginTop = `${y * factor}px`;
  });

  posterUniverse.style.transform =
    `perspective(1200px) rotateY(${x * 2}deg) rotateX(${-y * 2}deg)`;
});

window.addEventListener("mouseout", event => {
  if (!event.relatedTarget) {
    mouse.x = -1000;
    mouse.y = -1000;
    posterUniverse.style.transform = "";
  }
});

/* ==========================================
   POSTER HOVER EFFECT
========================================== */

posters.forEach(poster => {
  poster.addEventListener("mouseenter", () => {
    poster.style.filter = "brightness(1.25)";
    poster.style.zIndex = "20";
  });

  poster.addEventListener("mouseleave", () => {
    poster.style.filter = "";
    poster.style.zIndex = "";
  });
});

/* ==========================================
   CINEMATIC SOUND ENGINE
   Original synthesized audio
========================================== */

function initAudio() {
  if (!audioContext) {
    const AudioCtx =
      window.AudioContext || window.webkitAudioContext;

    if (!AudioCtx) {
      alert("Web Audio is not supported in this browser.");
      return false;
    }

    audioContext = new AudioCtx();
  }

  if (audioContext.state === "suspended") {
    audioContext.resume();
  }

  return true;
}

function playTone(frequency, duration, volume, type = "sine") {
  if (!soundEnabled || !audioContext) return;

  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(
    frequency,
    audioContext.currentTime
  );

  gain.gain.setValueAtTime(volume, audioContext.currentTime);
  gain.gain.exponentialRampToValueAtTime(
    0.001,
    audioContext.currentTime + duration
  );

  oscillator.connect(gain);
  gain.connect(audioContext.destination);

  oscillator.start();
  oscillator.stop(audioContext.currentTime + duration);
}

function cinematicImpact() {
  if (!soundEnabled || !audioContext) return;

  const now = audioContext.currentTime;

  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();

  oscillator.type = "sawtooth";

  oscillator.frequency.setValueAtTime(95, now);
  oscillator.frequency.exponentialRampToValueAtTime(
    28,
    now + 1.3
  );

  gain.gain.setValueAtTime(0.35, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 1.3);

  oscillator.connect(gain);
  gain.connect(audioContext.destination);

  oscillator.start(now);
  oscillator.stop(now + 1.3);

  playTone(55, 1.5, 0.18, "sine");
}

function playWhoosh() {
  if (!soundEnabled || !audioContext) return;

  const bufferSize = audioContext.sampleRate * 0.6;
  const buffer = audioContext.createBuffer(
    1,
    bufferSize,
    audioContext.sampleRate
  );

  const data = buffer.getChannelData(0);

  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) *
      (1 - i / bufferSize);
  }

  const source = audioContext.createBufferSource();
  const filter = audioContext.createBiquadFilter();
  const gain = audioContext.createGain();

  source.buffer = buffer;
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(1800, audioContext.currentTime);
  filter.frequency.exponentialRampToValueAtTime(
    120,
    audioContext.currentTime + 0.6
  );

  gain.gain.value = 0.2;

  source.connect(filter);
  filter.connect(gain);
  gain.connect(audioContext.destination);

  source.start();
}

function playAmbience() {
  if (!soundEnabled || !audioContext) return;

  playTone(110, 4, 0.025);
  playTone(164.81, 4, 0.012);
}

soundToggle.addEventListener("click", () => {
  soundEnabled = !soundEnabled;

  if (soundEnabled) {
    initAudio();
    soundToggle.textContent = "♫ SOUND ON";
    cinematicImpact();
    playAmbience();
  } else {
    soundToggle.textContent = "♫ SOUND OFF";
  }
});

/* ==========================================
   INTRO ENTER / SKIP
========================================== */

function enterCinema() {
  if (entered) return;

  entered = true;

  if (soundEnabled) {
    cinematicImpact();
    playWhoosh();
  }

  document.body.classList.add("entering");

  setTimeout(() => {
    window.location.href = CONFIG.websiteURL;
  }, 1100);
}

enterBtn.addEventListener("click", enterCinema);
skipBtn.addEventListener("click", enterCinema);

/* ==========================================
   OPTIONAL HAND GESTURE SUPPORT
   Uses MediaPipe Hands
========================================== */

let gestureStream = null;
let gestureRunning = false;
let lastGestureAction = 0;

async function startGestureControl() {
  if (!CONFIG.gestureEnabled || gestureRunning) return;

  const video = document.createElement("video");

  video.style.position = "fixed";
  video.style.width = "1px";
  video.style.height = "1px";
  video.style.opacity = "0";
  video.style.pointerEvents = "none";

  document.body.appendChild(video);

  try {
    gestureStream = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: "user",
        width: 320,
        height: 240
      },
      audio: false
    });

    video.srcObject = gestureStream;
    await video.play();

    const hands = new window.Hands({
      locateFile: file =>
        `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
    });

    hands.setOptions({
      maxNumHands: 1,
      modelComplexity: 0,
      minDetectionConfidence: 0.65,
      minTrackingConfidence: 0.6
    });

    hands.onResults(results => {
      const landmarks = results.multiHandLandmarks;

      if (!landmarks || !landmarks.length) return;

      const hand = landmarks[0];

      const centerX = hand[9].x;
      const centerY = hand[9].y;

      mouse.x = (1 - centerX) * width;
      mouse.y = centerY * height;

      const indexTip = hand[8];
      const thumbTip = hand[4];

      const pinchDistance = Math.hypot(
        indexTip.x - thumbTip.x,
        indexTip.y - thumbTip.y
      );

      if (
        pinchDistance < 0.045 &&
        Date.now() - lastGestureAction > 1800
      ) {
        lastGestureAction = Date.now();
        playWhoosh();

        posters.forEach(poster => {
          poster.style.transform += " scale(1.08)";
        });
      }
    });

    const detect = async () => {
      if (!gestureRunning) return;

      await hands.send({ image: video });
      requestAnimationFrame(detect);
    };

    gestureRunning = true;
    detect();

  } catch (error) {
    console.error("Gesture control unavailable:", error);

    if (gestureStream) {
      gestureStream.getTracks().forEach(track => track.stop());
    }

    video.remove();
    gestureRunning = false;
  }
}

function stopGestureControl() {
  gestureRunning = false;

  if (gestureStream) {
    gestureStream.getTracks().forEach(track => track.stop());
    gestureStream = null;
  }
}

/* ==========================================
   INTRO INITIALIZATION
========================================== */

window.addEventListener("load", () => {
  setTimeout(() => {
    loader.classList.add("hide");
  }, 900);

  posters.forEach((poster, index) => {
    poster.addEventListener("click", () => {
      poster.style.transform = "scale(1.12)";
      setTimeout(() => {
        poster.style.transform = "";
      }, 500);
    });
  });
});

/* Gesture control starts only after permission */
const gestureButton = document.createElement("button");

gestureButton.textContent = "✋ ENABLE GESTURES";
gestureButton.className = "gesture-btn";
gestureButton.type = "button";
gestureButton.title = "Allow webcam access to try hand gestures";

Object.assign(gestureButton.style, {
  position: "fixed",
  bottom: "55px",
  left: "50%",
  transform: "translateX(-50%)",
  zIndex: "25",
  background: "transparent",
  border: "1px solid rgba(214,173,101,.4)",
  color: "#d6ad65",
  padding: "9px 14px",
  fontSize: "8px",
  letterSpacing: "2px",
  cursor: "pointer"
});

document.body.appendChild(gestureButton);

gestureButton.addEventListener("click", async () => {
  if (!window.Hands) {
    alert(
      "Gesture library is not loaded. Check your internet connection."
    );
    return;
  }

  gestureButton.textContent = "INITIALIZING...";

  await startGestureControl();

  gestureButton.textContent = gestureRunning
    ? "✋ GESTURES ACTIVE"
    : "GESTURES UNAVAILABLE";
});

window.addEventListener("beforeunload", stopGestureControl);
