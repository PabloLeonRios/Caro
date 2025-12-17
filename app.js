/* app.js — REEMPLAZAR COMPLETO
   Flujo:
   Intro Card -> Start -> Entrance (intro + amb_entrance) -> HP ->
   Letter (sfx_paper + typewriter) -> Abrir -> Hogwarts (amb_hp)
   + INTERACCIÓN: en Hogwarts click => Lumos (flash + sfx_magic + subs)
*/

const $ = (id) => document.getElementById(id);

// UI
const btnStart = $("btnStart");
const btnToggleSubs = $("btnToggleSubs");
const fadeScreen = $("fadeScreen");

const introCard = $("introCard");
const entranceScreen = $("entranceScreen");
const btnGoHP = $("btnGoHP");

const hpLetterScreen = $("hpLetterScreen");
const letterText = $("letterText");
const btnOpenLetter = $("btnOpenLetter");
const btnSkipLetter = $("btnSkipLetter");

const hpWorldScreen = $("hpWorldScreen");

// Spell UI
const spellOverlay = $("spellOverlay");

// Audio
const audioIntro = $("audioIntro");
const audioAmbEntrance = $("audioAmbEntrance");
const audioAmbHP = $("audioAmbHP");
const sfxPaper = $("sfxPaper");
const sfxWhoosh = $("sfxWhoosh");
const sfxMagic = $("sfxMagic");

// Date
const todayDateEl = $("todayDate");

// Subs
let subsOn = true;

// ===== Helpers audio =====
function stopAudio(a) {
  if (!a) return;
  try { a.pause(); a.currentTime = 0; } catch(_) {}
}

async function playAudio(a, { volume = 1, loop = false, fadeIn = 0 } = {}) {
  if (!a) return;
  a.loop = loop;
  a.volume = fadeIn > 0 ? 0 : volume;

  try {
    await a.play();
  } catch (e) {}

  if (fadeIn > 0) {
    let v = 0;
    const step = volume / Math.max(1, Math.floor(fadeIn / 120));
    const iv = setInterval(() => {
      v += step;
      a.volume = Math.min(v, volume);
      if (v >= volume) clearInterval(iv);
    }, 120);
  }
}

function fadeToBlack(ms = 900) {
  if (!fadeScreen) return;
  fadeScreen.style.transitionDuration = `${ms}ms`;
  fadeScreen.classList.add("on");
}

function fadeFromBlack(ms = 900) {
  if (!fadeScreen) return;
  fadeScreen.style.transitionDuration = `${ms}ms`;
  fadeScreen.classList.remove("on");
}

function show(el) {
  if (!el) return;
  el.classList.add("on");
  el.setAttribute("aria-hidden", "false");
}

function hide(el) {
  if (!el) return;
  el.classList.remove("on");
  el.setAttribute("aria-hidden", "true");
}

// ===== Typewriter =====
function typewriter(el, fullText, { charDelay = 16, linePause = 260 } = {}) {
  if (!el) return;
  if (!fullText) fullText = el.textContent || "";
  if (el.dataset.twFull) fullText = el.dataset.twFull;

  if (!el.dataset.twFull) el.dataset.twFull = fullText;
  if (el.dataset.twRunning === "1") return;

  el.dataset.twRunning = "1";
  el.textContent = "";

  let i = 0;
  const tick = () => {
    if (i >= fullText.length) {
      el.dataset.twRunning = "0";
      return;
    }
    const ch = fullText[i];
    el.textContent += ch;
    i++;
    setTimeout(tick, ch === "\n" ? linePause : charDelay);
  };
  tick();
}

// ===== Init date =====
(function initDate() {
  if (!todayDateEl) return;
  const d = new Date();
  todayDateEl.textContent = d.toLocaleDateString("es-AR", { year: "numeric", month: "2-digit", day: "2-digit" });
})();

// ===== Subs toggle =====
(function initSubs() {
  if (!btnToggleSubs) return;
  subsOn = !document.body.classList.contains("subs-off");
  btnToggleSubs.textContent = `Subtítulos: ${subsOn ? "ON" : "OFF"}`;

  btnToggleSubs.addEventListener("click", () => {
    subsOn = !subsOn;
    btnToggleSubs.textContent = `Subtítulos: ${subsOn ? "ON" : "OFF"}`;
    document.body.classList.toggle("subs-off", !subsOn);
  });
})();

// ===== Start Experience =====
if (btnStart) {
  btnStart.addEventListener("click", async () => {
    btnStart.disabled = true;

    // Música intro (fondo)
    await playAudio(audioIntro, { volume: 0.75, loop: true, fadeIn: 700 });

    // Ambiente entrada (suave)
    await playAudio(audioAmbEntrance, { volume: 0.35, loop: true, fadeIn: 900 });

    // Fade + mostrar Entrance
    fadeToBlack(800);
    setTimeout(() => {
      hide(introCard);
      show(entranceScreen);
      fadeFromBlack(900);
      btnStart.disabled = false;
    }, 900);
  });
}

// ===== Ir a Harry Potter (mostrar carta) =====
if (btnGoHP) {
  btnGoHP.addEventListener("click", async () => {
    // Cortamos música Disney
    stopAudio(audioIntro);
    stopAudio(audioAmbEntrance);

    // Whoosh
    await playAudio(sfxWhoosh, { volume: 0.55, loop: false });

    fadeToBlack(650);
    setTimeout(() => {
      hide(entranceScreen);
      show(hpLetterScreen);
      fadeFromBlack(850);

      // Sonido papel + escribir
      playAudio(sfxPaper, { volume: 0.25, loop: false });

      if (letterText) {
        if (!letterText.dataset.twFull) letterText.dataset.twFull = letterText.textContent;
        typewriter(letterText, letterText.dataset.twFull);
      }

      setTimeout(() => stopAudio(sfxPaper), 3200);

    }, 700);
  });
}

// ===== Abrir la carta -> Hogwarts + música HP =====
async function goToHogwarts() {
  await playAudio(sfxWhoosh, { volume: 0.65, loop: false });

  fadeToBlack(650);
  setTimeout(async () => {
    hide(hpLetterScreen);
    show(hpWorldScreen);
    fadeFromBlack(900);

    // Música HP (loop)
    await playAudio(audioAmbHP, { volume: 0.75, loop: true, fadeIn: 800 });
  }, 700);
}

if (btnOpenLetter) btnOpenLetter.addEventListener("click", goToHogwarts);
if (btnSkipLetter) btnSkipLetter.addEventListener("click", goToHogwarts);

// ===== Hechizo: click en Hogwarts => Lumos =====
let spellCooldown = false;

function triggerSpell() {
  if (!spellOverlay || spellCooldown) return;
  spellCooldown = true;

  // SFX magia (corto)
  playAudio(sfxMagic, { volume: 0.7, loop: false });

  // Flash + caption
  spellOverlay.classList.add("on");
  setTimeout(() => spellOverlay.classList.remove("on"), 650);

  // Cooldown para que no spamee
  setTimeout(() => { spellCooldown = false; }, 1200);
}

if (hpWorldScreen) {
  hpWorldScreen.addEventListener("click", triggerSpell);
  hpWorldScreen.addEventListener("touchstart", triggerSpell, { passive: true });
}
