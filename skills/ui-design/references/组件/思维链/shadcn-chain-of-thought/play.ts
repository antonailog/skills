// 代替原作 createChat().transport() + useChat 的本地时间表：挂载时按顺序排好 setTimeout，卸载时全部清掉
import { useEffect } from "react"

export type Schedule = (wait: number, fn: () => void) => void

export function usePlay(script: (at: Schedule) => void) {
  useEffect(() => {
    const ids: number[] = []
    let t = 0
    script((wait, fn) => {
      t += wait
      ids.push(window.setTimeout(fn, t))
    })
    return () => ids.forEach(window.clearTimeout)
    // 只在挂载时排一次；重放靠外层换 key 重新挂载
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
}

/** 按词切开，逐词累加，模拟流式出字 */
export function words(text: string) {
  return text.match(/\S+\s*/g) ?? []
}
