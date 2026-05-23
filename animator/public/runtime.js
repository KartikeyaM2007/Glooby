const canvas = document.getElementById('glooby-canvas');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const params = new URLSearchParams(window.location.search);
const roomUrl = params.get('room');
const token = params.get('token');

let audioContext;
let audioDestination;
let call;
let frame = 0;
let talkingUntil = 0;
let mood = 'idle';
const hasGloobyRenderer = typeof window.gloobySetAnimation === 'function';
const animationQueue = [];
let activeAnimation = 'idle';
let animationBusyUntil = 0;

const HOLD_MS = {
  idle: 0,
  talking: 300,
  scream: 1100,
  smug: 800,
  confused: 900,
  magnify: 1800,
  chart: 1600,
  notepad: 1400,
  book: 1400,
  star: 1700,
  sleep: 1200,
  santa_hat: 1800,
  wave: 1200
};

function setStatus(text) {
  statusEl.textContent = text;
  console.log(text);
}

function applyAnimation(name) {
  activeAnimation = name;
  animationBusyUntil = performance.now() + (HOLD_MS[name] ?? 700);
  if (hasGloobyRenderer) {
    window.gloobySetAnimation(name);
  }
}

function queueAnimation(name, options = {}) {
  if (!name) return;
  const normalized = name === 'excited' ? 'scream' : name;
  if (!hasGloobyRenderer) {
    mood = normalized;
    return;
  }

  if (options.immediate || performance.now() >= animationBusyUntil || normalized === 'talking') {
    animationQueue.length = 0;
    applyAnimation(normalized);
    return;
  }

  const last = animationQueue[animationQueue.length - 1];
  if (last !== normalized && activeAnimation !== normalized) {
    animationQueue.push(normalized);
  }
}

function pumpAnimationQueue() {
  if (animationQueue.length && performance.now() >= animationBusyUntil) {
    applyAnimation(animationQueue.shift());
  }
  requestAnimationFrame(pumpAnimationQueue);
}

function drawGloobyPlaceholder() {
  frame += 1;
  const t = frame / 60;
  const isTalking = performance.now() < talkingUntil;
  const bounce = Math.sin(t * 3) * 8;
  const blink = Math.sin(t * 1.7) > 0.985;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#f4f0df';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = '#d8d2bd';
  ctx.lineWidth = 2;
  for (let x = 0; x < canvas.width; x += 80) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }

  ctx.save();
  ctx.translate(640, 360 + bounce);
  ctx.rotate(Math.sin(t * 2.2) * 0.04);

  ctx.strokeStyle = '#1f2328';
  ctx.lineWidth = 18;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  ctx.beginPath();
  ctx.moveTo(-145, -150);
  ctx.bezierCurveTo(-235, -95, -220, 105, -105, 150);
  ctx.bezierCurveTo(20, 200, 160, 130, 160, 5);
  ctx.bezierCurveTo(160, -120, 10, -168, -95, -102);
  ctx.bezierCurveTo(-165, -58, -150, 78, -55, 95);
  ctx.bezierCurveTo(35, 112, 80, 40, 60, -30);
  ctx.stroke();

  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(90, 30);
  ctx.quadraticCurveTo(220, 40, 270, -80);
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#1f2328';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.ellipse(-55, -62, 42, 55, -0.05, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(42, -70, 40, 52, 0.07, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fill();

  ctx.fillStyle = '#1f2328';
  if (blink) {
    ctx.fillRect(-90, -65, 70, 8);
    ctx.fillRect(8, -72, 68, 8);
  } else {
    ctx.beginPath();
    ctx.arc(-48 + Math.sin(t * 2) * 8, -58, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(47 + Math.sin(t * 2) * 8, -68, 10, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = '#1f2328';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-74, 46);
  if (isTalking) {
    const mouth = 18 + Math.abs(Math.sin(t * 18)) * 36;
    ctx.quadraticCurveTo(-15, 88 + mouth * 0.2, 54, 42);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(-10, 60, 38, mouth, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (mood === 'smug') {
    ctx.quadraticCurveTo(-8, 88, 70, 38);
    ctx.stroke();
  } else {
    ctx.quadraticCurveTo(-10, 68, 54, 50);
    ctx.stroke();
  }

  ctx.restore();

  ctx.fillStyle = '#1f2328';
  ctx.font = '700 30px Arial';
  ctx.fillText('GLOOBY MEDIA SPIKE', 40, 58);
  ctx.font = '20px Arial';
  ctx.fillText('Canvas video + generated audio track for Daily', 40, 92);

  requestAnimationFrame(drawGloobyPlaceholder);
}

function createAudioTrack() {
  audioContext = new AudioContext({ sampleRate: 48000 });
  audioDestination = audioContext.createMediaStreamDestination();
  const silent = audioContext.createGain();
  silent.gain.value = 0.00001;
  const oscillator = audioContext.createOscillator();
  oscillator.frequency.value = 220;
  oscillator.connect(silent).connect(audioDestination);
  oscillator.start();
  return audioDestination.stream.getAudioTracks()[0];
}

function setTalkingFor(durationMs) {
  talkingUntil = performance.now() + durationMs;
  if (hasGloobyRenderer) {
    queueAnimation('talking', { immediate: true });
  }
  setTimeout(() => {
    if (hasGloobyRenderer) queueAnimation('idle');
  }, durationMs + 250);
}

function speakText(text = 'Glooby is online and ready to optimize the room.') {
  const durationMs = Math.max(900, Math.min(5200, text.length * 55));
  setTalkingFor(durationMs);

  if ('speechSynthesis' in window && 'SpeechSynthesisUtterance' in window) {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.12;
    utterance.pitch = 1.35;
    utterance.volume = 1;
    const voices = window.speechSynthesis.getVoices();
    const preferredVoice = voices.find((voice) => /english|us|uk/i.test(`${voice.name} ${voice.lang}`));
    if (preferredVoice) utterance.voice = preferredVoice;
    utterance.onend = () => queueAnimation('idle');
    window.speechSynthesis.speak(utterance);
  }

  return durationMs;
}

function speakSpikeLine(text) {
  if (!audioContext || !audioDestination) return;
  if (hasGloobyRenderer) {
    queueAnimation('talking', { immediate: true });
  }
  if (text) speakText(text);
  const now = audioContext.currentTime;
  const notes = [392, 523.25, 659.25, 523.25, 440, 587.33, 493.88];
  notes.forEach((freq, index) => {
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    const start = now + index * 0.18;
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.18, start + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.15);
    osc.connect(gain).connect(audioDestination);
    osc.start(start);
    osc.stop(start + 0.18);
  });
  talkingUntil = performance.now() + notes.length * 180 + 250;
  mood = 'smug';
  setTimeout(() => {
    mood = 'idle';
    if (hasGloobyRenderer) {
      queueAnimation('idle');
    }
  }, notes.length * 180 + 700);
}

async function publishTracks() {
  const videoTrack = canvas.captureStream(30).getVideoTracks()[0];
  const audioTrack = createAudioTrack();

  call = window.DailyIframe.createCallObject({
    subscribeToTracksAutomatically: true,
    userName: 'Glooby'
  });

  call.on('joined-meeting', () => setStatus('Joined Daily. Publishing Glooby tracks...'));
  call.on('participant-updated', (event) => {
    if (event.participant?.local) {
      console.log('local tracks', Object.keys(event.participant.tracks ?? {}));
    }
  });
  call.on('error', (event) => console.error('Daily error', event));

  await call.join({ url: roomUrl, token: token || undefined });
  await call.updateInputSettings({
    inputSettings: {
      video: { settings: { customTrack: videoTrack } },
      audio: { settings: { customTrack: audioTrack } }
    }
  });
  await call.setLocalVideo(true);
  await call.setLocalAudio(true);

  setStatus('Glooby custom canvas video and generated audio are live in Daily.');
  window.__gloobyBotReady = true;
  setInterval(speakSpikeLine, 6000);
  speakSpikeLine();
}

if (!hasGloobyRenderer) {
  drawGloobyPlaceholder();
}
pumpAnimationQueue();

if (roomUrl) {
  publishTracks().catch((error) => {
    console.error(error);
    setStatus(`Daily join failed: ${error.message}`);
  });
} else {
  setStatus('Local preview mode. Add ?room=<Daily room URL> to publish tracks.');
  window.__gloobyBotReady = true;
  setInterval(speakSpikeLine, 6000);
  speakSpikeLine();
}

window.gloobySpike = {
  speak: speakSpikeLine,
  speakText,
  setAnimation: queueAnimation,
  setMood(nextMood) {
    queueAnimation(nextMood);
  }
};
