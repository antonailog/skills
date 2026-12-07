// 利用 Web Audio MediaStreamAudioDestinationNode 合成拟真语音频谱流，驱动真实 AnalyserNode
export interface SimulatedVoiceHandle {
  stream: MediaStream;
  dispose: () => void;
}

export function createSimulatedVoiceStream(): SimulatedVoiceHandle {
  const AudioContextCtor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext })
      .webkitAudioContext;
  const ctx = new AudioContextCtor();
  if (ctx.state === "suspended") {
    void ctx.resume().catch(() => {});
  }

  const dest = ctx.createMediaStreamDestination();
  const master = ctx.createGain();
  master.gain.value = 0.28;
  master.connect(dest);

  // 窄带滤波器塑造山峰状频谱，配合动态音节起伏产生明显高低错落的波形
  const bufferSize = ctx.sampleRate * 2;
  const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = noiseBuffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }

  const noise = ctx.createBufferSource();
  noise.buffer = noiseBuffer;
  noise.loop = true;

  const bandpass = ctx.createBiquadFilter();
  bandpass.type = "bandpass";
  bandpass.frequency.value = 2600;
  bandpass.Q.value = 3.2;

  const noiseGain = ctx.createGain();
  noiseGain.gain.value = 0.42;

  noise.connect(bandpass);
  bandpass.connect(noiseGain);
  noiseGain.connect(master);

  const osc1 = ctx.createOscillator();
  osc1.type = "triangle";
  osc1.frequency.value = 1800;
  const osc1Gain = ctx.createGain();
  osc1Gain.gain.value = 0.24;
  osc1.connect(osc1Gain);
  osc1Gain.connect(master);

  const osc2 = ctx.createOscillator();
  osc2.type = "sine";
  osc2.frequency.value = 3600;
  const osc2Gain = ctx.createGain();
  osc2Gain.gain.value = 0.16;
  osc2.connect(osc2Gain);
  osc2Gain.connect(master);

  noise.start();
  osc1.start();
  osc2.start();

  // 模拟人声说话的音节强弱变化与短停顿
  let phase = 0;
  const timer = window.setInterval(() => {
    phase += 0.34;
    const now = ctx.currentTime;
    const raw =
      0.42 +
      0.38 * Math.sin(phase * 1.8) +
      0.26 * Math.sin(phase * 3.3 + 0.7) * Math.cos(phase * 0.9);
    const pauseGate = Math.sin(phase * 0.55) > -0.35 ? 1 : 0.12;
    const level = Math.max(0.04, Math.min(0.85, raw * pauseGate));

    master.gain.setTargetAtTime(level * 0.46, now, 0.025);
    bandpass.frequency.setTargetAtTime(
      1700 + (Math.sin(phase * 1.4) * 0.5 + 0.5) * 3400,
      now,
      0.04,
    );
    osc1.frequency.setTargetAtTime(
      1350 + (Math.sin(phase * 2.2) * 0.5 + 0.5) * 1900,
      now,
      0.04,
    );
    osc2.frequency.setTargetAtTime(
      2700 + (Math.cos(phase * 1.7) * 0.5 + 0.5) * 2800,
      now,
      0.04,
    );
  }, 55);

  return {
    stream: dest.stream,
    dispose: () => {
      window.clearInterval(timer);
      try {
        noise.stop();
        osc1.stop();
        osc2.stop();
      } catch {
        // already stopped
      }
      dest.stream.getTracks().forEach((t) => t.stop());
      if (ctx.state !== "closed") {
        void ctx.close().catch(() => {});
      }
    },
  };
}
