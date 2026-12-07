// 轻量 Web Audio 合成：擦拭玻璃的柔和气流摩擦声（Waft）与按压哈气声（Sigh）
// 仅在用户主动指针交互后按需初始化，不自动播放，无外部音频文件依赖。

export class FoggyAudioEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private waftGain: GainNode | null = null;
  private waftFilter: BiquadFilterNode | null = null;
  private waftSource: AudioBufferSourceNode | null = null;
  private active = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      try {
        this.ctx = new AudioCtx();
      } catch {
        return null;
      }
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    if (!this.noiseBuffer && this.ctx) {
      const length = this.ctx.sampleRate * 2;
      const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      // 柔和粉噪近似（低频更温润，贴近手指擦雾玻璃的沙沙感）
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99765 * b0 + white * 0.099046;
        b1 = 0.963 * b1 + white * 0.2965164;
        b2 = 0.57 * b2 + white * 1.0526913;
        data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.06;
      }
      this.noiseBuffer = buffer;
    }
    return this.ctx;
  }

  private ensureWaftChain(ctx: AudioContext): void {
    if (this.waftSource || !this.noiseBuffer) return;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 1100;
    filter.Q.value = 1.4;

    const gain = ctx.createGain();
    gain.gain.value = 0;

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start();

    this.waftSource = src;
    this.waftFilter = filter;
    this.waftGain = gain;
    this.active = true;
  }

  /** 根据擦拭速度与音量调制轻微的擦玻璃声 */
  public updateWipe(speedPxPerSec: number, volume01: number): void {
    if (volume01 <= 0.005) {
      this.silenceWipe();
      return;
    }
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.ensureWaftChain(ctx);
    if (!this.waftGain || !this.waftFilter) return;

    const normSpeed = Math.min(1, speedPxPerSec / 900);
    const targetGain = normSpeed * 0.09 * volume01;
    const targetFreq = 750 + normSpeed * 1400;
    const now = ctx.currentTime;
    this.waftGain.gain.setTargetAtTime(targetGain, now, 0.045);
    this.waftFilter.frequency.setTargetAtTime(targetFreq, now, 0.06);
  }

  public silenceWipe(): void {
    if (!this.ctx || !this.waftGain || !this.active) return;
    this.waftGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.06);
  }

  /** 按压哈气时的柔和气声（Sigh） */
  public playSigh(volume01: number): void {
    if (volume01 <= 0.005) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(620, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(340, ctx.currentTime + 0.55);
    filter.Q.value = 0.9;

    const gain = ctx.createGain();
    const peak = 0.14 * volume01;
    const now = ctx.currentTime;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.12);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
    src.stop(now + 0.7);
  }

  public dispose(): void {
    try {
      this.waftSource?.stop();
      this.waftSource?.disconnect();
      this.waftFilter?.disconnect();
      this.waftGain?.disconnect();
      if (this.ctx && this.ctx.state !== "closed") {
        this.ctx.close().catch(() => {});
      }
    } catch {
      // ignore cleanup errors
    }
    this.waftSource = null;
    this.waftFilter = null;
    this.waftGain = null;
    this.ctx = null;
    this.noiseBuffer = null;
    this.active = false;
  }
}
