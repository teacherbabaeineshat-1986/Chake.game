/**
 * سفر هیجان‌انگیز چکه
 * نسخه نهایی سازگار با ساختار تخت
 */

const slideData = [
  {
    img: "vapor.png",
    caption: "مرحله ۱: تبخیر — نور خورشید آب را گرم می‌کند و چکه به آسمان می‌رود."
  },
  {
    img: "cloud.png",
    caption: "مرحله ۲: میعان — بخار آب در آسمان سرد می‌شود و ابرها را می‌سازد."
  },
  {
    img: "raindrop.png",
    caption: "مرحله ۳: بارش — ابرهای سنگین، باران را به زمین برمی‌گردانند."
  },
  {
    img: "chake.png",
    caption: "مرحله ۴: نفوذ و گردش دوباره — آب در خاک نفوذ می‌کند و سفر چکه دوباره آغاز می‌شود."
  }
];

const quizData = [
  {
    title: "مرحله اول: تبخیر",
    q: "عامل اصلی بالا رفتن آب و تبدیل آن به بخار چیست؟",
    options: ["خورشید ☀️", "باد 💨", "ماه 🌙", "ابر ☁️"],
    answer: 0
  },
  {
    title: "مرحله دوم: میعان",
    q: "بخار آب در آسمان به چه چیزی تبدیل می‌شود؟",
    options: ["سنگ", "ابر", "شن", "یخچال"],
    answer: 1
  },
  {
    title: "مرحله سوم: بارش",
    q: "وقتی ابرها سنگین شوند چه اتفاقی می‌افتد؟",
    options: ["بارش رخ می‌دهد", "آب ناپدید می‌شود", "آسمان خاموش می‌شود", "خورشید خاموش می‌شود"],
    answer: 0
  },
  {
    title: "مرحله چهارم: نفوذ",
    q: "آب باران بعد از رسیدن به زمین چه می‌کند؟",
    options: ["در خاک نفوذ می‌کند", "به فضا می‌رود", "یخ می‌زند", "به ماه می‌رود"],
    answer: 0
  }
];

let currentSlide = 0;
let soundEnabled = true;
let score = 0;
let level = 1;
let lives = 3;
let gameInterval = null;
let fallTimers = [];
let basketX = 50;
let gamePaused = false;
let activeQuiz = false;
let quizUsed = [false, false, false, false];
let dropsCaughtSinceQuiz = 0;
let gameEnded = false;

function playEffect(id) {
  if (!soundEnabled) return;
  const audio = document.getElementById(id);
  if (audio) {
    audio.currentTime = 0;
    audio.play().catch(() => {});
  }
}

function showScreen(id) {
  playEffect("sound-click");
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
  const el = document.getElementById(id);
  if (el) el.classList.add("active");

  const introVideo = document.getElementById("intro-video");
  const eduVideo = document.getElementById("edu-video");

  if (introVideo && id !== "intro-screen") introVideo.pause();
  if (eduVideo && id !== "edu-screen") eduVideo.pause();

  if (id === "game-screen") {
    applyLevelTheme();
  }
}

function startApp() {
  const bgMusic = document.getElementById("bg-music");
  if (bgMusic && soundEnabled) {
    bgMusic.play().catch(() => {});
  }
  showScreen("home-screen");
}

function initSlides() {
  const dotsBox = document.getElementById("slide-dots");
  if (!dotsBox) return;

  dotsBox.innerHTML = "";
  slideData.forEach((_, i) => {
    const dot = document.createElement("button");
    dot.className = "dot" + (i === 0 ? " active" : "");
    dot.type = "button";
    dot.onclick = () => {
      currentSlide = i;
      updateSlide();
    };
    dotsBox.appendChild(dot);
  });

  updateSlide();
}

function updateSlide() {
  const img = document.getElementById("current-slide-img");
  const cap = document.getElementById("slide-caption");
  if (img) img.src = slideData[currentSlide].img;
  if (cap) cap.textContent = slideData[currentSlide].caption;

  document.querySelectorAll(".dot").forEach((d, i) => {
    d.classList.toggle("active", i === currentSlide);
  });
}

function changeSlide(dir) {
  currentSlide = (currentSlide + dir + slideData.length) % slideData.length;
  updateSlide();
}

function createRain() {
  const rain = document.getElementById("rain-container");
  if (!rain) return;

  rain.innerHTML = "";
  for (let i = 0; i < 35; i++) {
    const drop = document.createElement("div");
    drop.className = "rain-drop";
    drop.style.left = Math.random() * 100 + "%";
    drop.style.animationDuration = (1.2 + Math.random() * 1.8) + "s";
    drop.style.animationDelay = (Math.random() * 2.5) + "s";
    drop.style.opacity = (0.2 + Math.random() * 0.6).toFixed(2);
    rain.appendChild(drop);
  }
}

function stopAllTimers() {
  clearInterval(gameInterval);
  gameInterval = null;
  fallTimers.forEach(t => clearInterval(t));
  fallTimers = [];
}

function resetGameState() {
  score = 0;
  level = 1;
  lives = 3;
  basketX = 50;
  gamePaused = false;
  activeQuiz = false;
  quizUsed = [false, false, false, false];
  dropsCaughtSinceQuiz = 0;
  gameEnded = false;
}

function startGame() {
  resetGameState();
  stopAllTimers();

  const canvas = document.getElementById("game-canvas");
  if (canvas) {
    canvas.querySelectorAll(".drop-item").forEach(d => d.remove());
    canvas.className = "level-1";
  }

  const quizModal = document.getElementById("quiz-modal");
  if (quizModal) quizModal.classList.add("hidden");

  const resultModal = document.getElementById("modal-result");
  if (resultModal) resultModal.classList.add("hidden");

  updateGameHeader();
  updateProgress();
  applyLevelTheme();
  positionBasket();

  const basket = document.getElementById("basket");
  if (basket) basket.style.left = basketX + "%";

  gameInterval = setInterval(() => {
    if (!gamePaused && !activeQuiz && !gameEnded) {
      spawnDrop();
    }
  }, 1100);

  attachGameControls();
  showScreen("game-screen");
}

function attachGameControls() {
  const canvas = document.getElementById("game-canvas");
  if (!canvas) return;

  canvas.onmousemove = moveBasket;
  canvas.ontouchmove = function (e) {
    e.preventDefault();
    moveBasket(e);
  };

  window.onkeydown = function (e) {
    if (e.key === "ArrowLeft") moveBasketBy(-4);
    if (e.key === "ArrowRight") moveBasketBy(4);
  };
}

function positionBasket() {
  const basket = document.getElementById("basket");
  if (basket) basket.style.left = basketX + "%";
}

function moveBasket(e) {
  const canvas = document.getElementById("game-canvas");
  if (!canvas) return;

  const rect = canvas.getBoundingClientRect();
  const clientX = e.touches ? e.touches[0].clientX : e.clientX;
  let x = ((clientX - rect.left) / rect.width) * 100;
  basketX = Math.max(5, Math.min(95, x));
  positionBasket();
}

function moveBasketBy(delta) {
  basketX = Math.max(5, Math.min(95, basketX + delta));
  positionBasket();
}

function getRect(el) {
  return el.getBoundingClientRect();
}

function isColliding(a, b) {
  const r1 = getRect(a);
  const r2 = getRect(b);
  return !(
    r1.right < r2.left ||
    r1.left > r2.right ||
    r1.bottom < r2.top ||
    r1.top > r2.bottom
  );
}

function spawnDrop() {
  const canvas = document.getElementById("game-canvas");
  if (!canvas || gameEnded) return;

  const drop = document.createElement("img");
  drop.src = "raindrop.png";
  drop.className = "drop-item";
  drop.alt = "قطره";
  drop.style.left = (10 + Math.random() * 80) + "%";
  drop.style.top = "-40px";
  canvas.appendChild(drop);

  let y = -40;
  const speed = 2.2 + level * 0.8;

  const timer = setInterval(() => {
    if (gamePaused || activeQuiz || gameEnded) return;

    y += speed;
    drop.style.top = y + "px";

    const basket = document.getElementById("basket");
    if (basket && isColliding(drop, basket)) {
      clearInterval(timer);
      drop.remove();
      score += 10;
      dropsCaughtSinceQuiz += 1;
      playEffect("sound-score");
      updateGameHeader();
      updateProgress();
      checkStageAdvance();
      return;
    }

    if (y > 430) {
      clearInterval(timer);
      drop.remove();
      lives -= 1;
      playEffect("sound-click");
      updateGameHeader();

      if (lives <= 0) {
        endGame();
      }
    }
  }, 30);

  fallTimers.push(timer);
}

function checkStageAdvance() {
  if (gameEnded) return;

  if (dropsCaughtSinceQuiz >= 5) {
    dropsCaughtSinceQuiz = 0;

    if (level < 4) {
      triggerQuiz(level - 1);
    } else {
      endGame(true);
    }
  }
}

function updateGameHeader() {
  const scoreVal = document.getElementById("score-val");
  const levelVal = document.getElementById("level-val");
  const livesVal = document.getElementById("lives-val");

  if (scoreVal) scoreVal.textContent = score;
  if (levelVal) levelVal.textContent = level;
  if (livesVal) livesVal.textContent = "❤️".repeat(Math.max(0, lives));
}

function updateProgress() {
  const fill = document.getElementById("progress-fill");
  const text = document.getElementById("progress-text");
  const percent = Math.min(100, Math.round(((level - 1) / 3) * 100 + (dropsCaughtSinceQuiz / 5) * (100 / 4)));

  if (fill) fill.style.width = percent + "%";
  if (text) text.textContent = percent + "% کامل شده";
}

function applyLevelTheme() {
  const canvas = document.getElementById("game-canvas");
  if (!canvas) return;

  canvas.classList.remove("level-1", "level-2", "level-3", "level-4");
  canvas.classList.add("level-" + level);

  const bgByLevel = {
    1: "stage1.png",
    2: "stage2.png",
    3: "stage3.png",
    4: "stage4.png"
  };

  canvas.style.backgroundImage = "url('" + bgByLevel[level] + "')";
  canvas.style.backgroundSize = "cover";
  canvas.style.backgroundRepeat = "no-repeat";
  canvas.style.backgroundPosition = "center";
}

function triggerQuiz(index) {
  if (!quizData[index]) return;

  activeQuiz = true;
  gamePaused = true;

  const modal = document.getElementById("quiz-modal");
  const title = document.getElementById("quiz-title");
  const question = document.getElementById("quiz-question");
  const options = document.getElementById("quiz-options");
  const feedback = document.getElementById("quiz-feedback");

  if (title) title.textContent = quizData[index].title;
  if (question) question.textContent = quizData[index].q;
  if (feedback) feedback.textContent = "";
  if (options) options.innerHTML = "";

  quizData[index].options.forEach((opt, i) => {
    const btn = document.createElement("button");
    btn.className = "quiz-option";
    btn.type = "button";
    btn.textContent = opt;
    btn.onclick = () => checkQuizAnswer(index, i);
    if (options) options.appendChild(btn);
  });

  if (modal) modal.classList.remove("hidden");
}

function checkQuizAnswer(quizIndex, selectedIndex) {
  const item = quizData[quizIndex];
  const feedback = document.getElementById("quiz-feedback");

  if (!item) return;

  if (selectedIndex === item.answer) {
    if (feedback) feedback.textContent = "آفرین! پاسخ درست بود 🌟";
    playEffect("sound-score");
    quizUsed[quizIndex] = true;

    setTimeout(() => {
      closeQuizModal();
      level = Math.min(4, level + 1);
      gamePaused = false;
      applyLevelTheme();
      updateGameHeader();
      updateProgress();
    }, 1200);
  } else {
    if (feedback) feedback.textContent = "پاسخ درست نبود؛ دوباره تلاش کن 🤔";
    playEffect("sound-click");
  }
}

function skipQuiz() {
  closeQuizModal();
  gamePaused = false;
}

function closeQuizModal() {
  const modal = document.getElementById("quiz-modal");
  if (modal) modal.classList.add("hidden");
  activeQuiz = false;
}

function endGame(finished = false) {
  if (gameEnded) return;
  gameEnded = true;
  gamePaused = true;

  stopAllTimers();

  if (finished) {
    playEffect("sound-score");
  } else {
    playEffect("sound-gameover");
  }

  const title = document.getElementById("modal-title");
  const desc = document.getElementById("modal-desc");
  const modal = document.getElementById("modal-result");

  if (title) title.textContent = finished ? "آفرین! سفر چکه کامل شد" : "بازی تمام شد";
  if (desc) {
    desc.textContent = finished
      ? "تبریک! تو همه مراحل چرخه آب را با موفقیت پشت سر گذاشتی."
      : "چکه نتوانست سفرش را کامل کند. دوباره تلاش کن!";
  }
  if (modal) modal.classList.remove("hidden");
}

function closeModal() {
  const modal = document.getElementById("modal-result");
  if (modal) modal.classList.add("hidden");
}

document.addEventListener("DOMContentLoaded", () => {
  initSlides();
  createRain();
  showScreen("loader");

  const musicBtn = document.getElementById("music-toggle");
  if (musicBtn) {
    musicBtn.addEventListener("click", () => {
      soundEnabled = !soundEnabled;
      const bgMusic = document.getElementById("bg-music");
      if (soundEnabled) {
        musicBtn.textContent = "🔊";
        if (bgMusic) bgMusic.play().catch(() => {});
      } else {
        musicBtn.textContent = "🔇";
        if (bgMusic) bgMusic.pause();
      }
    });
  }

  const bgMusic = document.getElementById("bg-music");
  if (bgMusic) {
    bgMusic.volume = 0.45;
  }

  const loaderFill = document.getElementById("loader-progress-fill");
  let p = 0;
  const loading = setInterval(() => {
    p += 10;
    if (loaderFill) loaderFill.style.width = p + "%";
    if (p >= 100) clearInterval(loading);
  }, 120);
});

window.startApp = startApp;
window.showScreen = showScreen;
window.startGame = startGame;
window.endGame = endGame;
window.closeModal = closeModal;
window.changeSlide = changeSlide;
window.skipQuiz = skipQuiz;
window.moveBasketBy = moveBasketBy;
