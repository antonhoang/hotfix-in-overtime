// Hotfix in Overtime: tone and crowd audio.
window.HotfixAudio = (() => {
  let ac = null, isEnabled = () => true;
  const audio = () => { try { if (!ac) { const AudioContextConstructor = window.AudioContext || window["webkitAudioContext"]; if (!AudioContextConstructor) return; ac = new AudioContextConstructor(); } if (ac.state === "suspended") ac.resume(); } catch (e) {} };
  function tone(f, d, type = "triangle", vol = .09, delay = 0) {
    if (!ac || !isEnabled()) return;
    try {
      const o = ac.createOscillator(), g = ac.createGain(), t0 = ac.currentTime + delay;
      o.type = type; o.frequency.value = f; g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(.0001, t0 + d);
      o.connect(g); g.connect(ac.destination); o.start(t0); o.stop(t0 + d);
    } catch (e) {}
  }
  function cheer(size = 1) { // filtered noise burst, like a crowd roar
    if (!ac || !isEnabled()) return;
    try {
      const len = 1.4 * size, buf = ac.createBuffer(1, Math.floor(ac.sampleRate * len), ac.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) { const x = i / d.length; d[i] = (Math.random() * 2 - 1) * Math.min(1, x * 8) * (1 - x) ** 2; }
      const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
      src.buffer = buf; f.type = "bandpass"; f.frequency.value = 900; f.Q.value = .6; g.gain.value = .22 * size;
      src.connect(f); f.connect(g); g.connect(ac.destination); src.start();
    } catch (e) {}
  }
  return { audio, tone, cheer, configure: isEnabledFn => { isEnabled = isEnabledFn; } };
})();