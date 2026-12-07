// 离线合成 PCM WAV，驱动真实 <audio> 播放、寻道与时长读取
export function createSynthWavUrl(
  durationSec: number,
  baseFreq = 261.63,
  chordRatios: readonly number[] = [1, 1.25, 1.5, 2],
): string {
  const sampleRate = 16000;
  const numSamples = Math.floor(sampleRate * durationSec);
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
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, "data");
  view.setUint32(40, numSamples * 2, true);

  let offset = 44;
  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    const fadeIn = Math.min(1, t / 0.12);
    const fadeOut = Math.min(1, (durationSec - t) / 0.2);
    const env = fadeIn * fadeOut * (0.6 + 0.4 * Math.sin(2 * Math.PI * 0.65 * t));

    let sample = 0;
    for (let c = 0; c < chordRatios.length; c++) {
      sample += Math.sin(2 * Math.PI * baseFreq * chordRatios[c] * t) / (c + 1.5);
    }

    const v = Math.max(-1, Math.min(1, sample * 0.24 * env));
    view.setInt16(offset, Math.round(v * 32767), true);
    offset += 2;
  }

  return URL.createObjectURL(new Blob([buffer], { type: "audio/wav" }));
}
