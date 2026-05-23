/**
 * GLOOBY.JS — fluid paperclip assistant rebuilt from the reference video.
 * Adds the missing facial phonemes, real state handling, stronger paperclip motion,
 * chart/no-card/star/santa/magnifier/sleep scenes, and springy wire follow-through.
 */
(function () {
  const canvas = document.getElementById('glooby-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const CX = 640, CY = 360;
  const TAU = Math.PI * 2;

  const MOUTH_SHAPES = {
    mouth_rest:      { type: 'line',   w: 30, h:  3, cp:  7, tilt:  0, teeth: false },
    mouth_closed:    { type: 'line',   w: 34, h: -2, cp: -4, tilt:  0, teeth: false },
    smirk:           { type: 'line',   w: 42, h:  7, cp: 14, tilt: -8, teeth: false },
    smug_grin:       { type: 'teeth',  w: 48, h: 22, cp: 14, tilt: -4, teeth: true  },
    mouth_mid:       { type: 'open',   w: 38, h: 28, cp: 16, tilt:  0, teeth: true  },
    mouth_narrow:    { type: 'line',   w: 22, h:  5, cp:  6, tilt:  0, teeth: false },
    mouth_round:     { type: 'round',  w: 24, h: 34, cp: 14, tilt:  0, teeth: false },
    mouth_open_wide: { type: 'scream', w: 64, h: 56, cp: 30, tilt: -4, teeth: true  },
    mouth_f:         { type: 'f',      w: 34, h: 16, cp:  8, tilt:  1, teeth: true  },
    mouth_s:         { type: 's',      w: 34, h: 16, cp:  8, tilt: -2, teeth: true  },
    mouth_frown:     { type: 'line',   w: 38, h: -8, cp:-14, tilt:  0, teeth: false },
    mouth_oops:      { type: 'round',  w: 18, h: 26, cp:  8, tilt:  0, teeth: false }
  };

  const SPEECH_MOUTHS = [
    'mouth_rest', 'mouth_mid', 'mouth_narrow', 'mouth_f',
    'mouth_s', 'mouth_round', 'mouth_closed', 'mouth_mid'
  ];

  const POSES = {
    idle: {
      mouth: 'smirk', lidDrop: 0.46, lidAngle: 12, lookX: 0, lookY: 4,
      tilt: -2, bend: 0, stretch: 1, squash: 1, curl: 0, lift: 0,
      arms: 0, leftArm: -45, rightArm: 45, eyeMode: 'normal'
    },
    talking: {
      mouth: 'mouth_mid', lidDrop: 0.34, lidAngle: 28, lookX: 0, lookY: 8,
      tilt: -4, bend: 11, stretch: 1.04, squash: 0.98, curl: 3, lift: -2,
      arms: 0.15, leftArm: -55, rightArm: 60, eyeMode: 'normal'
    },
    scream: {
      mouth: 'mouth_open_wide', lidDrop: 0.08, lidAngle: 36, lookX: 0, lookY: 5,
      tilt: 3, bend: -6, stretch: 1.16, squash: 0.92, curl: 8, lift: -9,
      arms: 1, leftArm: -138, rightArm: 138, eyeMode: 'normal'
    },
    smug: {
      mouth: 'smug_grin', lidDrop: 0.66, lidAngle: -5, lookX: -6, lookY: 5,
      tilt: -10, bend: 7, stretch: 0.98, squash: 1.04, curl: -5, lift: 2,
      arms: 0, leftArm: -45, rightArm: 45, eyeMode: 'normal'
    },
    confused: {
      mouth: 'mouth_oops', lidDrop: 0.28, lidAngle: -18, lookX: 5, lookY: 2,
      tilt: 10, bend: 22, stretch: 1.02, squash: 0.98, curl: 18, lift: 0,
      arms: 0.35, leftArm: -90, rightArm: 20, eyeMode: 'stalks'
    },
    magnify: {
      mouth: 'mouth_open_wide', lidDrop: 0.38, lidAngle: -8, lookX: -5, lookY: 4,
      tilt: -5, bend: 7, stretch: 1.05, squash: 0.97, curl: 4, lift: -4,
      arms: 1, leftArm: -40, rightArm: -82, eyeMode: 'magnify'
    },
    notepad: {
      mouth: 'mouth_closed', lidDrop: 0.55, lidAngle: 3, lookX: 10, lookY: 9,
      tilt: -3, bend: 4, stretch: 1, squash: 1, curl: 0, lift: 0,
      arms: 1, leftArm: -25, rightArm: 78, eyeMode: 'normal'
    },
    book: {
      mouth: 'smirk', lidDrop: 0.50, lidAngle: 4, lookX: 8, lookY: 6,
      tilt: -8, bend: 9, stretch: 1.03, squash: 0.98, curl: 5, lift: -2,
      arms: 1, leftArm: -30, rightArm: 94, eyeMode: 'normal'
    },
    santa_hat: {
      mouth: 'smug_grin', lidDrop: 0.24, lidAngle: 12, lookX: 0, lookY: 6,
      tilt: 2, bend: -2, stretch: 1.05, squash: 0.97, curl: 5, lift: -4,
      arms: 1, leftArm: -115, rightArm: 120, eyeMode: 'normal'
    },
    wave: {
      mouth: 'mouth_mid', lidDrop: 0.32, lidAngle: 14, lookX: 0, lookY: 6,
      tilt: -6, bend: 10, stretch: 1.03, squash: 0.99, curl: 7, lift: -2,
      arms: 1, leftArm: -45, rightArm: 120, eyeMode: 'normal'
    },
    sleep: {
      mouth: 'mouth_rest', lidDrop: 0.9, lidAngle: 0, lookX: 0, lookY: 0,
      tilt: 0, bend: 0, stretch: 1, squash: 1, curl: 0, lift: 0,
      arms: 0, leftArm: -45, rightArm: 45, eyeMode: 'sleep'
    },
    chart: {
      mouth: 'smirk', lidDrop: 0.25, lidAngle: 0, lookX: 0, lookY: 5,
      tilt: 0, bend: 0, stretch: 1, squash: 1, curl: 0, lift: 0,
      arms: 0, leftArm: -45, rightArm: 45, eyeMode: 'chart'
    },
    star: {
      mouth: 'mouth_mid', lidDrop: 0.2, lidAngle: 0, lookX: 0, lookY: 0,
      tilt: 0, bend: 0, stretch: 1, squash: 1, curl: 0, lift: 0,
      arms: 0, leftArm: -45, rightArm: 45, eyeMode: 'star'
    }
  };

  const state = {
    current: 'idle', time: 0, x: CX, y: CY,
    target: { ...POSES.idle },
    body: {
      tilt: -2, tiltV: 0, bend: 0, bendV: 0, stretch: 1, stretchV: 0,
      squash: 1, squashV: 0, curl: 0, curlV: 0, lift: 0, liftV: 0,
      wobble: 0, wobbleV: 0
    },
    face: {
      lidDrop: 0.46, lidDropV: 0, lidAngle: 12, lidAngleV: 0,
      lookX: 0, lookXV: 0, lookY: 4, lookYV: 0,
      mouth: { ...MOUTH_SHAPES.smirk }, targetMouthKey: 'smirk', talkingMouthKey: 'mouth_mid', autoTalk: true,
      blinkTimer: 1.2, blinkProgress: 0, blinking: false
    },
    armsAlpha: 0, armsAlphaV: 0,
    leftArm: -45, leftArmV: 0, rightArm: 45, rightArmV: 0,
    props: {
      magnifier: 0, magnifierV: 0,
      notepad: 0, notepadV: 0,
      book: 0, bookV: 0,
      santa: 0, santaV: 0,
      star: 0, starV: 0,
      chart: 0, chartV: 0,
      sleep: 0, sleepV: 0
    },
    oneShot: null,
    dirtyKick: 0
  };

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
  function easeInOut(t) { return t < 0.5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3) / 2; }

  function spring(obj, key, target, stiffness, damping, dt) {
    const vKey = key + 'V';
    if (obj[vKey] === undefined) obj[vKey] = 0;
    const force = (target - obj[key]) * stiffness;
    obj[vKey] = (obj[vKey] + force * dt) * Math.exp(-damping * dt);
    obj[key] += obj[vKey] * dt;
  }

  function setState(rawName) {
    let name = rawName;
    if (name === 'excited') name = 'scream';
    const pose = POSES[name];
    if (!pose) return;

    const changed = state.current !== name;
    state.current = name;
    state.target = { ...pose };
    state.face.targetMouthKey = pose.mouth;

    if (name === 'talking') state.face.autoTalk = true;
    if (changed) {
      state.dirtyKick = 1;
      state.body.bendV += (name === 'scream' ? -380 : name === 'confused' ? 240 : 120);
      state.body.liftV += (name === 'scream' || name === 'star' ? -90 : -30);
    }

    if (['magnify', 'santa_hat', 'star'].includes(name)) {
      state.oneShot = { name, t: 0, duration: name === 'santa_hat' ? 3.2 : 2.8 };
    } else {
      state.oneShot = null;
    }
  }

  function propTarget(name) {
    switch (name) {
      case 'magnifier': return state.current === 'magnify' ? 1 : 0;
      case 'notepad': return state.current === 'notepad' ? 1 : 0;
      case 'book': return state.current === 'book' ? 1 : 0;
      case 'santa': return state.current === 'santa_hat' ? 1 : 0;
      case 'star': return state.current === 'star' ? 1 : 0;
      case 'chart': return state.current === 'chart' ? 1 : 0;
      case 'sleep': return state.current === 'sleep' ? 1 : 0;
      default: return 0;
    }
  }

  function update(dt) {
    state.time += dt;
    const t = state.time;

    if (state.oneShot) {
      state.oneShot.t += dt;
      if (state.oneShot.t >= state.oneShot.duration) {
        const finished = state.oneShot.name;
        state.oneShot = null;
        if (['magnify', 'santa_hat', 'star'].includes(finished)) setState('idle');
      }
    }

    state.dirtyKick = lerp(state.dirtyKick, 0, clamp(dt * 3, 0, 1));

    const shake = state.current === 'scream' ? Math.sin(t * 52) * 4 : 0;
    const talkPulse = state.current === 'talking' ? Math.sin(t * 14) * 4 : 0;
    const idleBreath = Math.sin(t * 2.2) * 2.4;
    const targetBend = state.target.bend + idleBreath + talkPulse + shake;
    const targetCurl = state.target.curl + Math.sin(t * 3.1) * (state.current === 'idle' ? 1.8 : 4.2);
    const targetStretch = state.target.stretch + (state.current === 'talking' ? Math.sin(t * 13) * 0.025 : 0);
    const targetSquash = state.target.squash - (targetStretch - 1) * 0.45;
    const targetLift = state.target.lift + (state.current === 'idle' ? Math.sin(t * 2.4) * 5 : Math.sin(t * 5.3) * 2);

    spring(state.body, 'tilt', state.target.tilt + Math.sin(t * 2.6) * 1.4, 120, 16, dt);
    spring(state.body, 'bend', targetBend, 115, 12, dt);
    spring(state.body, 'stretch', targetStretch, 170, 16, dt);
    spring(state.body, 'squash', targetSquash, 170, 16, dt);
    spring(state.body, 'curl', targetCurl, 120, 13, dt);
    spring(state.body, 'lift', targetLift, 150, 15, dt);
    spring(state.body, 'wobble', state.current === 'scream' ? Math.sin(t * 40) * 10 : Math.sin(t * 2.8) * 2, 90, 12, dt);

    spring(state.face, 'lidDrop', state.target.lidDrop, 220, 18, dt);
    spring(state.face, 'lidAngle', state.target.lidAngle, 160, 18, dt);
    spring(state.face, 'lookX', state.target.lookX + Math.sin(t * 1.7) * 1.4, 190, 18, dt);
    spring(state.face, 'lookY', state.target.lookY + Math.cos(t * 1.9) * 1.1, 190, 18, dt);

    spring(state, 'armsAlpha', state.target.arms, 140, 16, dt);
    const wave = state.current === 'wave' || state.current === 'santa_hat';
    const leftTarget = state.target.leftArm + (wave ? Math.sin(t * 10) * 38 : 0);
    const rightTarget = state.target.rightArm + (wave ? Math.cos(t * 11) * 42 : 0);
    spring(state, 'leftArm', leftTarget, 140, 13, dt);
    spring(state, 'rightArm', rightTarget, 140, 13, dt);

    for (const k of Object.keys(state.props)) {
      spring(state.props, k, propTarget(k), 160, 17, dt);
    }

    // Speech phoneme cycling. Explicit mouth buttons disable this until Talking is clicked again.
    let mouthKey = state.face.targetMouthKey;
    if (state.current === 'talking' && state.face.autoTalk) {
      const idx = Math.floor(t * 9.5) % SPEECH_MOUTHS.length;
      mouthKey = SPEECH_MOUTHS[idx];
    }
    const m = MOUTH_SHAPES[mouthKey] || MOUTH_SHAPES.smirk;
    const blend = clamp(dt * 18, 0, 1);
    state.face.mouth.w = lerp(state.face.mouth.w, m.w, blend);
    state.face.mouth.h = lerp(state.face.mouth.h, m.h, blend);
    state.face.mouth.cp = lerp(state.face.mouth.cp, m.cp, blend);
    state.face.mouth.tilt = lerp(state.face.mouth.tilt, m.tilt || 0, blend);
    state.face.mouth.type = m.type;
    state.face.mouth.teeth = m.teeth;

    // Random-ish blinking with fast closing/opening.
    state.face.blinkTimer -= dt;
    if (state.face.blinkTimer <= 0 && !state.face.blinking && state.current !== 'scream' && state.current !== 'sleep') {
      state.face.blinking = true;
      state.face.blinkProgress = 0;
    }
    if (state.face.blinking) {
      state.face.blinkProgress += dt / 0.16;
      if (state.face.blinkProgress >= 1) {
        state.face.blinking = false;
        state.face.blinkProgress = 0;
        state.face.blinkTimer = 2.4 + Math.sin(t * 1.71) * 0.9 + Math.random() * 1.3;
      }
    }
  }

  function background() {
    const W = canvas.width, H = canvas.height;
    ctx.fillStyle = '#f8f6ee';
    ctx.fillRect(0, 0, W, H);
    ctx.save();
    ctx.globalAlpha = 0.28;
    ctx.strokeStyle = '#e4dccd';
    ctx.lineWidth = 2;
    for (let x = -20; x < W + 40; x += 92) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 50, H);
      ctx.stroke();
    }
    ctx.restore();
    ctx.save();
    ctx.strokeStyle = '#77bd4d';
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, W - 8, H - 8);
    ctx.restore();
  }

  function setStroke(width, color) {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
  }

  function warped(x, y) {
    const b = state.body.bend;
    const c = state.body.curl;
    const wob = state.body.wobble;
    const yn = (y + 120) / 240;
    const endWeight = Math.pow(clamp(yn, 0, 1), 1.5);
    const wave = Math.sin(state.time * 4.4 + y * 0.035) * (2.2 + Math.abs(b) * 0.025);
    return [
      x + b * endWeight + c * Math.sin((y + 25) * 0.027) + wave + wob * endWeight * 0.35,
      y + Math.sin(state.time * 3.3 + x * 0.05) * 1.3
    ];
  }

  function traceClipPath() {
    function m(x,y){ const p = warped(x,y); ctx.moveTo(p[0], p[1]); }
    function l(x,y){ const p = warped(x,y); ctx.lineTo(p[0], p[1]); }
    function c(x1,y1,x2,y2,x3,y3){
      const p1 = warped(x1,y1), p2 = warped(x2,y2), p3 = warped(x3,y3);
      ctx.bezierCurveTo(p1[0],p1[1],p2[0],p2[1],p3[0],p3[1]);
    }

    ctx.beginPath();
    m(-48, 94);
    l(-48, -64);
    c(-48, -118, 58, -118, 58, -58);
    l(38, 88);
    c(32, 132, -12, 130, -5, 88);
    l(15, -48);
    c(18, -78, -27, -78, -25, -45);
    l(-25, 76);
  }

  function drawWire() {
    setStroke(22, '#303030'); traceClipPath(); ctx.stroke();
    setStroke(12, '#f3f1ea'); traceClipPath(); ctx.stroke();
    setStroke(4.2, '#3b3b3b'); traceClipPath(); ctx.stroke();
    // Subtle internal highlight to make the bending read as wire rather than static outline.
    ctx.save();
    ctx.globalAlpha = 0.34;
    setStroke(2, '#ffffff');
    ctx.setLineDash([36, 22]);
    traceClipPath(); ctx.stroke();
    ctx.restore();
  }

  function drawArm(anchorX, anchorY, angleDeg, len, handType) {
    const angle = angleDeg * Math.PI / 180;
    const p0 = warped(anchorX, anchorY);
    const ex = p0[0] + Math.sin(angle) * len;
    const ey = p0[1] + Math.cos(angle) * len;
    const cx = p0[0] + Math.sin(angle + 0.7) * len * 0.45;
    const cy = p0[1] + Math.cos(angle + 0.4) * len * 0.45;

    ctx.beginPath();
    ctx.moveTo(p0[0], p0[1]);
    ctx.quadraticCurveTo(cx, cy, ex, ey);
    setStroke(8, '#3f3f3f'); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.quadraticCurveTo(cx, cy, ex, ey);
    setStroke(4.5, '#eeeeee'); ctx.stroke();

    ctx.save();
    ctx.translate(ex, ey);
    ctx.rotate(-angle);
    ctx.fillStyle = '#f7f7f7'; ctx.strokeStyle = '#2f2f2f'; ctx.lineWidth = 2.2;
    if (handType === 'point') {
      ctx.beginPath(); ctx.moveTo(-3, 0); ctx.lineTo(18, -8); ctx.lineTo(4, 8); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.arc(0, 0, 5, 0, TAU); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }

  function blinkScale() {
    if (state.current === 'sleep') return 0.04;
    if (!state.face.blinking) return 1;
    return 1 - Math.sin(state.face.blinkProgress * Math.PI);
  }

  function drawEye(ex, ey, rx, ry, pupilX, pupilY, isRight, extraRot) {
    const bs = blinkScale();
    ctx.save();
    const p = warped(ex, ey);
    ctx.translate(p[0], p[1]);
    ctx.rotate((extraRot || 0) * Math.PI / 180);

    // Eyeball.
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry * Math.max(bs, 0.08), 0, 0, TAU);
    ctx.fillStyle = '#fbfbfb'; ctx.fill();
    ctx.strokeStyle = '#222'; ctx.lineWidth = 3; ctx.stroke();

    if (bs > 0.12 && state.current !== 'sleep') {
      ctx.save();
      ctx.beginPath(); ctx.ellipse(0, 0, rx - 1, ry - 1, 0, 0, TAU); ctx.clip();
      ctx.beginPath();
      ctx.ellipse(
        clamp(pupilX + state.face.lookX, -rx * 0.45, rx * 0.45),
        clamp(pupilY + state.face.lookY * 0.45, -ry * 0.25, ry * 0.42),
        6.2, 8.5, 0, 0, TAU
      );
      ctx.fillStyle = '#222'; ctx.fill();
      ctx.beginPath(); ctx.arc(pupilX + state.face.lookX - 2, pupilY - 3, 1.7, 0, TAU);
      ctx.fillStyle = '#fff'; ctx.fill();
      ctx.restore();
    }

    if (state.current !== 'sleep') {
      const lidY = -ry + (ry * 2 * state.face.lidDrop);
      const lidRot = (isRight ? -state.face.lidAngle : state.face.lidAngle) * Math.PI / 180;
      ctx.save();
      ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, TAU); ctx.clip();
      ctx.translate(0, lidY);
      ctx.rotate(lidRot);
      ctx.fillStyle = '#d2cdd1';
      ctx.fillRect(-rx * 2, -ry * 2.4, rx * 4, ry * 2.4);
      ctx.beginPath(); ctx.moveTo(-rx * 2, 0); ctx.lineTo(rx * 2, 0);
      setStroke(4, '#1b1b1b'); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  function drawBrows() {
    if (state.current === 'sleep') return;
    ctx.save();
    ctx.strokeStyle = '#222'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    const angry = state.face.lidAngle;
    const lp = warped(-38, -68);
    const rp = warped(18, -70);
    ctx.beginPath();
    ctx.moveTo(lp[0] - 18, lp[1] + angry * 0.12);
    ctx.quadraticCurveTo(lp[0] - 2, lp[1] - 8, lp[0] + 22, lp[1] + angry * 0.28);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(rp[0] - 18, rp[1] + angry * 0.32);
    ctx.quadraticCurveTo(rp[0] + 2, rp[1] - 8, rp[0] + 23, rp[1] + angry * 0.10);
    ctx.stroke();
    ctx.restore();
  }

  function drawEyes() {
    if (state.target.eyeMode === 'sleep') {
      ctx.save();
      setStroke(4, '#222');
      const a = warped(-22, -28), b = warped(24, -28);
      ctx.beginPath(); ctx.moveTo(a[0]-15,a[1]); ctx.quadraticCurveTo(a[0],a[1]+8,a[0]+17,a[1]); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(b[0]-15,b[1]); ctx.quadraticCurveTo(b[0],b[1]+8,b[0]+17,b[1]); ctx.stroke();
      ctx.font = 'bold 20px Arial, sans-serif'; ctx.fillStyle = '#222';
      ctx.fillText('z', 48, -92); ctx.fillText('z', 65, -112); ctx.fillText('z', 82, -136);
      ctx.restore();
      return;
    }

    if (state.target.eyeMode === 'stalks') {
      // Reference-video style confused pose: eyes pop upward on loose wire stalks.
      ctx.save();
      setStroke(5, '#3f3f3f');
      const p1 = warped(-15, -38), p2 = warped(13, -38);
      ctx.beginPath(); ctx.moveTo(p1[0], p1[1]); ctx.quadraticCurveTo(p1[0]-14, p1[1]-38, p1[0]-38, p1[1]-64); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(p2[0], p2[1]); ctx.quadraticCurveTo(p2[0]+8, p2[1]-42, p2[0]+32, p2[1]-66); ctx.stroke();
      ctx.restore();
      drawEye(-55, -106, 17, 20, 2, 5, false, -16);
      drawEye(52, -106, 18, 21, -3, 5, true, 15);
      return;
    }

    drawEye(-28, -35, 23, 29, 4, 5, false, -7);
    drawEye(25, -39, 22, 27, -3, 5, true, -4);
  }

  function drawMouth() {
    const m = state.face.mouth;
    const jitter = state.current === 'scream' ? Math.sin(state.time * 60) * 2.5 : 0;
    ctx.save();
    const p = warped(2 + jitter, 33 - jitter * 0.25);
    ctx.translate(p[0], p[1]);
    ctx.rotate((m.tilt || 0) * Math.PI / 180);
    ctx.strokeStyle = '#111'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';

    if (m.type === 'line') {
      ctx.beginPath();
      ctx.moveTo(-m.w / 2, 0);
      ctx.quadraticCurveTo(0, m.cp, m.w / 2, 0);
      ctx.stroke();
      if (m.cp > 5) {
        ctx.beginPath(); ctx.moveTo(-m.w/2 - 5, -4); ctx.quadraticCurveTo(-m.w/2 - 2, 0, -m.w/2 - 4, 7); ctx.stroke();
      }
    } else if (m.type === 'round') {
      ctx.beginPath();
      ctx.ellipse(0, 0, m.w / 2, m.h / 2, 0, 0, TAU);
      ctx.fillStyle = '#281013'; ctx.fill(); ctx.stroke();
    } else if (m.type === 'f') {
      ctx.beginPath();
      ctx.moveTo(-m.w/2, -3);
      ctx.bezierCurveTo(-8, -10, 8, -10, m.w/2, -2);
      ctx.bezierCurveTo(12, 6, -10, 8, -m.w/2, -3);
      ctx.fillStyle = '#fff'; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-m.w/2+5, 3); ctx.lineTo(m.w/2-5, 3); ctx.stroke();
    } else if (m.type === 's') {
      ctx.beginPath();
      ctx.moveTo(-m.w/2, -2);
      for (let i = 0; i <= 5; i++) {
        const x = -m.w/2 + i * (m.w/5);
        const y = (i % 2 ? 7 : -3);
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    } else {
      // open / teeth / scream
      ctx.beginPath();
      ctx.moveTo(-m.w / 2, 0);
      ctx.bezierCurveTo(-m.w * 0.42, m.h * 0.78, m.w * 0.42, m.h * 0.78, m.w / 2, 0);
      ctx.bezierCurveTo(m.w * 0.32, -m.h * 0.45, -m.w * 0.32, -m.h * 0.45, -m.w / 2, 0);
      ctx.closePath();
      ctx.fillStyle = m.type === 'scream' ? '#6c2020' : '#3a1717';
      ctx.fill(); ctx.stroke();
      if (m.teeth) {
        ctx.save();
        ctx.clip();
        ctx.fillStyle = '#fff';
        const topY = m.type === 'scream' ? -7 : -5;
        for (let tx = -m.w/2 + 9; tx < m.w/2 - 4; tx += 15) {
          ctx.beginPath();
          ctx.moveTo(tx, topY); ctx.lineTo(tx + 8, topY); ctx.lineTo(tx + 4, topY + 13); ctx.closePath();
          ctx.fill();
        }
        const bottom = m.h * 0.45;
        for (let tx = -m.w/2 + 12; tx < m.w/2 - 5; tx += 18) {
          ctx.beginPath();
          ctx.moveTo(tx, bottom); ctx.lineTo(tx + 9, bottom); ctx.lineTo(tx + 4, bottom - 13); ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }
    }
    ctx.restore();
  }

  function drawNormalCharacter() {
    ctx.save();
    const shake = state.current === 'scream' ? Math.sin(state.time * 80) * 2 : 0;
    ctx.translate(state.x + shake, state.y + state.body.lift + 20);
    ctx.rotate(state.body.tilt * Math.PI / 180);
    ctx.scale(state.body.squash * 2.05, state.body.stretch * 2.05);

    if (state.armsAlpha > 0.02) {
      ctx.save();
      ctx.globalAlpha = state.armsAlpha;
      drawArm(-48, 34, state.leftArm, 72, 'dot');
      drawArm(53, 36, state.rightArm, 72, state.current === 'notepad' ? 'point' : 'dot');
      ctx.restore();
    }

    drawWire();
    drawBrows();
    drawEyes();
    drawMouth();

    if (state.props.magnifier > 0.02) drawMagnifier(state.props.magnifier);
    if (state.props.notepad > 0.02) drawNotepad(state.props.notepad);
    if (state.props.book > 0.02) drawBook(state.props.book);
    if (state.props.santa > 0.02) drawSantaHat(state.props.santa);

    ctx.restore();
  }

  function drawMagnifier(p) {
    const s = easeOut(clamp(p, 0, 1));
    ctx.save();
    const anchor = warped(58, -48);
    ctx.translate(anchor[0] + (1 - s) * 80, anchor[1] + (1 - s) * 30);
    ctx.scale(s, s);
    ctx.rotate(-0.15 + Math.sin(state.time * 5) * 0.03);
    ctx.beginPath();
    ctx.arc(0, 0, 47, 0, TAU);
    ctx.fillStyle = 'rgba(180, 235, 226, 0.45)'; ctx.fill();
    ctx.strokeStyle = '#333'; ctx.lineWidth = 8; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(34, 34); ctx.lineTo(72, 78);
    ctx.strokeStyle = '#c9834d'; ctx.lineWidth = 14; ctx.stroke();
    ctx.strokeStyle = '#333'; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-22, -12); ctx.quadraticCurveTo(4, -25, 30, -12);
    setStroke(3, 'rgba(255,255,255,0.8)'); ctx.stroke();
    ctx.restore();
  }

  function drawNotepad(p) {
    const s = easeOut(clamp(p, 0, 1));
    ctx.save();
    const x = lerp(150, 78, s), y = lerp(120, 30, s);
    ctx.translate(x, y);
    ctx.rotate(-12 * Math.PI / 180);
    ctx.scale(s, s);
    ctx.fillStyle = '#fff8d8'; ctx.strokeStyle = '#222'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(0, 0, 70, 88, 6); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#222'; ctx.lineWidth = 3;
    for (let rx = 10; rx <= 62; rx += 10) {
      ctx.beginPath(); ctx.arc(rx, 0, 4, Math.PI, 0); ctx.stroke();
    }
    ctx.fillStyle = '#111'; ctx.font = '900 32px Arial, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('NO.', 35, 55);
    ctx.font = 'bold 8px Arial, sans-serif'; ctx.fillText('FORM 404', 35, 75);
    ctx.restore();
  }

  function drawBook(p) {
    const s = easeOut(clamp(p, 0, 1));
    ctx.save();
    const x = lerp(168, 72, s), y = lerp(128, -10, s);
    ctx.translate(x, y);
    ctx.rotate(11 * Math.PI / 180);
    ctx.scale(s, s);

    ctx.fillStyle = '#e7e5df';
    ctx.strokeStyle = '#272727';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(0, 0, 92, 118, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#cfcac2';
    ctx.beginPath();
    ctx.roundRect(10, 10, 72, 74, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#222';
    ctx.font = 'bold 12px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ROI', 46, 105);
    ctx.strokeStyle = '#2f7f50';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(20, 66);
    ctx.lineTo(36, 50);
    ctx.lineTo(48, 60);
    ctx.lineTo(72, 32);
    ctx.stroke();
    ctx.restore();
  }

  function drawSantaHat(p) {
    const s = clamp(p, 0, 1);
    ctx.save();
    ctx.globalAlpha = s;
    const pos = warped(6, -112);
    ctx.translate(pos[0], pos[1]);
    ctx.rotate((15 + Math.sin(state.time * 7) * 3) * Math.PI / 180);
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#222'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(-35, 3, 70, 17, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#d5262d';
    ctx.beginPath();
    ctx.moveTo(-28, 5); ctx.bezierCurveTo(-5, -58, 20, -47, 32, 7); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(18, -48, 10, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  function drawChartScene() {
    const p = easeOut(state.props.chart);
    ctx.save();
    ctx.translate(CX - 275, CY - 180 + (1 - p) * 60);
    ctx.globalAlpha = p;

    ctx.fillStyle = '#fbfbf7'; ctx.strokeStyle = '#5fb35c'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.roundRect(0, 0, 550, 360, 7); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#d7d7d7'; ctx.lineWidth = 1;
    for (let y = 55; y < 315; y += 38) { ctx.beginPath(); ctx.moveTo(60, y); ctx.lineTo(515, y); ctx.stroke(); }
    for (let x = 105; x < 510; x += 62) { ctx.beginPath(); ctx.moveTo(x, 42); ctx.lineTo(x, 320); ctx.stroke(); }

    ctx.fillStyle = '#777'; ctx.font = '16px Arial, sans-serif';
    for (let i = 0; i <= 8; i++) ctx.fillText(String(90 - i * 10), 24, 54 + i * 32);
    ['Q3','Q4','Q1','Q2','Q3','Q4','Q1','Q2','Q3','Q4'].forEach((q,i)=>ctx.fillText(q, 72 + i*45, 342));

    // The video gag: Glooby becomes the productivity curve itself.
    function drawGraphWire(width, color) {
      ctx.beginPath();
      ctx.moveTo(70, 120);
      ctx.bezierCurveTo(135, 105, 145, 285, 245, 260);
      ctx.bezierCurveTo(305, 250, 302, 68, 475, 70);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = width; ctx.strokeStyle = color; ctx.stroke();
    }
    drawGraphWire(18, '#3e3e3e');
    drawGraphWire(10, '#eeeeee');
    drawGraphWire(3, '#4b4b4b');

    // Eyes at the bottom of the slump.
    function graphEye(x, y, dx) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(dx * 0.02);
      ctx.beginPath(); ctx.ellipse(0, 0, 22, 24, 0, 0, TAU); ctx.fillStyle = '#fbfbfb'; ctx.fill(); ctx.strokeStyle = '#222'; ctx.lineWidth = 3; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(dx, 8, 6, 8, 0, 0, TAU); ctx.fillStyle = '#222'; ctx.fill();
      ctx.restore();
    }
    graphEye(208 + Math.sin(state.time*5)*2, 258, 4);
    graphEye(258 + Math.cos(state.time*4)*2, 258, -3);

    // Detached angry mouth riding the right side, as in the reference.
    ctx.save();
    ctx.translate(400, 160 + Math.sin(state.time * 4) * 6);
    ctx.rotate(-0.1);
    ctx.beginPath();
    ctx.moveTo(-38, 0); ctx.bezierCurveTo(-25, 38, 25, 38, 38, 0); ctx.bezierCurveTo(22, -20, -22, -20, -38, 0);
    ctx.closePath(); ctx.fillStyle = '#401818'; ctx.fill(); ctx.strokeStyle = '#222'; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = '#fff';
    for (let tx=-24; tx<=20; tx+=16) { ctx.beginPath(); ctx.moveTo(tx,-3); ctx.lineTo(tx+10,-3); ctx.lineTo(tx+5,12); ctx.closePath(); ctx.fill(); }
    ctx.restore();

    ctx.fillStyle = '#222';
    ctx.font = 'bold 15px Arial, sans-serif';
    ctx.fillText('GLOOBY AI ANALYTICS', 14, 28);
    ctx.restore();
  }

  function drawSleepScene() {
    const p = easeOut(state.props.sleep);
    ctx.save();
    ctx.translate(CX - 205, CY + 15);
    ctx.globalAlpha = p;
    function wire(width, color) {
      ctx.beginPath();
      ctx.moveTo(0, 36); ctx.bezierCurveTo(70, -80, 155, 60, 220, -5); ctx.bezierCurveTo(260, -44, 320, -30, 395, 14);
      ctx.lineWidth = width; ctx.strokeStyle = color; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
    }
    wire(18, '#3e3e3e'); wire(10, '#eeeeee'); wire(3, '#4b4b4b');
    ctx.strokeStyle = '#222'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(160, 12); ctx.quadraticCurveTo(178, 25, 196, 12); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(220, 8); ctx.quadraticCurveTo(238, 21, 256, 8); ctx.stroke();
    ctx.fillStyle = '#222'; ctx.font = 'bold 28px Arial, sans-serif';
    ctx.fillText('z', 270, -42); ctx.fillText('z', 300, -70); ctx.fillText('z', 333, -104);
    ctx.restore();
  }

  function drawStarScene() {
    const p = easeOut(state.props.star);
    ctx.save();
    ctx.translate(CX, CY - 15 + Math.sin(state.time * 11) * 4);
    ctx.scale(p * (1 + Math.sin(state.time * 7) * 0.025), p);
    ctx.rotate(Math.sin(state.time * 2) * 0.05);
    ctx.fillStyle = '#fbf09d'; ctx.strokeStyle = '#333'; ctx.lineWidth = 4;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 78 : 150;
      const a = -Math.PI / 2 + i * Math.PI / 5;
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();

    ctx.strokeStyle = '#e35c5c'; ctx.lineWidth = 5;
    for (let i=0;i<10;i++) {
      const a = i * TAU/10;
      ctx.beginPath(); ctx.moveTo(Math.cos(a)*180, Math.sin(a)*180); ctx.lineTo(Math.cos(a)*220, Math.sin(a)*220); ctx.stroke();
    }
    drawStarFace();
    ctx.restore();
  }

  function drawStarFace() {
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#222'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(-40, -24, 22, 30, -0.3, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(40, -24, 22, 30, 0.3, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#222';
    ctx.beginPath(); ctx.ellipse(-32, -16, 6, 9, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(32, -16, 6, 9, 0, 0, TAU); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-38, 35); ctx.bezierCurveTo(-22, 84, 24, 84, 42, 35); ctx.bezierCurveTo(22, 48, -20, 48, -38, 35);
    ctx.closePath(); ctx.fillStyle = '#7b2222'; ctx.fill(); ctx.strokeStyle = '#222'; ctx.stroke();
  }

  function drawNameplate() {
    const H = canvas.height;
    ctx.save();
    ctx.translate(20, H - 45);
    ctx.fillStyle = 'rgba(110, 100, 130, 0.40)';
    ctx.beginPath(); ctx.roundRect(0, 0, 245, 28, 5); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 12px Arial, sans-serif';
    ctx.fillText('Glooby AI Assistant', 13, 19);
    ctx.restore();
  }

  function draw() {
    background();
    if (state.props.chart > 0.05) drawChartScene();
    else if (state.props.sleep > 0.05) drawSleepScene();
    else if (state.props.star > 0.05) drawStarScene();
    else drawNormalCharacter();
    drawNameplate();
  }

  let lastTimestamp = null;
  function frame(ts) {
    if (lastTimestamp == null) lastTimestamp = ts;
    const dt = Math.min((ts - lastTimestamp) / 1000, 0.05);
    lastTimestamp = ts;
    update(dt);
    draw();
    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);

  window.gloobySetAnimation = function (trigger) {
    setState(trigger);
    if (trigger === 'talking') state.face.autoTalk = true;
  };

  window.gloobySetMouthShape = function (shapeName) {
    if (!MOUTH_SHAPES[shapeName]) return;
    state.face.talkingMouthKey = shapeName;
    state.face.targetMouthKey = shapeName;
    state.face.autoTalk = false;
    if (state.current !== 'talking') setState('talking');
    state.face.targetMouthKey = shapeName;
  };

  window.gloobyGetAvailableMouthShapes = function () {
    return Object.keys(MOUTH_SHAPES);
  };

  window.gloobyGetAvailableAnimations = function () {
    return Object.keys(POSES).concat('excited');
  };
})();
