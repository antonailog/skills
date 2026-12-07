// 离线 PCM WAV 合成工具：无需外网音频链接即可驱动真实 <audio> 播放、寻道、倍速与静音
export interface SynthTrackSpec {
  id: string;
  title: string;
  artist: string;
  durationSec: number;
  baseFreq: number;
  chordRatios: number[];
  pulseHz: number;
}

export function createSynthWavUrl(spec: SynthTrackSpec): string {
  const sampleRate = 16000;
  const numSamples = Math.floor(sampleRate * spec.durationSec);
  const buffer = new ArrayBuffer(44 + numSamples * 2);
  const view = new DataView(buffer);

  const writeStr = (offset: number, s: string) => {
    for (let i = 0; i < s.length; i++) {
      view.setUint8(offset + i, s.charCodeAt(i));
    }
  };

  writeStr(0, "RIFF");
  view.setUint32(4, 36 + numSamples * 2, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, 1, true); // mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, "data");
  view.setUint32(40, numSamples * 2, true);

  let offset = 44;
  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    const fadeIn = Math.min(1, t / 0.15);
    const fadeOut = Math.min(1, (spec.durationSec - t) / 0.25);
    const env =
      fadeIn *
      fadeOut *
      (0.55 + 0.45 * Math.sin(2 * Math.PI * spec.pulseHz * t));

    let sample = 0;
    for (let c = 0; c < spec.chordRatios.length; c++) {
      const freq = spec.baseFreq * spec.chordRatios[c];
      const weight = 1 / (c + 1.4);
      sample += Math.sin(2 * Math.PI * freq * t) * weight;
    }

    const normalized = Math.max(-1, Math.min(1, sample * 0.22 * env));
    view.setInt16(offset, Math.round(normalized * 32767), true);
    offset += 2;
  }

  const blob = new Blob([buffer], { type: "audio/wav" });
  return URL.createObjectURL(blob);
}
