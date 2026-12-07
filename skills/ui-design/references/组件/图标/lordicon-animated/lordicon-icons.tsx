import { motion, type Transition } from "motion/react";

export type LordiconFamily = "system" | "wired";
export type LordiconState = "reveal" | "pinch" | "select" | "portrait" | "sea" | "loop";
export type LordiconIconId =
  | "image-mountain"
  | "magnifier"
  | "lock"
  | "cog-double"
  | "bell"
  | "chats"
  | "rocket"
  | "cross-circle"
  | "home"
  | "upload"
  | "check"
  | "send";

export interface LordiconMeta {
  id: LordiconIconId;
  slug: string;
  zhLabel: string;
  codeNum: number;
  pro: boolean;
  dot?: boolean;
  category: "media" | "interface" | "action" | "comm";
  systemStates: readonly LordiconState[];
  wiredStates: readonly LordiconState[];
}

export const LORDICON_CATALOG: readonly LordiconMeta[] = [
  {
    id: "image-mountain",
    slug: "image-mountain",
    zhLabel: "图片山峰",
    codeNum: 54,
    pro: false,
    dot: true,
    category: "media",
    systemStates: ["reveal", "pinch", "select"],
    wiredStates: ["reveal", "pinch", "portrait", "sea"],
  },
  {
    id: "magnifier",
    slug: "magnifier",
    zhLabel: "搜索",
    codeNum: 19,
    pro: false,
    dot: true,
    category: "interface",
    systemStates: ["reveal", "pinch", "select"],
    wiredStates: ["reveal", "pinch", "select", "loop"],
  },
  {
    id: "lock",
    slug: "lock",
    zhLabel: "安全锁",
    codeNum: 46,
    pro: true,
    dot: true,
    category: "interface",
    systemStates: ["reveal", "pinch", "select"],
    wiredStates: ["reveal", "pinch", "select", "loop"],
  },
  {
    id: "cog-double",
    slug: "cog-double",
    zhLabel: "设置齿轮",
    codeNum: 63,
    pro: true,
    category: "interface",
    systemStates: ["reveal", "pinch", "select"],
    wiredStates: ["reveal", "pinch", "select", "loop"],
  },
  {
    id: "bell",
    slug: "bell",
    zhLabel: "通知铃铛",
    codeNum: 45,
    pro: true,
    category: "comm",
    systemStates: ["reveal", "pinch", "select"],
    wiredStates: ["reveal", "pinch", "select", "loop"],
  },
  {
    id: "chats",
    slug: "chats",
    zhLabel: "对话气泡",
    codeNum: 47,
    pro: true,
    category: "comm",
    systemStates: ["reveal", "pinch", "select"],
    wiredStates: ["reveal", "pinch", "select", "loop"],
  },
  {
    id: "rocket",
    slug: "rocket",
    zhLabel: "发布火箭",
    codeNum: 12,
    pro: true,
    category: "action",
    systemStates: ["reveal", "pinch", "select"],
    wiredStates: ["reveal", "pinch", "select", "loop"],
  },
  {
    id: "cross-circle",
    slug: "cross-circle",
    zhLabel: "关闭",
    codeNum: 29,
    pro: true,
    dot: true,
    category: "action",
    systemStates: ["reveal", "pinch", "select"],
    wiredStates: ["reveal", "pinch", "select", "loop"],
  },
  {
    id: "home",
    slug: "home",
    zhLabel: "主页",
    codeNum: 41,
    pro: false,
    category: "interface",
    systemStates: ["reveal", "pinch", "select"],
    wiredStates: ["reveal", "pinch", "select", "loop"],
  },
  {
    id: "upload",
    slug: "upload",
    zhLabel: "上传",
    codeNum: 18,
    pro: false,
    category: "action",
    systemStates: ["reveal", "pinch", "select"],
    wiredStates: ["reveal", "pinch", "select", "loop"],
  },
  {
    id: "check",
    slug: "check",
    zhLabel: "完成勾选",
    codeNum: 31,
    pro: false,
    category: "action",
    systemStates: ["reveal", "pinch", "select"],
    wiredStates: ["reveal", "pinch", "select", "loop"],
  },
  {
    id: "send",
    slug: "send",
    zhLabel: "发送",
    codeNum: 72,
    pro: true,
    category: "comm",
    systemStates: ["reveal", "pinch", "select"],
    wiredStates: ["reveal", "pinch", "select", "loop"],
  },
];

export interface LordiconGlyphProps {
  id: LordiconIconId;
  family: LordiconFamily;
  state: LordiconState;
  size?: number;
  strokeWidth?: number;
  primaryColor: string;
  secondaryColor: string;
  active?: boolean;
  playKey?: number;
  className?: string;
}

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];
const EASE_IN_OUT: [number, number, number, number] = [0.45, 0, 0.55, 1];

function drawProps(active: boolean, isReveal: boolean, delay = 0, duration = 0.72) {
  if (!active || !isReveal) {
    return {
      initial: { pathLength: 1, opacity: 1 },
      animate: { pathLength: 1, opacity: 1 },
      transition: { duration: 0.2 },
    };
  }
  return {
    initial: { pathLength: 0, opacity: 0.15 },
    animate: { pathLength: 1, opacity: 1 },
    transition: { duration, delay, ease: EASE_OUT },
  };
}

function pinchRootAnim(active: boolean, isPinch: boolean) {
  if (!active || !isPinch) {
    return {
      animate: { scaleX: 1, scaleY: 1, rotate: 0 },
      transition: { duration: 0.25 } as Transition,
    };
  }
  return {
    initial: { scaleX: 1, scaleY: 1, rotate: 0 },
    animate: {
      scaleX: [1, 0.84, 1.12, 0.96, 1],
      scaleY: [1, 1.14, 0.88, 1.04, 1],
      rotate: [0, -5, 4, -1.5, 0],
    },
    transition: { duration: 0.88, ease: EASE_IN_OUT } as Transition,
  };
}

export function LordiconGlyph({
  id,
  family,
  state,
  size = 32,
  strokeWidth = 2,
  primaryColor,
  secondaryColor,
  active = false,
  playKey = 0,
  className,
}: LordiconGlyphProps) {
  const sec = family === "wired" ? secondaryColor : primaryColor;
  const sw = family === "wired" ? Math.max(1.3, strokeWidth * 0.88) : strokeWidth;
  const isReveal = state === "reveal";
  const isPinch = state === "pinch";
  const isLoop = state === "loop";
  const isSelect = state === "select";

  const rootMotion = pinchRootAnim(active, isPinch);
  const animKey = `${id}-${family}-${state}-${active ? playKey : "idle"}`;

  return (
    <motion.svg
      key={animKey}
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={{ overflow: "visible", transformOrigin: "50% 50%" }}
      initial={rootMotion.initial}
      animate={rootMotion.animate}
      transition={rootMotion.transition}
    >
      {id === "image-mountain" && (
        <>
          {/* Outer frame */}
          <motion.rect
            x="4.5"
            y="6"
            width="23"
            height="20"
            rx="2.6"
            stroke={primaryColor}
            strokeWidth={sw}
            {...drawProps(active, isReveal, 0, 0.65)}
            animate={
              active && isSelect
                ? { scale: [1, 1.05, 0.98, 1] }
                : active && isReveal
                  ? { pathLength: 1, opacity: 1 }
                  : undefined
            }
            style={{ transformOrigin: "16px 16px" }}
          />

          {/* Portrait morph state (Wired Outline Screenshot 2) */}
          {state === "portrait" ? (
            <motion.g
              initial={active ? { opacity: 0, y: 3, scale: 0.85 } : false}
              animate={{ opacity: 1, y: active ? [3, -1, 0] : 0, scale: active ? [0.85, 1.05, 1] : 1 }}
              transition={{ duration: 0.7, ease: EASE_OUT }}
              style={{ transformOrigin: "16px 18px" }}
            >
              <circle cx="16" cy="13.2" r="3.2" stroke={sec} strokeWidth={sw} />
              <path
                d="M9.8 25.4C10.5 21.5 13 19.6 16 19.6C19 19.6 21.5 21.5 22.2 25.4"
                stroke={primaryColor}
                strokeWidth={sw}
              />
            </motion.g>
          ) : state === "sea" ? (
            /* Sea waves + sun morph state (Wired Outline Screenshot 2) */
            <g>
              <motion.circle
                cx="16"
                cy="12.6"
                r="2.6"
                stroke={sec}
                strokeWidth={sw}
                initial={active ? { y: 4, scale: 0.6, opacity: 0 } : false}
                animate={
                  active
                    ? { y: [4, -1.2, 0], scale: [0.6, 1.08, 1], opacity: 1 }
                    : { y: 0, scale: 1, opacity: 1 }
                }
                transition={{ duration: 0.85, ease: EASE_OUT }}
              />
              <motion.path
                d="M5 19.5C7.6 17.7 10.2 17.7 12.8 19.5C15.4 21.3 18 21.3 20.6 19.5C22.8 18 25 18 27 19.3"
                stroke={primaryColor}
                strokeWidth={sw}
                animate={active ? { x: [0, 1.4, -1.2, 0], y: [0, -0.8, 0.5, 0] } : { x: 0, y: 0 }}
                transition={{ duration: 1.4, repeat: active ? 1 : 0, ease: EASE_IN_OUT }}
              />
              <motion.path
                d="M5.5 23.2C8 21.7 10.4 21.7 12.8 23.2C15.2 24.6 17.8 24.6 20.2 23.2C22.4 21.9 24.6 21.9 26.6 23"
                stroke={sec}
                strokeWidth={sw * 0.9}
                animate={active ? { x: [0, -1.4, 1.2, 0] } : { x: 0 }}
                transition={{ duration: 1.4, repeat: active ? 1 : 0, ease: EASE_IN_OUT }}
              />
            </g>
          ) : (
            /* Classic mountain + sun */
            <>
              <motion.path
                d="M5.2 23.4L12.1 15.8L17.4 21.2L21.3 17.3L26.8 23.4"
                stroke={primaryColor}
                strokeWidth={sw}
                {...drawProps(active, isReveal, 0.16, 0.6)}
                animate={
                  active && isSelect
                    ? { y: [0, -2.2, 0.6, 0] }
                    : active && isReveal
                      ? { pathLength: 1, opacity: 1 }
                      : undefined
                }
                transition={{ duration: 0.68, ease: EASE_OUT }}
              />
              <motion.circle
                cx="20.4"
                cy="11.6"
                r={family === "wired" ? 2.25 : 1.5}
                fill={family === "system" ? primaryColor : "none"}
                stroke={family === "wired" ? sec : "none"}
                strokeWidth={family === "wired" ? sw : 0}
                initial={active && isReveal ? { scale: 0, opacity: 0 } : false}
                animate={
                  active && isReveal
                    ? { scale: [0, 1.25, 1], opacity: 1 }
                    : active && isSelect
                      ? { y: [0, -2.4, 0], scale: [1, 1.25, 1] }
                      : { scale: 1, opacity: 1 }
                }
                transition={{ duration: 0.6, delay: isReveal ? 0.35 : 0.08, ease: EASE_OUT }}
                style={{ transformOrigin: "20.4px 11.6px" }}
              />
            </>
          )}
        </>
      )}

      {id === "magnifier" && (
        <motion.g
          style={{ transformOrigin: "15px 15px" }}
          animate={
            active && isSelect
              ? { x: [0, -2, 2.4, 0], y: [0, -1.8, 1.2, 0], scale: [1, 1.08, 1.04, 1] }
              : active && isLoop
                ? { x: [0, 1.8, 0, -1.8, 0], y: [0, -1.5, 1.5, -1, 0] }
                : { x: 0, y: 0, scale: 1 }
          }
          transition={{
            duration: isLoop ? 1.8 : 0.85,
            repeat: active && isLoop ? Infinity : 0,
            ease: EASE_IN_OUT,
          }}
        >
          <motion.circle
            cx="14.2"
            cy="14.2"
            r="8.2"
            stroke={primaryColor}
            strokeWidth={sw}
            {...drawProps(active, isReveal, 0, 0.6)}
          />
          {family === "wired" && (
            <motion.path
              d="M10.4 12.2C11.1 10.6 12.6 9.6 14.3 9.5"
              stroke={sec}
              strokeWidth={sw}
              {...drawProps(active, isReveal, 0.25, 0.45)}
            />
          )}
          <motion.path
            d="M20.3 20.3L26.5 26.5"
            stroke={family === "wired" ? sec : primaryColor}
            strokeWidth={sw * 1.08}
            {...drawProps(active, isReveal, 0.2, 0.45)}
          />
        </motion.g>
      )}

      {id === "lock" && (
        <g>
          <motion.path
            d="M11 14V10.6C11 7.8 13.2 5.5 16 5.5C18.8 5.5 21 7.8 21 10.6V14"
            stroke={sec}
            strokeWidth={sw}
            style={{ transformOrigin: "21px 14px" }}
            {...drawProps(active, isReveal, 0.12, 0.55)}
            animate={
              active && isSelect
                ? { y: [0, -3.2, -3.2, 0], rotate: [0, 10, 10, 0] }
                : active && isLoop
                  ? { y: [0, -2.5, 0] }
                  : active && isReveal
                    ? { pathLength: 1, opacity: 1 }
                    : { y: 0, rotate: 0 }
            }
            transition={{
              duration: isLoop ? 1.5 : 0.9,
              repeat: active && isLoop ? Infinity : 0,
              ease: EASE_IN_OUT,
            }}
          />
          <motion.rect
            x="7.5"
            y="14"
            width="17"
            height="12.5"
            rx="2.6"
            stroke={primaryColor}
            strokeWidth={sw}
            {...drawProps(active, isReveal, 0, 0.6)}
          />
          {family === "wired" ? (
            <motion.rect
              x="14.2"
              y="18.3"
              width="3.6"
              height="3.8"
              rx="0.9"
              stroke={sec}
              strokeWidth={sw}
              animate={active && isSelect ? { scale: [1, 1.22, 1] } : undefined}
              style={{ transformOrigin: "16px 20.2px" }}
            />
          ) : (
            <motion.path
              d="M16 18.2V22.2"
              stroke={primaryColor}
              strokeWidth={sw}
              {...drawProps(active, isReveal, 0.3, 0.35)}
            />
          )}
        </g>
      )}

      {id === "cog-double" && (
        <g>
          {/* Large gear */}
          <motion.g
            style={{ transformOrigin: "13px 13px" }}
            animate={
              active && isSelect
                ? { rotate: [0, 120] }
                : active && isLoop
                  ? { rotate: [0, 360] }
                  : { rotate: 0 }
            }
            transition={{
              duration: isLoop ? 2.6 : 0.9,
              repeat: active && isLoop ? Infinity : 0,
              ease: isLoop ? "linear" : EASE_IN_OUT,
            }}
          >
            <motion.path
              d="M13 6.2V7.8M13 18.2V19.8M6.2 13H7.8M18.2 13H19.8M8.2 8.2L9.3 9.3M16.7 16.7L17.8 17.8M17.8 8.2L16.7 9.3M9.3 16.7L8.2 17.8"
              stroke={primaryColor}
              strokeWidth={sw * 0.9}
              {...drawProps(active, isReveal, 0, 0.55)}
            />
            <motion.circle
              cx="13"
              cy="13"
              r="5"
              stroke={primaryColor}
              strokeWidth={sw}
              {...drawProps(active, isReveal, 0, 0.55)}
            />
            <circle cx="13" cy="13" r="1.9" stroke={primaryColor} strokeWidth={sw * 0.85} />
          </motion.g>
          {/* Small meshing gear */}
          <motion.g
            style={{ transformOrigin: "21.8px 21.8px" }}
            animate={
              active && isSelect
                ? { rotate: [0, -180] }
                : active && isLoop
                  ? { rotate: [0, -360] }
                  : { rotate: 0 }
            }
            transition={{
              duration: isLoop ? 1.8 : 0.9,
              repeat: active && isLoop ? Infinity : 0,
              ease: isLoop ? "linear" : EASE_IN_OUT,
            }}
          >
            <motion.path
              d="M21.8 17.3V16.2M21.8 27.4V26.3M17.3 21.8H16.2M27.4 21.8H26.3M18.6 18.6L17.8 17.8M25.8 25.8L25 25M25 18.6L25.8 17.8M17.8 25.8L18.6 25"
              stroke={sec}
              strokeWidth={sw * 0.82}
              {...drawProps(active, isReveal, 0.15, 0.5)}
            />
            <motion.circle
              cx="21.8"
              cy="21.8"
              r="3.6"
              stroke={sec}
              strokeWidth={sw * 0.95}
              {...drawProps(active, isReveal, 0.15, 0.5)}
            />
            <circle cx="21.8" cy="21.8" r="1.2" stroke={sec} strokeWidth={sw * 0.8} />
          </motion.g>
        </g>
      )}

      {id === "bell" && (
        <g>
          <motion.g
            style={{ transformOrigin: "16px 6.5px" }}
            animate={
              active && (isSelect || isLoop)
                ? { rotate: [0, -16, 15, -10, 8, -3, 0] }
                : { rotate: 0 }
            }
            transition={{
              duration: 1.05,
              repeat: active && isLoop ? Infinity : 0,
              repeatDelay: 0.4,
              ease: EASE_IN_OUT,
            }}
          >
            <motion.path
              d="M16 5.2V6.8M9.5 14.5C9.5 10.6 12.4 7.5 16 7.5C19.6 7.5 22.5 10.6 22.5 14.5V19.6L24.8 22.2H7.2L9.5 19.6V14.5Z"
              stroke={primaryColor}
              strokeWidth={sw}
              {...drawProps(active, isReveal, 0, 0.65)}
            />
            <motion.path
              d="M13.6 23.2C14.1 24.8 15 25.8 16 25.8C17 25.8 17.9 24.8 18.4 23.2"
              stroke={sec}
              strokeWidth={sw}
              animate={active && (isSelect || isLoop) ? { x: [0, 1.5, -1.5, 0.9, -0.6, 0] } : { x: 0 }}
              transition={{ duration: 1.05, repeat: active && isLoop ? Infinity : 0, repeatDelay: 0.4 }}
            />
          </motion.g>
          {/* Sound waves appear during select/loop */}
          {active && (isSelect || isLoop) && (
            <>
              <motion.path
                d="M5.6 12.2C4.7 13.7 4.7 15.6 5.6 17.1"
                stroke={sec}
                strokeWidth={sw * 0.85}
                initial={{ opacity: 0, x: 2 }}
                animate={{ opacity: [0, 1, 0], x: [2, -0.5, -1.5] }}
                transition={{ duration: 0.9, repeat: isLoop ? Infinity : 0, repeatDelay: 0.4 }}
              />
              <motion.path
                d="M26.4 12.2C27.3 13.7 27.3 15.6 26.4 17.1"
                stroke={sec}
                strokeWidth={sw * 0.85}
                initial={{ opacity: 0, x: -2 }}
                animate={{ opacity: [0, 1, 0], x: [-2, 0.5, 1.5] }}
                transition={{ duration: 0.9, repeat: isLoop ? Infinity : 0, repeatDelay: 0.4 }}
              />
            </>
          )}
        </g>
      )}

      {id === "chats" && (
        <g>
          {/* Back bubble */}
          <motion.path
            d="M14.5 11.4H24.2C25.5 11.4 26.6 12.5 26.6 13.8V19.6C26.6 20.9 25.5 22 24.2 22H22.2L24 25.3L19.4 22H15.2"
            stroke={sec}
            strokeWidth={sw}
            style={{ transformOrigin: "21px 18px" }}
            {...drawProps(active, isReveal, 0.16, 0.55)}
            animate={
              active && (isSelect || isLoop)
                ? { y: [0, -1.6, 0], scale: [1, 1.06, 1] }
                : active && isReveal
                  ? { pathLength: 1, opacity: 1 }
                  : undefined
            }
            transition={{ duration: 0.7, delay: 0.12, repeat: active && isLoop ? Infinity : 0, repeatDelay: 0.6 }}
          />
          {/* Front bubble */}
          <motion.path
            d="M7.6 6.8H19.4C20.8 6.8 22 8 22 9.4V15.6C22 17 20.8 18.2 19.4 18.2H12.2L8 21.6V18.2H7.6C6.2 18.2 5 17 5 15.6V9.4C5 8 6.2 6.8 7.6 6.8Z"
            fill="var(--card)"
            stroke={primaryColor}
            strokeWidth={sw}
            style={{ transformOrigin: "13px 13px" }}
            {...drawProps(active, isReveal, 0, 0.6)}
            animate={
              active && (isSelect || isLoop)
                ? { y: [0, -2, 0], scale: [1, 1.05, 1] }
                : active && isReveal
                  ? { pathLength: 1, opacity: 1 }
                  : undefined
            }
            transition={{ duration: 0.7, repeat: active && isLoop ? Infinity : 0, repeatDelay: 0.6 }}
          />
          {/* Chat dots */}
          {[10.2, 13.5, 16.8].map((cx, i) => (
            <motion.circle
              key={cx}
              cx={cx}
              cy="12.5"
              r="1.05"
              fill={sec}
              animate={
                active && (isSelect || isLoop)
                  ? { y: [0, -2.2, 0] }
                  : { y: 0 }
              }
              transition={{
                duration: 0.5,
                delay: i * 0.11,
                repeat: active && isLoop ? Infinity : 0,
                repeatDelay: 0.7,
              }}
            />
          ))}
        </g>
      )}

      {id === "rocket" && (
        <motion.g
          style={{ transformOrigin: "16px 16px" }}
          animate={
            active && isSelect
              ? { x: [0, -1, 3.2, 0], y: [0, 1, -3.2, 0] }
              : active && isLoop
                ? { x: [0, 1.2, -0.6, 0], y: [0, -1.2, 0.6, 0] }
                : { x: 0, y: 0 }
          }
          transition={{
            duration: isLoop ? 1.2 : 0.85,
            repeat: active && isLoop ? Infinity : 0,
            ease: EASE_IN_OUT,
          }}
        >
          {/* Rocket body */}
          <motion.path
            d="M13 19L19 13M25.5 6.5C21 6.5 16.2 8.7 13.3 12.2L10.2 15.8L16.2 21.8L19.8 18.7C23.3 15.8 25.5 11 25.5 6.5Z"
            stroke={primaryColor}
            strokeWidth={sw}
            {...drawProps(active, isReveal, 0, 0.65)}
          />
          {/* Fins */}
          <motion.path
            d="M11.8 14L7.2 14.5L10 18M18 20.2L17.5 24.8L14 22"
            stroke={primaryColor}
            strokeWidth={sw}
            {...drawProps(active, isReveal, 0.18, 0.45)}
          />
          {/* Window */}
          <circle cx="19" cy="13" r="2" stroke={sec} strokeWidth={sw} />
          {/* Exhaust flame */}
          <motion.path
            d="M9.8 22.2C7.8 23.2 6.8 24.8 6.4 26.2C8 25.8 9.6 24.8 10.6 23"
            stroke={sec}
            strokeWidth={sw}
            style={{ transformOrigin: "10px 22px" }}
            animate={
              active && (isSelect || isLoop)
                ? { scale: [1, 1.45, 0.85, 1.3, 1], opacity: [0.85, 1, 0.7, 1] }
                : { scale: 1, opacity: 1 }
            }
            transition={{
              duration: 0.65,
              repeat: active && isLoop ? Infinity : 0,
              ease: EASE_IN_OUT,
            }}
          />
        </motion.g>
      )}

      {id === "cross-circle" && (
        <g>
          <motion.circle
            cx="16"
            cy="16"
            r="10.5"
            stroke={primaryColor}
            strokeWidth={sw}
            {...drawProps(active, isReveal, 0, 0.6)}
            animate={
              active && isSelect
                ? { scale: [1, 1.07, 1] }
                : active && isReveal
                  ? { pathLength: 1, opacity: 1 }
                  : undefined
            }
            style={{ transformOrigin: "16px 16px" }}
          />
          <motion.g
            style={{ transformOrigin: "16px 16px" }}
            animate={
              active && isSelect
                ? { rotate: [0, 90], scale: [1, 1.15, 1] }
                : active && isLoop
                  ? { rotate: [0, 180] }
                  : { rotate: 0, scale: 1 }
            }
            transition={{
              duration: isLoop ? 1.8 : 0.65,
              repeat: active && isLoop ? Infinity : 0,
              ease: EASE_IN_OUT,
            }}
          >
            <motion.path
              d="M12.2 12.2L19.8 19.8"
              stroke={sec}
              strokeWidth={sw}
              {...drawProps(active, isReveal, 0.22, 0.4)}
            />
            <motion.path
              d="M19.8 12.2L12.2 19.8"
              stroke={sec}
              strokeWidth={sw}
              {...drawProps(active, isReveal, 0.32, 0.4)}
            />
          </motion.g>
        </g>
      )}

      {id === "home" && (
        <g>
          <motion.path
            d="M5.5 15.2L16 6.4L26.5 15.2"
            stroke={primaryColor}
            strokeWidth={sw}
            {...drawProps(active, isReveal, 0, 0.55)}
            animate={
              active && (isSelect || isLoop)
                ? { y: [0, -2.2, 0] }
                : active && isReveal
                  ? { pathLength: 1, opacity: 1 }
                  : undefined
            }
            transition={{ duration: 0.7, repeat: active && isLoop ? Infinity : 0, repeatDelay: 0.5 }}
          />
          <motion.path
            d="M8.4 13.4V25.2H23.6V13.4"
            stroke={primaryColor}
            strokeWidth={sw}
            {...drawProps(active, isReveal, 0.14, 0.55)}
          />
          <motion.path
            d="M13.4 25.2V18.8C13.4 17.6 14.5 16.6 16 16.6C17.5 16.6 18.6 17.6 18.6 18.8V25.2"
            stroke={sec}
            strokeWidth={sw}
            style={{ transformOrigin: "16px 25.2px" }}
            {...drawProps(active, isReveal, 0.28, 0.45)}
            animate={
              active && (isSelect || isLoop)
                ? { scaleY: [1, 1.15, 1] }
                : active && isReveal
                  ? { pathLength: 1, opacity: 1 }
                  : undefined
            }
            transition={{ duration: 0.7, repeat: active && isLoop ? Infinity : 0, repeatDelay: 0.5 }}
          />
        </g>
      )}

      {id === "upload" && (
        <g>
          <motion.path
            d="M6.5 20.5V24.2C6.5 25.2 7.3 26 8.3 26H23.7C24.7 26 25.5 25.2 25.5 24.2V20.5"
            stroke={primaryColor}
            strokeWidth={sw}
            {...drawProps(active, isReveal, 0, 0.55)}
          />
          <motion.g
            animate={
              active && (isSelect || isLoop)
                ? { y: [0, -4.5, 0.8, 0] }
                : { y: 0 }
            }
            transition={{
              duration: 0.85,
              repeat: active && isLoop ? Infinity : 0,
              repeatDelay: 0.35,
              ease: EASE_IN_OUT,
            }}
          >
            <motion.path
              d="M16 20.5V7.5"
              stroke={sec}
              strokeWidth={sw}
              {...drawProps(active, isReveal, 0.15, 0.45)}
            />
            <motion.path
              d="M11 12.2L16 7.2L21 12.2"
              stroke={sec}
              strokeWidth={sw}
              {...drawProps(active, isReveal, 0.25, 0.45)}
            />
          </motion.g>
        </g>
      )}

      {id === "check" && (
        <g>
          <motion.circle
            cx="16"
            cy="16"
            r="10.5"
            stroke={primaryColor}
            strokeWidth={sw}
            style={{ transformOrigin: "16px 16px" }}
            {...drawProps(active, isReveal, 0, 0.55)}
            animate={
              active && (isSelect || isLoop)
                ? { scale: [1, 1.08, 1] }
                : active && isReveal
                  ? { pathLength: 1, opacity: 1 }
                  : undefined
            }
            transition={{ duration: 0.65, repeat: active && isLoop ? Infinity : 0, repeatDelay: 0.6 }}
          />
          <motion.path
            d="M10.8 16.3L14.4 19.9L21.6 12.4"
            stroke={sec}
            strokeWidth={sw * 1.08}
            initial={active && (isReveal || isSelect) ? { pathLength: 0 } : false}
            animate={
              active && (isReveal || isSelect || isLoop)
                ? { pathLength: [0, 1] }
                : { pathLength: 1 }
            }
            transition={{
              duration: 0.6,
              delay: isReveal ? 0.22 : 0.05,
              repeat: active && isLoop ? Infinity : 0,
              repeatDelay: 0.8,
              ease: EASE_OUT,
            }}
          />
        </g>
      )}

      {id === "send" && (
        <motion.g
          style={{ transformOrigin: "16px 16px" }}
          animate={
            active && isSelect
              ? { x: [0, -1.5, 4, 0], y: [0, 1.2, -3.5, 0], scale: [1, 0.94, 1.05, 1] }
              : active && isLoop
                ? { x: [0, 2.2, 0], y: [0, -2, 0] }
                : { x: 0, y: 0, scale: 1 }
          }
          transition={{
            duration: isLoop ? 1.4 : 0.85,
            repeat: active && isLoop ? Infinity : 0,
            ease: EASE_IN_OUT,
          }}
        >
          <motion.path
            d="M25.6 6.4L18.4 25.4L14.6 17.4L6.6 13.6L25.6 6.4Z"
            stroke={primaryColor}
            strokeWidth={sw}
            {...drawProps(active, isReveal, 0, 0.65)}
          />
          <motion.path
            d="M25.6 6.4L14.6 17.4"
            stroke={sec}
            strokeWidth={sw}
            {...drawProps(active, isReveal, 0.22, 0.45)}
          />
        </motion.g>
      )}
    </motion.svg>
  );
}
