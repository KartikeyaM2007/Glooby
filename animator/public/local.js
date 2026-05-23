const video = document.getElementById('camera');
const input = document.getElementById('input');
const statusEl = document.getElementById('status');
const motionEl = document.getElementById('motion');
const motionCanvas = document.getElementById('motion-canvas');
const motionCtx = motionCanvas.getContext('2d', { willReadFrequently: true });

let stream = null;
let recognition = null;
let listening = false;
let autoListen = false;
let gloobySpeaking = false;
let previousFrame = null;
let lastMotionReaction = 0;

function setStatus(message) {
  statusEl.textContent = message;
  console.log(message);
}

async function speak(text) {
  const duration = Math.max(900, Math.min(5600, text.length * 55));
  gloobySpeaking = true;
  window.gloobySetAnimation?.('talking');

  try {
    const response = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
      signal: AbortSignal.timeout ? AbortSignal.timeout(9000) : undefined
    });
    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'TTS failed.' }));
      throw new Error(error.error || 'TTS failed.');
    }
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const audio = new Audio(url);
    audio.onended = () => {
      URL.revokeObjectURL(url);
      gloobySpeaking = false;
      window.gloobySetAnimation?.('idle');
      scheduleAutoListen();
    };
    audio.onerror = () => {
      URL.revokeObjectURL(url);
      gloobySpeaking = false;
      window.gloobySetAnimation?.('idle');
      scheduleAutoListen();
    };
    await audio.play();
    return;
  } catch (error) {
    console.warn('Falling back to browser speech:', error);
  }

  if ('speechSynthesis' in window && 'SpeechSynthesisUtterance' in window) {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.12;
    utterance.pitch = 1.35;
    utterance.volume = 1;
    const voices = window.speechSynthesis.getVoices();
    const voice = voices.find((candidate) => /english|us|uk/i.test(`${candidate.name} ${candidate.lang}`));
    if (voice) utterance.voice = voice;
    utterance.onend = () => {
      gloobySpeaking = false;
      window.gloobySetAnimation?.('idle');
      scheduleAutoListen();
    };
    window.speechSynthesis.speak(utterance);
  }

  window.setTimeout(() => {
    if (!gloobySpeaking) return;
    gloobySpeaking = false;
    window.gloobySetAnimation?.('idle');
    scheduleAutoListen();
  }, duration + 300);
}

async function getResponse(text) {
  const res = await fetch('/api/brain', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      text,
      context: {
        camera: motionEl.textContent,
        mode: 'local-camera-lab'
      }
    })
  });
  const payload = await res.json();
  if (!payload.ok) throw new Error(payload.error || 'Brain failed.');
  return payload.response;
}

async function respondTo(text) {
  input.value = text;
  setStatus(`You: ${text}\nGlooby is thinking...`);
  window.gloobySetAnimation?.('confused');
  const response = await getResponse(text);
  input.value = text;
  window.gloobySetAnimation?.(response.animation);
  window.setTimeout(() => speak(response.text), 500);
  setStatus(`You: ${text}\nGlooby: ${response.text}\nExpression: ${response.animation}\nBrain: ${response.source || 'local'}`);
}

async function startMedia() {
  if (stream) return;
  stream = await navigator.mediaDevices.getUserMedia({
    video: { width: 1280, height: 720 },
    audio: true
  });
  video.srcObject = stream;
  setStatus('Camera and microphone are ready. Use Listen Once or type a message.');
  requestAnimationFrame(detectMotion);
}

function stopMedia() {
  autoListen = false;
  if (recognition) recognition.abort();
  if (stream) {
    stream.getTracks().forEach((track) => track.stop());
    stream = null;
  }
  video.srcObject = null;
  previousFrame = null;
  listening = false;
  setStatus('Stopped.');
}

function createRecognition() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    setStatus('Speech recognition is not available in this browser. Type a message instead.');
    return null;
  }
  const instance = new SpeechRecognition();
  instance.lang = 'en-US';
  instance.interimResults = false;
  instance.maxAlternatives = 1;
  instance.onstart = () => {
    listening = true;
    setStatus('Listening...');
    window.gloobySetAnimation?.('confused');
  };
  instance.onerror = (event) => {
    listening = false;
    setStatus(`Mic error: ${event.error}`);
    window.gloobySetAnimation?.('idle');
  };
  instance.onend = () => {
    listening = false;
    if (autoListen && !gloobySpeaking) scheduleAutoListen();
  };
  instance.onresult = (event) => {
    listening = false;
    respondTo(event.results[0][0].transcript).catch((error) => setStatus(error.message));
  };
  return instance;
}

function listenOnce() {
  recognition ||= createRecognition();
  if (!recognition || listening) return;
  recognition.start();
}

function scheduleAutoListen() {
  if (!autoListen || listening || gloobySpeaking) return;
  window.setTimeout(() => {
    if (autoListen && !listening && !gloobySpeaking) listenOnce();
  }, 650);
}

function detectMotion() {
  if (!stream || video.readyState < 2) {
    requestAnimationFrame(detectMotion);
    return;
  }

  motionCtx.drawImage(video, 0, 0, motionCanvas.width, motionCanvas.height);
  const frame = motionCtx.getImageData(0, 0, motionCanvas.width, motionCanvas.height);

  if (previousFrame) {
    let diff = 0;
    for (let i = 0; i < frame.data.length; i += 16) {
      diff += Math.abs(frame.data[i] - previousFrame.data[i]);
      diff += Math.abs(frame.data[i + 1] - previousFrame.data[i + 1]);
      diff += Math.abs(frame.data[i + 2] - previousFrame.data[i + 2]);
    }
    const score = Math.round(diff / (frame.data.length / 16));
    motionEl.textContent = `motion: ${score}`;

    if (score > 38 && Date.now() - lastMotionReaction > 3500 && !listening && !gloobySpeaking) {
      lastMotionReaction = Date.now();
      window.gloobySetAnimation?.('confused');
      window.setTimeout(() => window.gloobySetAnimation?.('idle'), 1000);
    }
  }

  previousFrame = frame;
  requestAnimationFrame(detectMotion);
}

document.getElementById('start').onclick = () => startMedia().catch((error) => setStatus(error.message));
document.getElementById('listen').onclick = listenOnce;
document.getElementById('auto').onclick = async () => {
  await startMedia().catch((error) => setStatus(error.message));
  autoListen = !autoListen;
  document.getElementById('auto').textContent = autoListen ? 'Auto On' : 'Auto Listen';
  setStatus(autoListen ? 'Auto listening is on. Speak naturally after Glooby finishes.' : 'Auto listening is off.');
  scheduleAutoListen();
};
document.getElementById('send').onclick = () => respondTo(input.value).catch((error) => setStatus(error.message));
document.getElementById('stop').onclick = stopMedia;

document.querySelectorAll('[data-pose]').forEach((button) => {
  button.onclick = () => window.gloobySetAnimation?.(button.dataset.pose);
});

window.gloobySetAnimation?.('idle');
