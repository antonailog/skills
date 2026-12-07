"use client"

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type RefObject,
} from "react"

export interface CharacterAlignmentResponseModel {
  characters: string[]
  characterStartTimesSeconds: number[]
  characterEndTimesSeconds: number[]
}

type ComposeSegmentsOptions = {
  hideAudioTags?: boolean
}

type BaseSegment = {
  segmentIndex: number
  text: string
}

type TranscriptWord = BaseSegment & {
  kind: "word"
  wordIndex: number
  startTime: number
  endTime: number
}

type GapSegment = BaseSegment & {
  kind: "gap"
}

type TranscriptSegment = TranscriptWord | GapSegment

type ComposeSegmentsResult = {
  segments: TranscriptSegment[]
  words: TranscriptWord[]
}

type SegmentComposer = (
  alignment: CharacterAlignmentResponseModel
) => ComposeSegmentsResult

function composeSegments(
  alignment: CharacterAlignmentResponseModel,
  options: ComposeSegmentsOptions = {}
): ComposeSegmentsResult {
  const {
    characters,
    characterStartTimesSeconds: starts,
    characterEndTimesSeconds: ends,
  } = alignment

  const segments: TranscriptSegment[] = []
  const words: TranscriptWord[] = []

  let wordBuffer = ""
  let whitespaceBuffer = ""
  let wordStart = 0
  let wordEnd = 0
  let segmentIndex = 0
  let wordIndex = 0
  let insideAudioTag = false

  const hideAudioTags = options.hideAudioTags ?? false

  const flushWhitespace = () => {
    if (!whitespaceBuffer) return
    segments.push({
      kind: "gap",
      segmentIndex: segmentIndex++,
      text: whitespaceBuffer,
    })
    whitespaceBuffer = ""
  }

  const flushWord = () => {
    if (!wordBuffer) return
    const word: TranscriptWord = {
      kind: "word",
      segmentIndex: segmentIndex++,
      wordIndex: wordIndex++,
      text: wordBuffer,
      startTime: wordStart,
      endTime: wordEnd,
    }
    segments.push(word)
    words.push(word)
    wordBuffer = ""
  }

  for (let i = 0; i < characters.length; i++) {
    const char = characters[i]
    const start = starts[i] ?? 0
    const end = ends[i] ?? start

    if (hideAudioTags) {
      if (char === "[") {
        flushWord()
        whitespaceBuffer = ""
        insideAudioTag = true
        continue
      }

      if (insideAudioTag) {
        if (char === "]") insideAudioTag = false
        continue
      }
    }

    if (/\s/.test(char)) {
      flushWord()
      whitespaceBuffer += char
      continue
    }

    if (whitespaceBuffer) {
      flushWhitespace()
    }

    if (!wordBuffer) {
      wordBuffer = char
      wordStart = start
      wordEnd = end
    } else {
      wordBuffer += char
      wordEnd = end
    }
  }

  flushWord()
  flushWhitespace()

  return { segments, words }
}

type UseTranscriptViewerProps = {
  alignment: CharacterAlignmentResponseModel
  segmentComposer?: SegmentComposer
  hideAudioTags?: boolean
  simulated?: boolean
  onPlay?: () => void
  onPause?: () => void
  onTimeUpdate?: (time: number) => void
  onEnded?: () => void
  onDurationChange?: (duration: number) => void
}

type UseTranscriptViewerResult = {
  segments: TranscriptSegment[]
  words: TranscriptWord[]
  spokenSegments: TranscriptSegment[]
  unspokenSegments: TranscriptSegment[]
  currentWord: TranscriptWord | null
  currentSegmentIndex: number
  currentWordIndex: number
  seekToTime: (time: number) => void
  seekToWord: (word: number | TranscriptWord) => void
  audioRef: RefObject<HTMLAudioElement | null>
  isPlaying: boolean
  isScrubbing: boolean
  duration: number
  currentTime: number
  play: () => void
  pause: () => void
  startScrubbing: () => void
  endScrubbing: () => void
}

function useTranscriptViewer({
  alignment,
  hideAudioTags = true,
  segmentComposer,
  simulated = false,
  onPlay,
  onPause,
  onTimeUpdate,
  onEnded,
  onDurationChange,
}: UseTranscriptViewerProps): UseTranscriptViewerResult {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const rafRef = useRef<number | null>(null)
  const handleTimeUpdateRef = useRef<(time: number) => void>(() => {})
  const onDurationChangeRef = useRef<(duration: number) => void>(() => {})
  const simTimeRef = useRef(0)
  const simLastTickRef = useRef<number | null>(null)
  const simPlayingRef = useRef(false)
  const simScrubbingRef = useRef(false)

  const [isPlaying, setIsPlaying] = useState(false)
  const [isScrubbing, setIsScrubbing] = useState(false)
  const [duration, setDuration] = useState(0)
  const [currentTime, setCurrentTime] = useState(0)

  const { segments, words } = useMemo(() => {
    if (segmentComposer) {
      return segmentComposer(alignment)
    }
    return composeSegments(alignment, { hideAudioTags })
  }, [segmentComposer, alignment, hideAudioTags])

  const guessedDuration = useMemo(() => {
    const ends = alignment?.characterEndTimesSeconds
    if (Array.isArray(ends) && ends.length) {
      const last = ends[ends.length - 1]
      return Number.isFinite(last) ? last : 0
    }
    if (words.length) {
      const lastWord = words[words.length - 1]
      return Number.isFinite(lastWord.endTime) ? lastWord.endTime : 0
    }
    return 0
  }, [alignment, words])

  const [currentWordIndex, setCurrentWordIndex] = useState<number>(() =>
    words.length ? 0 : -1
  )

  const stopRaf = useCallback(() => {
    if (rafRef.current != null) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
    simLastTickRef.current = null
  }, [])

  useEffect(() => {
    stopRaf()
    simTimeRef.current = 0
    simPlayingRef.current = false
    setCurrentTime(0)
    setDuration(guessedDuration)
    setIsPlaying(false)
    setCurrentWordIndex(words.length ? 0 : -1)
  }, [words.length, alignment, guessedDuration, stopRaf])

  const findWordIndex = useCallback(
    (time: number) => {
      if (!words.length) return -1
      let lo = 0
      let hi = words.length - 1
      let answer = -1
      while (lo <= hi) {
        const mid = Math.floor((lo + hi) / 2)
        const word = words[mid]
        if (time >= word.startTime && time < word.endTime) {
          answer = mid
          break
        }
        if (time < word.startTime) {
          hi = mid - 1
        } else {
          lo = mid + 1
        }
      }
      return answer
    },
    [words]
  )

  const handleTimeUpdate = useCallback(
    (time: number) => {
      if (!words.length) return

      const currentWord =
        currentWordIndex >= 0 && currentWordIndex < words.length
          ? words[currentWordIndex]
          : undefined

      if (!currentWord) {
        const found = findWordIndex(time)
        if (found !== -1) setCurrentWordIndex(found)
        return
      }

      let next = currentWordIndex
      if (
        time >= currentWord.endTime &&
        currentWordIndex + 1 < words.length
      ) {
        while (
          next + 1 < words.length &&
          time >= words[next + 1].startTime
        ) {
          next++
        }
        setCurrentWordIndex(next)
        return
      }

      if (time < currentWord.startTime) {
        const found = findWordIndex(time)
        if (found !== -1) setCurrentWordIndex(found)
        return
      }

      const found = findWordIndex(time)
      if (found !== -1 && found !== currentWordIndex) {
        setCurrentWordIndex(found)
      }
    },
    [findWordIndex, currentWordIndex, words]
  )

  useEffect(() => {
    handleTimeUpdateRef.current = handleTimeUpdate
  }, [handleTimeUpdate])

  useEffect(() => {
    onDurationChangeRef.current = onDurationChange ?? (() => {})
  }, [onDurationChange])

  const startSimulatedRaf = useCallback(() => {
    if (rafRef.current != null) return
    simLastTickRef.current = performance.now()
    const tick = (now: number) => {
      if (!simPlayingRef.current || simScrubbingRef.current) {
        rafRef.current = null
        return
      }
      const prev = simLastTickRef.current ?? now
      simLastTickRef.current = now
      const delta = Math.max(0, (now - prev) / 1000)
      const nextTime = Math.min(guessedDuration, simTimeRef.current + delta)
      simTimeRef.current = nextTime
      setCurrentTime(nextTime)
      handleTimeUpdateRef.current(nextTime)
      onTimeUpdate?.(nextTime)

      if (nextTime >= guessedDuration) {
        simPlayingRef.current = false
        setIsPlaying(false)
        rafRef.current = null
        onEnded?.()
        return
      }
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
  }, [guessedDuration, onEnded, onTimeUpdate])

  const startRaf = useCallback(() => {
    if (simulated) {
      startSimulatedRaf()
      return
    }
    if (rafRef.current != null) return
    const tick = () => {
      const node = audioRef.current
      if (!node) {
        rafRef.current = null
        return
      }
      const time = node.currentTime
      setCurrentTime(time)
      handleTimeUpdateRef.current(time)
      if (Number.isFinite(node.duration) && node.duration > 0) {
        setDuration((prev) => {
          if (!prev) {
            onDurationChangeRef.current(node.duration)
            return node.duration
          }
          return prev
        })
      }
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
  }, [audioRef, simulated, startSimulatedRaf])

  useEffect(() => {
    if (simulated) {
      return () => stopRaf()
    }
    const audio = audioRef.current
    if (!audio) return

    const syncPlayback = () => setIsPlaying(!audio.paused)
    const syncTime = () => setCurrentTime(audio.currentTime)
    const syncDuration = () =>
      setDuration(Number.isFinite(audio.duration) ? audio.duration : 0)

    const handlePlay = () => {
      syncPlayback()
      startRaf()
      onPlay?.()
    }
    const handlePause = () => {
      syncPlayback()
      syncTime()
      stopRaf()
      onPause?.()
    }
    const handleEnded = () => {
      syncPlayback()
      syncTime()
      stopRaf()
      onEnded?.()
    }
    const handleAudioTimeUpdate = () => {
      syncTime()
      onTimeUpdate?.(audio.currentTime)
    }
    const handleSeeked = () => {
      syncTime()
      handleTimeUpdateRef.current(audio.currentTime)
    }
    const handleDuration = () => {
      syncDuration()
      onDurationChange?.(audio.duration)
    }

    syncPlayback()
    syncTime()
    syncDuration()
    if (!audio.paused) {
      startRaf()
    } else {
      stopRaf()
    }

    audio.addEventListener("play", handlePlay)
    audio.addEventListener("pause", handlePause)
    audio.addEventListener("ended", handleEnded)
    audio.addEventListener("timeupdate", handleAudioTimeUpdate)
    audio.addEventListener("seeked", handleSeeked)
    audio.addEventListener("durationchange", handleDuration)
    audio.addEventListener("loadedmetadata", handleDuration)

    return () => {
      stopRaf()
      audio.removeEventListener("play", handlePlay)
      audio.removeEventListener("pause", handlePause)
      audio.removeEventListener("ended", handleEnded)
      audio.removeEventListener("timeupdate", handleAudioTimeUpdate)
      audio.removeEventListener("seeked", handleSeeked)
      audio.removeEventListener("durationchange", handleDuration)
      audio.removeEventListener("loadedmetadata", handleDuration)
    }
  }, [
    simulated,
    audioRef,
    startRaf,
    stopRaf,
    onPlay,
    onPause,
    onEnded,
    onTimeUpdate,
    onDurationChange,
  ])

  const seekToTime = useCallback(
    (time: number) => {
      const clamped = Math.max(0, Math.min(guessedDuration || duration, time))
      if (simulated) {
        simTimeRef.current = clamped
        setCurrentTime(clamped)
        handleTimeUpdateRef.current(clamped)
        return
      }
      const node = audioRef.current
      if (!node) return
      setCurrentTime(clamped)
      node.currentTime = clamped
      handleTimeUpdateRef.current(clamped)
    },
    [audioRef, simulated, guessedDuration, duration]
  )

  const seekToWord = useCallback(
    (word: number | TranscriptWord) => {
      const target = typeof word === "number" ? words[word] : word
      if (!target) return
      seekToTime(target.startTime)
    },
    [seekToTime, words]
  )

  const play = useCallback(() => {
    if (simulated) {
      if (simTimeRef.current >= guessedDuration - 0.02) {
        simTimeRef.current = 0
        setCurrentTime(0)
        setCurrentWordIndex(words.length ? 0 : -1)
      }
      simPlayingRef.current = true
      setIsPlaying(true)
      startSimulatedRaf()
      onPlay?.()
      return
    }
    const audio = audioRef.current
    if (!audio) return
    if (audio.paused) {
      void audio.play()
    }
  }, [audioRef, simulated, guessedDuration, words.length, startSimulatedRaf, onPlay])

  const pause = useCallback(() => {
    if (simulated) {
      simPlayingRef.current = false
      setIsPlaying(false)
      stopRaf()
      onPause?.()
      return
    }
    const audio = audioRef.current
    if (audio && !audio.paused) {
      audio.pause()
    }
  }, [audioRef, simulated, stopRaf, onPause])

  const startScrubbing = useCallback(() => {
    setIsScrubbing(true)
    simScrubbingRef.current = true
    stopRaf()
  }, [stopRaf])

  const endScrubbing = useCallback(() => {
    setIsScrubbing(false)
    simScrubbingRef.current = false
    if (simulated) {
      if (simPlayingRef.current) {
        startSimulatedRaf()
      }
      return
    }
    const node = audioRef.current
    if (node && !node.paused) {
      startRaf()
    }
  }, [audioRef, simulated, startRaf, startSimulatedRaf])

  const currentWord =
    currentWordIndex >= 0 && currentWordIndex < words.length
      ? words[currentWordIndex]
      : null
  const currentSegmentIndex = currentWord?.segmentIndex ?? -1

  const spokenSegments = useMemo(() => {
    if (!segments.length || currentSegmentIndex <= 0) return []
    return segments.slice(0, currentSegmentIndex)
  }, [segments, currentSegmentIndex])

  const unspokenSegments = useMemo(() => {
    if (!segments.length) return []
    if (currentSegmentIndex === -1) return segments
    if (currentSegmentIndex + 1 >= segments.length) return []
    return segments.slice(currentSegmentIndex + 1)
  }, [segments, currentSegmentIndex])

  return {
    segments,
    words,
    spokenSegments,
    unspokenSegments,
    currentWord,
    currentSegmentIndex,
    currentWordIndex,
    seekToTime,
    seekToWord,
    audioRef,
    isPlaying,
    isScrubbing,
    duration,
    currentTime,
    play,
    pause,
    startScrubbing,
    endScrubbing,
  }
}

export { useTranscriptViewer }
export type {
  UseTranscriptViewerProps,
  UseTranscriptViewerResult,
  ComposeSegmentsOptions,
  ComposeSegmentsResult,
  SegmentComposer,
  TranscriptSegment,
  TranscriptWord,
}
