'use client';

import React, { useId, useState, type ReactNode } from 'react';
import { motion, AnimatePresence, LayoutGroup, MotionConfig } from 'motion/react';
import { IoChevronDown } from 'react-icons/io5';
import { HugeiconsIcon } from '@hugeicons/react';
import { Cancel01Icon } from '@hugeicons/core-free-icons';

export interface User {
  id: number;
  name: string;
  img: string;
  active?: boolean;
}

type IconRenderer = (props?: Record<string, unknown>) => ReactNode;

export interface VoiceChatDisclosureProps {
  users?: User[];
  title?: string;
  ctaText?: string;
  helperText?: string;
  closeIcon?: IconRenderer;
  onJoinClick?: () => void;
  onUserClick?: (id: number) => void;
}

function voiceAvatarSvg(bg1: string, bg2: string, skin: string, hair: string, shirt: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${bg1}"/><stop offset="100%" stop-color="${bg2}"/></linearGradient></defs><rect width="96" height="96" fill="url(#g)"/><path d="M18 96c4-19 16-28 30-28s26 9 30 28z" fill="${shirt}"/><rect x="41" y="54" width="14" height="16" rx="6" fill="${skin}"/><circle cx="48" cy="40" r="18" fill="${skin}"/><path d="M29 38c0-13 8-22 19-22s19 9 19 22c-4-6-10-9-19-9s-15 3-19 9z" fill="${hair}"/><circle cx="42" cy="41" r="2.1" fill="#18181b"/><circle cx="54" cy="41" r="2.1" fill="#18181b"/><path d="M43 49q5 4 10 0" fill="none" stroke="#18181b" stroke-width="2" stroke-linecap="round"/></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const DEFAULT_VOICE_USERS: User[] = [
  {
    id: 1,
    name: 'Oğuz',
    img: voiceAvatarSvg('#fde68a', '#f59e0b', '#f2cba9', '#27272a', '#18181b'),
    active: true,
  },
  {
    id: 2,
    name: 'Ashish',
    img: voiceAvatarSvg('#bae6fd', '#38bdf8', '#c68b59', '#1e293b', '#0369a1'),
  },
  {
    id: 3,
    name: 'Mariana',
    img: voiceAvatarSvg('#fbcfe8', '#f472b6', '#f5d0b5', '#4c1d95', '#be185d'),
  },
  {
    id: 4,
    name: 'MDS',
    img: voiceAvatarSvg('#d4d4d8', '#71717a', '#e8b896', '#3f3f46', '#27272a'),
  },
  {
    id: 5,
    name: 'Ana',
    img: voiceAvatarSvg('#a7f3d0', '#10b981', '#f3cfb8', '#3f2d24', '#047857'),
  },
  {
    id: 6,
    name: 'Natko',
    img: voiceAvatarSvg('#ddd6fe', '#8b5cf6', '#d49c74', '#1f2937', '#5b21b6'),
    active: true,
  },
];

export const VoiceChatDisclosure: React.FC<VoiceChatDisclosureProps> = ({
  users = DEFAULT_VOICE_USERS,
  title = 'Voice Chat',
  ctaText = 'Join Now',
  helperText = 'Mic will be muted initially.',
  closeIcon = (props) => (
    <HugeiconsIcon icon={Cancel01Icon} size={20} strokeWidth={2} {...props} />
  ),
  onJoinClick,
  onUserClick,
}) => {
  const uid = useId();
  const [isOpen, setIsOpen] = useState(false);
  const bars = [0, 1, 2, 3];

  return (
    <MotionConfig
      reducedMotion="user"
      transition={{ type: 'spring', bounce: 0, visualDuration: 0.32 }}
    >
      <LayoutGroup id={uid}>
        <motion.div layout className="relative">
          <AnimatePresence mode="popLayout">
            {!isOpen && (
              <motion.div
                layout="position"
                className="absolute -top-4 -left-4 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-neutral-900 shadow-lg dark:bg-neutral-100"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <div className="flex items-center gap-[3px]">
                  {bars.map((i) => (
                    <motion.div
                      key={i}
                      className="w-[2.5px] rounded-full bg-white dark:bg-neutral-900"
                      initial={{ height: 6 }}
                      animate={{ height: [2, 16, 6] }}
                      transition={{
                        duration: 1,
                        repeat: Infinity,
                        delay: i * 0.15,
                      }}
                    />
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <motion.div
            layout
            onClick={() => !isOpen && setIsOpen(true)}
            role={!isOpen ? 'button' : undefined}
            tabIndex={!isOpen ? 0 : undefined}
            aria-expanded={isOpen}
            aria-label={!isOpen ? `Expand ${title}` : undefined}
            onKeyDown={(e) => {
              if (!isOpen && (e.key === 'Enter' || e.key === ' ')) {
                e.preventDefault();
                setIsOpen(true);
              }
            }}
            className="cursor-pointer overflow-hidden border border-neutral-200 bg-white shadow-xl dark:border-neutral-700 dark:bg-neutral-900"
            style={{
              width: isOpen ? 'min(320px, 100%)' : 280,
              height: isOpen ? 'auto' : 90,
              borderRadius: isOpen ? 32 : 44,
            }}
          >
            <AnimatePresence mode="popLayout" initial={false}>
              {!isOpen ? (
                <div className="flex h-[90px] items-center px-6">
                  <div className="flex -space-x-3">
                    {users.slice(0, 4).map((user, idx) => (
                      <motion.div
                        key={user.id}
                        layoutId={`avatar-${user.id}`}
                        style={{ zIndex: 10 - idx }}
                      >
                        <motion.img
                          layoutId={`avatar-img-${user.id}`}
                          src={user.img}
                          alt={user.name}
                          className="h-14 w-14 rounded-full border-4 border-white object-cover shadow-lg dark:border-neutral-900"
                        />
                      </motion.div>
                    ))}
                  </div>

                  <div className="ml-4 flex items-center gap-1 text-lg font-medium text-neutral-600 dark:text-neutral-400">
                    <span>+{Math.max(0, users.length - 4)}</span>
                    <IoChevronDown />
                  </div>
                </div>
              ) : (
                <motion.div layout className="flex cursor-default flex-col">
                  <div className="flex items-center justify-between border-b border-neutral-200 bg-neutral-100 px-4 py-3 sm:px-8 dark:border-neutral-700 dark:bg-neutral-800">
                    <div className="w-8" />
                    <h2 className="line-clamp-1 text-base font-semibold text-neutral-700 sm:text-lg dark:text-neutral-300">
                      {title}
                    </h2>
                    <button
                      type="button"
                      aria-label="Close voice chat"
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsOpen(false);
                      }}
                      className="cursor-pointer rounded-full bg-neutral-200 p-2 dark:bg-neutral-700"
                    >
                      {closeIcon({
                        className: 'size-4 text-neutral-600 sm:size-5 dark:text-neutral-300',
                      })}
                    </button>
                  </div>

                  <div className="grid grid-cols-4 gap-y-6 px-4 py-6 sm:gap-y-8 sm:px-6">
                    {users.map((user) => (
                      <motion.button
                        key={user.id}
                        type="button"
                        layoutId={`avatar-${user.id}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onUserClick?.(user.id);
                        }}
                        title={`Toggle speaking state for ${user.name}`}
                        className="relative flex cursor-pointer flex-col items-center gap-2 outline-none"
                      >
                        <div className="relative">
                          <motion.img
                            layoutId={`avatar-img-${user.id}`}
                            src={user.img}
                            alt={user.name}
                            className="h-11 w-11 rounded-full border border-neutral-200 object-cover shadow-md sm:h-[56px] sm:w-[56px] dark:border-neutral-700"
                          />

                          {user.active && (
                            <motion.div className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-white shadow-xl sm:-top-3 sm:-right-3 sm:h-8 sm:w-8 dark:bg-neutral-800">
                              <div className="flex items-center gap-[2px]">
                                {bars.map((i) => (
                                  <motion.div
                                    key={i}
                                    className="w-[1.5px] rounded-full bg-neutral-700 sm:w-[2px] dark:bg-neutral-300"
                                    animate={{ height: [2, 10, 6] }}
                                    transition={{
                                      duration: 1,
                                      repeat: Infinity,
                                      delay: i * 0.2,
                                    }}
                                  />
                                ))}
                              </div>
                            </motion.div>
                          )}
                        </div>

                        <span className="w-full truncate px-1 text-center text-[11px] font-semibold text-neutral-700 sm:text-sm dark:text-neutral-400">
                          {user.name}
                        </span>
                      </motion.button>
                    ))}
                  </div>

                  <div className="px-4 pb-6 sm:px-6">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onJoinClick?.();
                      }}
                      className="w-full cursor-pointer rounded-xl bg-neutral-900 py-2.5 text-base text-white transition active:scale-[0.98] sm:py-3 sm:text-lg dark:bg-neutral-100 dark:text-neutral-900"
                    >
                      {ctaText}
                    </button>
                    <p className="mt-3 text-center text-xs text-neutral-500 sm:mt-4 sm:text-sm dark:text-neutral-500">
                      {helperText}
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      </LayoutGroup>
    </MotionConfig>
  );
};
