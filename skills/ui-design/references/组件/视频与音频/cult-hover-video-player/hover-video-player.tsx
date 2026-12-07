"use client";

import React, {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Maximize, Minimize, Pause, Play, Volume2, VolumeX } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";
import { Button } from "@/ui/button";
import { Slider } from "./slider";

const hoverTransition = {
  duration: 0.18,
  ease: [0.2, 0, 0, 1],
} as const;

const hoverSpring = {
  type: "spring",
  duration: 0.3,
  bounce: 0,
} as const;

interface VideoPlayerState {
  isHovering: boolean;
  isPlaying: boolean;
  isLoading: boolean;
  progress: number;
  muted: boolean;
  volume: number;
  isPiP: boolean;
  isMobile: boolean;
  controlsVisible: boolean;
  showThumbnail: boolean;
  isInView: boolean;
}

export interface HoverVideoPlayerProps {
  videoSrc: string;
  thumbnailSrc?: string;
  hoverOverlay?: React.ReactNode;
  pausedOverlay?: React.ReactNode;
  loadingOverlay?: React.ReactNode;
  playbackStartDelay?: number;
  restartOnPaused?: boolean;
  unloadVideoOnPaused?: boolean;
  playbackRangeStart?: number;
  playbackRangeEnd?: number;
  muted?: boolean;
  loop?: boolean;
  preload?: "auto" | "metadata" | "none";
  className?: string;
  style?: React.CSSProperties;
  onHoverStart?: () => void;
  onHoverEnd?: () => void;
  enableControls?: boolean;
  cropTop?: number;
  cropBottom?: number;
  isVimeo?: boolean;
}

interface HoverVideoPlayerContextType {
  isPlaying: boolean;
  isHovering: boolean;
  isLoading: boolean;
  progress: number;
  volume: number;
  muted: boolean;
  isPiP: boolean;
  isMobile: boolean;
  controlsVisible: boolean;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  togglePlay: () => void;
  toggleMute: () => void;
  togglePiP: () => void;
  setVolume: (value: number) => void;
  setProgress: (value: number) => void;
  seekProgress: (value: number) => void;
  setSeekProgressHandler: (
    handler: ((value: number) => void | Promise<void>) | null,
  ) => void;
  setVideoLoading: (isLoading: boolean) => void;
  setVideoPlaying: (isPlaying: boolean) => void;
  cropTop: number;
  cropBottom: number;
  thumbnailSrc?: string;
}

interface VimeoPlayer {
  destroy: () => void;
  ready: () => Promise<void>;
  setVolume: (volume: number) => Promise<void>;
  getDuration: () => Promise<number>;
  setCurrentTime: (seconds: number) => Promise<number>;
  play: () => Promise<void>;
  pause: () => Promise<void>;
  on: (event: string, callback: (...args: any[]) => void) => void;
  off: (event: string, callback: (...args: any[]) => void) => void;
}

interface VimeoConstructor {
  Player: {
    new (element: HTMLElement, options: any): VimeoPlayer;
  };
}

const HoverVideoPlayerContext =
  createContext<HoverVideoPlayerContextType | null>(null);

const useHoverVideoPlayer = () => {
  const context = useContext(HoverVideoPlayerContext);
  if (!context) {
    throw new Error(
      "useHoverVideoPlayer must be used within a HoverVideoPlayer",
    );
  }
  return context;
};

function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number,
): {
  (...args: Parameters<T>): void;
  cancel: () => void;
} {
  let timeoutId: ReturnType<typeof setTimeout> | null = null;

  const debouncedFn = (...args: Parameters<T>) => {
    if (timeoutId) clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), wait);
  };

  debouncedFn.cancel = () => {
    if (timeoutId) {
      clearTimeout(timeoutId);
      timeoutId = null;
    }
  };

  return debouncedFn;
}

function isVimeoUrl(url: string): boolean {
  return url.includes("player.vimeo.com/video/") || url.includes("vimeo.com/");
}

function loadVimeoSDK(): Promise<VimeoConstructor> {
  return new Promise((resolve, reject) => {
    if ((window as any).Vimeo) {
      resolve((window as any).Vimeo);
      return;
    }

    const script = document.createElement("script");
    script.src = "https://player.vimeo.com/api/player.js";
    script.async = true;
    script.onload = () => resolve((window as any).Vimeo);
    script.onerror = reject;
    document.body.appendChild(script);
  });
}

const HoverVideoPlayer: React.FC<HoverVideoPlayerProps> = ({
  videoSrc,
  thumbnailSrc,
  hoverOverlay,
  pausedOverlay,
  loadingOverlay,
  playbackStartDelay = 0,
  restartOnPaused = false,
  unloadVideoOnPaused = false,
  playbackRangeStart,
  muted: initialMuted = false,
  loop = true,
  preload = "metadata",
  className,
  style,
  onHoverStart,
  onHoverEnd,
  enableControls = false,
  cropTop = 0,
  cropBottom = 0,
  isVimeo = false,
}) => {
  const isVimeoVideo = isVimeo || isVimeoUrl(videoSrc);

  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const seekProgressHandlerRef = useRef<
    ((value: number) => void | Promise<void>) | null
  >(null);

  const [state, setState] = useState<VideoPlayerState>({
    isHovering: false,
    isPlaying: false,
    isLoading: false,
    progress: 0,
    muted: initialMuted,
    volume: 1,
    isPiP: false,
    isMobile: false,
    controlsVisible: false,
    showThumbnail: true,
    isInView: false,
  });

  const checkMobile = useMemo(
    () =>
      debounce(() => {
        setState((prev) => ({ ...prev, isMobile: window.innerWidth <= 768 }));
      }, 200),
    [],
  );

  const handleTouchStart = useCallback(() => {
    if (state.isMobile) {
      setState((prev) => ({ ...prev, controlsVisible: !prev.controlsVisible }));
    }
  }, [state.isMobile]);

  const handleHoverStart = useCallback(() => {
    if (!state.isMobile) {
      setState((prev) => ({ ...prev, isHovering: true }));
      onHoverStart?.();
    }
  }, [state.isMobile, onHoverStart]);

  const handleHoverEnd = useCallback(() => {
    if (!state.isMobile) {
      setState((prev) => ({ ...prev, isHovering: false }));
      onHoverEnd?.();
    }
  }, [state.isMobile, onHoverEnd]);

  const playVideo = useCallback(() => {
    if (!videoRef.current || !state.isInView) {
      return;
    }

    const video = videoRef.current;

    setState((prev) => ({ ...prev, isLoading: true }));

    const attemptPlay = () => {
      video
        .play()
        .then(() => {
          setState((prev) => ({
            ...prev,
            isLoading: false,
            isPlaying: true,
            showThumbnail: false,
          }));
        })
        .catch((error) => {
          if (error.name === "NotAllowedError") {
            setState((prev) => ({
              ...prev,
              isLoading: false,
              showThumbnail: true,
            }));
          } else if (error.name !== "AbortError") {
            setState((prev) => ({
              ...prev,
              isLoading: false,
              showThumbnail: true,
            }));
          }
        });
    };

    if (video.readyState >= 3) {
      attemptPlay();
    } else {
      const handleCanPlay = () => {
        video.removeEventListener("canplay", handleCanPlay);
        attemptPlay();
      };
      video.addEventListener("canplay", handleCanPlay);
    }
  }, [state.isInView]);

  const pauseVideo = useCallback(() => {
    if (!videoRef.current) return;

    videoRef.current.pause();
    setState((prev) => ({
      ...prev,
      isPlaying: false,
      showThumbnail: true,
    }));

    if (restartOnPaused) {
      videoRef.current.currentTime = playbackRangeStart || 0;
    }
  }, [restartOnPaused, playbackRangeStart]);

  useEffect(() => {
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => {
      window.removeEventListener("resize", checkMobile);
      checkMobile.cancel();
    };
  }, [checkMobile]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const isNowInView = entry.isIntersecting;
          setState((prev) => ({ ...prev, isInView: isNowInView }));

          if (!isNowInView) {
            pauseVideo();
          }
        });
      },
      {
        root: null,
        rootMargin: "50px",
        threshold: 0.1,
      },
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => observer.disconnect();
  }, [pauseVideo]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !state.isInView) return;

    const handlers = {
      loadstart: () => {
        setState((prev) => ({ ...prev, isLoading: true }));
      },
      loadeddata: () => {
        setState((prev) => ({ ...prev, isLoading: false }));
        if (state.isHovering || state.controlsVisible) {
          playVideo();
        }
      },
      timeupdate: () => {
        if (!Number.isFinite(video.duration) || video.duration <= 0) return;

        const nextProgress = (video.currentTime / video.duration) * 100;
        setState((prev) => ({ ...prev, progress: nextProgress }));
      },
      playing: () => {
        setState((prev) => ({
          ...prev,
          isLoading: false,
          isPlaying: true,
          showThumbnail: false,
        }));
      },
      pause: () => {
        setState((prev) => ({
          ...prev,
          isPlaying: false,
          showThumbnail: true,
        }));
      },
      error: () => {
        setState((prev) => ({
          ...prev,
          isLoading: false,
          showThumbnail: true,
        }));
      },
    };

    Object.entries(handlers).forEach(([event, handler]) => {
      video.addEventListener(event, handler);
    });

    if (!video.src) {
      video.src = videoSrc;
      video.load();
    }

    return () => {
      Object.entries(handlers).forEach(([event, handler]) => {
        video.removeEventListener(event, handler);
      });
    };
  }, [
    state.isInView,
    state.isHovering,
    state.controlsVisible,
    playVideo,
    videoSrc,
  ]);

  useEffect(() => {
    if (!state.isInView) {
      return;
    }

    if (isVimeoVideo) {
      return;
    }

    let playbackTimeout: ReturnType<typeof setTimeout> | undefined;

    if (state.isMobile) {
      if (state.controlsVisible) {
        playVideo();
      } else {
        pauseVideo();
      }
    } else if (state.isHovering) {
      playbackTimeout = setTimeout(() => {
        playVideo();
      }, playbackStartDelay);
    } else {
      pauseVideo();
    }

    return () => {
      if (playbackTimeout) {
        clearTimeout(playbackTimeout);
      }
    };
  }, [
    state.isInView,
    state.isMobile,
    state.controlsVisible,
    state.isHovering,
    playVideo,
    pauseVideo,
    playbackStartDelay,
    isVimeoVideo,
  ]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.muted = state.muted;
    video.volume = state.volume;
  }, [state.muted, state.volume]);

  const togglePlayPause = useCallback(() => {
    if (state.isPlaying) {
      pauseVideo();
    } else {
      playVideo();
    }
  }, [state.isPlaying, pauseVideo, playVideo]);

  const toggleMute = useCallback(() => {
    setState((prev) => ({ ...prev, muted: !prev.muted }));
  }, []);

  const togglePiP = useCallback(async () => {
    if (!document.pictureInPictureEnabled) return;

    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
        setState((prev) => ({ ...prev, isPiP: false }));
      } else if (videoRef.current) {
        await videoRef.current.requestPictureInPicture();
        setState((prev) => ({ ...prev, isPiP: true }));
      }
    } catch {
      // ignore PiP errors in unsupported headless environments
    }
  }, []);

  const setSeekProgressHandler = useCallback(
    (handler: ((value: number) => void | Promise<void>) | null) => {
      seekProgressHandlerRef.current = handler;
    },
    [],
  );

  const seekProgress = useCallback((value: number) => {
    const nextProgress = Math.min(100, Math.max(0, value));
    setState((prev) => ({ ...prev, progress: nextProgress }));

    if (seekProgressHandlerRef.current) {
      void seekProgressHandlerRef.current(nextProgress);
      return;
    }

    const video = videoRef.current;
    if (!video || !Number.isFinite(video.duration) || video.duration <= 0) {
      return;
    }

    video.currentTime = (nextProgress / 100) * video.duration;
  }, []);

  const setProgress = useCallback((value: number) => {
    setState((prev) => ({ ...prev, progress: value }));
  }, []);

  const setVolume = useCallback((value: number) => {
    setState((prev) => ({
      ...prev,
      volume: value,
      muted: value === 0 ? true : false,
    }));
  }, []);

  const setVideoLoading = useCallback((isLoading: boolean) => {
    setState((prev) => ({ ...prev, isLoading }));
  }, []);

  const setVideoPlaying = useCallback((isPlaying: boolean) => {
    setState((prev) => ({
      ...prev,
      isPlaying,
      showThumbnail: !isPlaying,
    }));
  }, []);

  const contextValue = useMemo<HoverVideoPlayerContextType>(
    () => ({
      isPlaying: state.isPlaying,
      isHovering: state.isHovering,
      isLoading: state.isLoading,
      progress: state.progress,
      volume: state.volume,
      muted: state.muted,
      isPiP: state.isPiP,
      isMobile: state.isMobile,
      controlsVisible: state.controlsVisible,
      videoRef,
      togglePlay: togglePlayPause,
      toggleMute,
      togglePiP,
      setVolume,
      setProgress,
      seekProgress,
      setSeekProgressHandler,
      setVideoLoading,
      setVideoPlaying,
      cropTop,
      cropBottom,
      thumbnailSrc,
    }),
    [
      state,
      togglePlayPause,
      toggleMute,
      togglePiP,
      setVolume,
      setProgress,
      seekProgress,
      setSeekProgressHandler,
      setVideoLoading,
      setVideoPlaying,
      cropTop,
      cropBottom,
      thumbnailSrc,
    ],
  );

  return (
    <HoverVideoPlayerContext.Provider value={contextValue}>
      <motion.div
        ref={containerRef}
        className={cn(
          "group relative cursor-pointer overflow-hidden",
          className,
        )}
        style={{
          ...style,
          paddingTop: `${cropTop}%`,
          paddingBottom: `${cropBottom}%`,
        }}
        onHoverStart={handleHoverStart}
        onHoverEnd={handleHoverEnd}
        onTouchStart={handleTouchStart}
      >
        {/* Video Element */}
        {state.isInView && (
          <HoverVideoPlayerVideo
            src={videoSrc}
            unloadVideoOnPaused={unloadVideoOnPaused}
            loop={loop}
            preload={preload}
          />
        )}

        {/* Thumbnail */}
        {thumbnailSrc && <HoverVideoPlayerThumbnail src={thumbnailSrc} />}

        {/* Overlays */}
        {pausedOverlay && (
          <HoverVideoPlayerPausedOverlay>
            {pausedOverlay}
          </HoverVideoPlayerPausedOverlay>
        )}
        {loadingOverlay && (
          <HoverVideoPlayerLoadingOverlay>
            {loadingOverlay}
          </HoverVideoPlayerLoadingOverlay>
        )}
        {hoverOverlay && !state.isMobile && (
          <HoverVideoPlayerHoverOverlay>
            {hoverOverlay}
          </HoverVideoPlayerHoverOverlay>
        )}

        {/* Controls */}
        {enableControls && (
          <HoverVideoPlayerControls>
            <div className="flex items-center space-x-2">
              <HoverVideoPlayerPlayPauseButton />
              <HoverVideoPlayerVolumeControl />
              <HoverVideoPlayerPiPButton />
            </div>
            <HoverVideoPlayerProgressBar />
          </HoverVideoPlayerControls>
        )}
      </motion.div>
    </HoverVideoPlayerContext.Provider>
  );
};

const HoverVideoPlayerVideo: React.FC<{
  src: string;
  unloadVideoOnPaused: boolean;
  loop: boolean;
  preload: string;
}> = ({ src, loop, preload }) => {
  const {
    videoRef,
    muted,
    cropTop,
    cropBottom,
    isHovering,
    isMobile,
    controlsVisible,
    setProgress,
    setSeekProgressHandler,
    setVideoLoading,
    setVideoPlaying,
  } = useHoverVideoPlayer();
  const isVimeoVideo = isVimeoUrl(src);
  const containerRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<VimeoPlayer | null>(null);
  const shouldPlayVimeo = isMobile ? controlsVisible : isHovering;
  const shouldPlayVimeoRef = useRef(shouldPlayVimeo);

  useEffect(() => {
    shouldPlayVimeoRef.current = shouldPlayVimeo;
  }, [shouldPlayVimeo]);

  useEffect(() => {
    if (!isVimeoVideo || !containerRef.current) return;

    const videoId = src.split("/").pop() || "";
    let player: VimeoPlayer | null = null;
    setVideoLoading(true);

    loadVimeoSDK()
      .then((Vimeo) => {
        if (!containerRef.current) return;

        player = new Vimeo.Player(containerRef.current, {
          id: videoId,
          autopause: false,
          muted,
          loop,
          responsive: true,
          controls: false,
          autoplay: false,
          volume: 1,
        });

        playerRef.current = player;
        setSeekProgressHandler(async (value) => {
          const duration = await player?.getDuration();
          if (!duration || !Number.isFinite(duration)) return;

          await player?.setCurrentTime((value / 100) * duration);
        });

        player.ready().then(() => {
          setVideoLoading(false);

          if (shouldPlayVimeoRef.current) {
            player
              ?.play()
              .then(() => setVideoPlaying(true))
              .catch(() => setVideoPlaying(false));
          }
        });

        player.on("play", () => {
          setVideoLoading(false);
          setVideoPlaying(true);
        });
        player.on("pause", () => {
          setVideoPlaying(false);
        });
        player.on("timeupdate", (data) => {
          if (!data.duration || !Number.isFinite(data.duration)) return;

          setProgress((data.seconds / data.duration) * 100);
        });
        player.on("error", () => {
          setVideoLoading(false);
          setVideoPlaying(false);
        });
      })
      .catch(() => {
        setVideoLoading(false);
      });

    return () => {
      if (player) {
        player.destroy();
        playerRef.current = null;
      }
      setSeekProgressHandler(null);
    };
  }, [
    isVimeoVideo,
    src,
    muted,
    loop,
    setProgress,
    setSeekProgressHandler,
    setVideoLoading,
    setVideoPlaying,
  ]);

  useEffect(() => {
    if (!isVimeoVideo) return;

    const player = playerRef.current;
    if (!player) return;

    if (shouldPlayVimeo) {
      setVideoLoading(true);
      player
        .play()
        .then(() => {
          setVideoLoading(false);
          setVideoPlaying(true);
        })
        .catch(() => {
          setVideoLoading(false);
          setVideoPlaying(false);
        });
    } else {
      player
        .pause()
        .then(() => setVideoPlaying(false))
        .catch(() => {});
    }
  }, [isVimeoVideo, shouldPlayVimeo, setVideoLoading, setVideoPlaying]);

  if (isVimeoVideo) {
    return <div ref={containerRef} className="absolute inset-0" />;
  }

  return (
    <video
      ref={videoRef}
      className={cn("absolute inset-0 h-full w-full object-cover")}
      style={{
        top: `-${cropTop}%`,
        bottom: `-${cropBottom}%`,
        height: `calc(100% + ${cropTop + cropBottom}%)`,
      }}
      muted={muted}
      loop={loop}
      preload={preload}
      playsInline
      crossOrigin="anonymous"
      aria-label="Video player"
    />
  );
};

const HoverVideoPlayerThumbnail: React.FC<{ src: string }> = ({ src }) => {
  const { cropTop, cropBottom, isLoading, isPlaying } = useHoverVideoPlayer();
  const shouldReduceMotion = useReducedMotion();
  const shouldShowThumbnail = !isPlaying || isLoading;

  return (
    <motion.div
      className={cn(
        "pointer-events-none absolute inset-0 z-1 h-full w-full transform-gpu",
      )}
      style={{
        top: `-${cropTop}%`,
        bottom: `-${cropBottom}%`,
        height: `calc(100% + ${cropTop + cropBottom}%)`,
      }}
      animate={{
        opacity: shouldShowThumbnail ? 1 : 0,
        scale: shouldShowThumbnail ? 1 : 1.01,
      }}
      initial={false}
      transition={shouldReduceMotion ? { duration: 0 } : hoverTransition}
    >
      <img
        src={src}
        alt="Video thumbnail"
        className="absolute inset-0 h-full w-full object-cover"
      />
    </motion.div>
  );
};

const HoverVideoPlayerControls: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { isHovering, isMobile, controlsVisible } = useHoverVideoPlayer();
  const shouldReduceMotion = useReducedMotion();

  const shouldShowControls = isMobile ? controlsVisible : isHovering;

  return (
    <AnimatePresence initial={false}>
      {shouldShowControls && (
        <motion.div
          className="absolute right-0 bottom-0 left-0 z-40 bg-linear-to-t from-black/90 via-black/45 to-transparent p-4"
          initial={
            shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }
          }
          animate={{ opacity: 1, y: 0 }}
          exit={
            shouldReduceMotion ? { opacity: 0, y: 0 } : { opacity: 0, y: 8 }
          }
          transition={shouldReduceMotion ? { duration: 0 } : hoverSpring}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

const HoverVideoPlayerHoverOverlay: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { isHovering, isLoading } = useHoverVideoPlayer();
  const shouldReduceMotion = useReducedMotion();

  return (
    <AnimatePresence initial={false}>
      {isHovering && !isLoading && (
        <motion.div
          className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center"
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={shouldReduceMotion ? { duration: 0 } : hoverTransition}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

const HoverVideoPlayerPausedOverlay: React.FC<{
  children: React.ReactNode;
}> = ({ children }) => {
  const { isPlaying, isLoading, isHovering } = useHoverVideoPlayer();
  const shouldReduceMotion = useReducedMotion();

  return (
    <AnimatePresence initial={false}>
      {!isPlaying && !isLoading && !isHovering && (
        <motion.div
          className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-black/40"
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={shouldReduceMotion ? { duration: 0 } : hoverTransition}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

const HoverVideoPlayerLoadingOverlay: React.FC<{
  children: React.ReactNode;
}> = ({ children }) => {
  const { isLoading } = useHoverVideoPlayer();
  const shouldReduceMotion = useReducedMotion();

  return (
    <AnimatePresence initial={false} mode="wait">
      {isLoading && (
        <motion.div
          className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center bg-black/45"
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={shouldReduceMotion ? { duration: 0 } : hoverTransition}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

const HoverVideoPlayerPlayPauseButton: React.FC = () => {
  const { isPlaying, togglePlay } = useHoverVideoPlayer();

  return (
    <Button
      size="icon"
      variant="ghost"
      onClick={(e) => {
        e.stopPropagation();
        togglePlay();
      }}
      className="text-white hover:bg-white/15 hover:text-white"
      aria-label={isPlaying ? "Pause video" : "Play video"}
    >
      {isPlaying ? <Pause className="size-5" /> : <Play className="size-5" />}
    </Button>
  );
};

const HoverVideoPlayerVolumeControl: React.FC = () => {
  const { muted, toggleMute, volume, setVolume } = useHoverVideoPlayer();

  return (
    <div
      className="flex items-center space-x-2"
      onClick={(e) => e.stopPropagation()}
    >
      <Button
        size="icon"
        variant="ghost"
        onClick={toggleMute}
        className="text-white hover:bg-white/15 hover:text-white"
        aria-label={muted ? "Unmute" : "Mute"}
      >
        {muted ? (
          <VolumeX className="size-5" />
        ) : (
          <Volume2 className="size-5" />
        )}
      </Button>
      <Slider
        className="w-24"
        value={[muted ? 0 : volume * 100]}
        min={0}
        max={100}
        step={1}
        onValueChange={(value) => setVolume(value[0] / 100)}
        aria-label="Volume"
      />
    </div>
  );
};

const HoverVideoPlayerProgressBar: React.FC = () => {
  const { progress, seekProgress } = useHoverVideoPlayer();

  return (
    <div onClick={(e) => e.stopPropagation()}>
      <Slider
        className="mt-2"
        value={[progress]}
        min={0}
        max={100}
        step={0.1}
        onValueChange={(value) => {
          seekProgress(value[0]);
        }}
        aria-label="Video progress"
      />
    </div>
  );
};

const HoverVideoPlayerPiPButton: React.FC = () => {
  const { isPiP, togglePiP } = useHoverVideoPlayer();

  return (
    <Button
      size="icon"
      variant="ghost"
      onClick={(e) => {
        e.stopPropagation();
        togglePiP();
      }}
      className="text-white hover:bg-white/15 hover:text-white"
      aria-label={
        isPiP ? "Exit picture in picture" : "Enter picture in picture"
      }
    >
      {isPiP ? (
        <Minimize className="size-5" />
      ) : (
        <Maximize className="size-5" />
      )}
    </Button>
  );
};

const HoverVideoPaddingWrapper: React.FC<{
  width: number;
  height: number;
  className?: string;
  children?: ReactNode;
}> = ({ width, height, className, children }) => {
  return (
    <div
      style={
        {
          aspectRatio: `${width} / ${height}`,
          "--radius": "0.75rem",
          "--padding": "0.5rem",
        } as React.CSSProperties
      }
      className={cn("relative", className)}
    >
      <div className="pointer-events-none absolute -inset-(--padding) rounded-[calc(var(--radius)+var(--padding))] shadow-sm ring-1 ring-black/8 dark:ring-white/10" />
      {children}
    </div>
  );
};

HoverVideoPlayerControls.displayName = "HoverVideoPlayerControls";
HoverVideoPaddingWrapper.displayName = "HoverVideoPaddingWrapper";
HoverVideoPlayerHoverOverlay.displayName = "HoverVideoPlayerHoverOverlay";
HoverVideoPlayerPausedOverlay.displayName = "HoverVideoPlayerPausedOverlay";
HoverVideoPlayerLoadingOverlay.displayName = "HoverVideoPlayerLoadingOverlay";
HoverVideoPlayerPlayPauseButton.displayName = "HoverVideoPlayerPlayPauseButton";
HoverVideoPlayerVolumeControl.displayName = "HoverVideoPlayerVolumeControl";
HoverVideoPlayerProgressBar.displayName = "HoverVideoPlayerProgressBar";
HoverVideoPlayerPiPButton.displayName = "HoverVideoPlayerPiPButton";

export {
  HoverVideoPlayer,
  HoverVideoPlayerControls,
  HoverVideoPlayerHoverOverlay,
  HoverVideoPlayerPausedOverlay,
  HoverVideoPlayerLoadingOverlay,
  HoverVideoPlayerPlayPauseButton,
  HoverVideoPlayerVolumeControl,
  HoverVideoPlayerProgressBar,
  HoverVideoPlayerPiPButton,
  HoverVideoPaddingWrapper,
};

export default HoverVideoPlayer;
