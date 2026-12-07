// 代替原作的 createChat().transport({ delayMs: 20 }) + useChat：按时间表一帧帧推进本地 state
import { useCallback, useEffect, useRef, useState } from "react"

export type Frame<T> = { data: T; text: string; wait: number }

/** 一段助手回复的时间表。初始停在最后一帧（和原作一样先显示完整记录），replay() 从头放 */
export function usePlayback<T>(frames: Frame<T>[]) {
  const [index, setIndex] = useState(frames.length - 1)
  const [busy, setBusy] = useState(false)
  const [run, setRun] = useState(0)
  const timers = useRef<number[]>([])

  const clear = () => {
    timers.current.forEach(window.clearTimeout)
    timers.current = []
  }
  useEffect(() => clear, [])

  const replay = useCallback(() => {
    clear()
    setRun((r) => r + 1)
    setIndex(-1)
    setBusy(true)
    let at = 300 // submitted：只显示用户消息，助手还没回
    frames.forEach((frame, i) => {
      timers.current.push(window.setTimeout(() => setIndex(i), at))
      at += frame.wait
    })
    timers.current.push(window.setTimeout(() => setBusy(false), at))
  }, [frames])

  return { frame: index >= 0 ? frames[index] : undefined, busy, run, replay }
}

/** 把一段文字按词切成流式帧 */
export function streamText<T>(data: T, text: string): Frame<T>[] {
  const words = text.split(" ")
  return words.map((_, i) => ({ data, text: words.slice(0, i + 1).join(" "), wait: 20 }))
}
