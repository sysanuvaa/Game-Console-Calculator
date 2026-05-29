let expression = "";
let audioCtx = null;

function getAudioCtx() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    audioCtx.resume();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

function playSound(frequency, type, duration, volume = 0.3) {
  const ctx = getAudioCtx();
  const oscillator = ctx.createOscillator();
  const gainNode = ctx.createGain();
  oscillator.connect(gainNode);
  gainNode.connect(ctx.destination);
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, ctx.currentTime);
  gainNode.gain.setValueAtTime(volume, ctx.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
  oscillator.start(ctx.currentTime);
  oscillator.stop(ctx.currentTime + duration);
}

function soundNumber() {
  playSound(520, 'square', 0.08);
}

function soundOperator() {
  playSound(380, 'square', 0.08);
}

function soundEquals() {
  playSound(520, 'square', 0.08);
  setTimeout(() => playSound(660, 'square', 0.08), 80);
  setTimeout(() => playSound(780, 'square', 0.12), 160);
}

function soundClear() {
  playSound(400, 'square', 0.08);
  setTimeout(() => playSound(300, 'square', 0.08), 80);
  setTimeout(() => playSound(200, 'square', 0.1), 160);
}

function soundError() {
  playSound(150, 'sawtooth', 0.3, 0.4);
}

/* UPDATE DISPLAY */
function updateDisplay() {
  document.getElementById("display").innerText = expression === "" ? "0" : expression;
}

/* FLASH BUTTON */
function flashButton(selector) {
  const btn = document.querySelector(selector);
  if (!btn) return;
  btn.classList.add("pressed");
  setTimeout(() => btn.classList.remove("pressed"), 150);
}

const keyMap = {
  '1': '.btn-1', '2': '.btn-2', '3': '.btn-3',
  '4': '.btn-4', '5': '.btn-5', '6': '.btn-6',
  '7': '.btn-7', '8': '.btn-8', '9': '.btn-9',
  '0': '.btn-0',
  '+': '.btn-plus', '-': '.btn-minus',
  '*': '.btn-mul',  '/': '.btn-div',
  '%': '.btn-mod',  '=': '.btn-eq',
  'Enter': '.btn-eq', 'Escape': '.btn-clear'
};

/* BUTTON PRESS */
function press(value, btnClass) {
  expression += value;
  updateDisplay();
  if (btnClass) flashButton(btnClass);
  if (!isNaN(value)) soundNumber();
  else soundOperator();
}

/* CALCULATE */
function calculate(btnClass) {
  try {
    const result = Function('"use strict"; return (' + expression + ')')();
    expression = result.toString();
    updateDisplay();
    soundEquals();
  } catch {
    expression = "";
    document.getElementById("display").innerText = "Error";
    soundError();
  }
  if (btnClass) flashButton(btnClass);
}

/* CLEAR */
function clearDisplay(btnClass) {
  expression = "";
  updateDisplay();
  if (btnClass) flashButton(btnClass);
  soundClear();
}

/* KEYBOARD SUPPORT */
document.addEventListener("keydown", function(e) {
  const key = e.key;
  const btnClass = keyMap[key];
  if (!isNaN(key) && key !== " ") press(key, btnClass);
  else if (['+','-','*','/','%'].includes(key)) press(key, btnClass);
  else if (key === 'Enter') calculate(btnClass);
  else if (key === 'Backspace') { expression = expression.slice(0,-1); updateDisplay(); soundOperator(); }
  else if (key === 'Escape') clearDisplay(btnClass);
});

/* WINDOW DRAG */
const win = document.getElementById('window');
const titlebar = document.getElementById('titlebar');
let isDragging = false;
let offsetX, offsetY;

titlebar.addEventListener('mousedown', (e) => {
  isDragging = true;
  offsetX = e.clientX - win.getBoundingClientRect().left;
  offsetY = e.clientY - win.getBoundingClientRect().top;
});

document.addEventListener('mousemove', (e) => {
  if (!isDragging) return;
  win.style.left = (e.clientX - offsetX) + 'px';
  win.style.top  = (e.clientY - offsetY) + 'px';
  win.style.transform = 'none';
});

document.addEventListener('mouseup', () => isDragging = false);

/* MINIMIZE */
function minimizeWindow() {
  const calc = document.getElementById('calculator');
  calc.style.display = calc.style.display === 'none' ? 'block' : 'none';
}

/* CLOSE */
function closeWindow() {
  document.getElementById('window').style.display = 'none';
}