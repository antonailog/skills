// 来源：https://ui.watermelon.sh/animated-components/show-qr | 许可证：MIT（WatermelonCorp/watermelon-platform）
// 移植说明：完整保留原作 MotionConfig 弹簧展开/收回、react-use-measure 高度测量、QRCodeSVG 与逐字符弹簧变形 Copy→Copied 动效；为剪贴板写入增加异常捕获避免非 HTTPS 环境未处理拒绝。

'use client';

import { X, Link } from 'lucide-react';
import { IoQrCodeOutline } from 'react-icons/io5';
import {
  AnimatePresence,
  motion,
  MotionConfig,
  type Transition,
} from 'motion/react';
import { useEffect, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import useMeasure from 'react-use-measure';

export interface ShowQrProps {
  value: string;
  buttonLabel?: string;
  onCopy?: () => void;
}

export const ShowQr = ({
  value,
  buttonLabel = 'Show QR Code',
  onCopy,
}: ShowQrProps) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  const [ref, bounds] = useMeasure();

  useEffect(() => {
    if (isCopied) {
      const t = setTimeout(() => setIsCopied(false), 2000);
      return () => clearTimeout(t);
    }
  }, [isCopied]);

  const springConfig: Transition = {
    type: 'spring',
    bounce: 0.25,
    visualDuration: 0.35,
  };

  const collapsedTransition: Transition = {
    type: 'spring',
    bounce: 0.15,
    visualDuration: 0.35,
  };

  const handleCopy = () => {
    navigator.clipboard?.writeText(value).catch(() => {});
    setIsCopied(true);
    onCopy?.();
  };

  return (
    <div className="flex w-full items-center justify-center overflow-hidden">
      <MotionConfig
        transition={isExpanded ? springConfig : collapsedTransition}
      >
        <motion.div
          initial={{
            width: 180,
          }}
          animate={{
            width: isExpanded ? 250 : 180,
            height: isExpanded ? bounds.height || 'auto' : 48,
          }}
          className="overflow-hidden rounded-[32px] bg-[#F4F4F9] dark:bg-[#1C1C1E]"
        >
          <div ref={ref} className="">
            <AnimatePresence mode="popLayout" initial={false}>
              {!isExpanded ? (
                <motion.div
                  key="collapsed"
                  role="button"
                  tabIndex={0}
                  className="flex cursor-pointer items-center justify-center gap-1 whitespace-nowrap px-4 py-3 font-medium text-neutral-900 dark:text-white"
                  onClick={() => setIsExpanded(true)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setIsExpanded(true);
                    }
                  }}
                  initial={{ opacity: 0, filter: 'blur(4px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, filter: 'blur(4px)' }}
                >
                  <IoQrCodeOutline className="size-6 shrink-0" />
                  <span>{buttonLabel}</span>
                </motion.div>
              ) : (
                <motion.div
                  key="expanded"
                  className="flex flex-col items-center gap-2 p-4 text-neutral-900 dark:text-white"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{
                    opacity: 0,
                    transition: {
                      duration: 0.2,
                      ease: 'easeOut',
                    },
                  }}
                >
                  <motion.div
                    className="flex h-[220px] w-[220px] items-center justify-center rounded-3xl border border-gray-200 bg-white p-4 dark:border-white/10 dark:bg-[#0B0B0E]"
                    initial={{ opacity: 0, y: 60, scale: 1.2 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                  >
                    <QRCodeSVG
                      value={value}
                      size={200}
                      level="H"
                      fgColor="currentColor"
                      bgColor="transparent"
                      className="h-full w-full text-black dark:text-white"
                    />
                  </motion.div>

                  <div className="flex w-full items-center gap-2">
                    <motion.div
                      role="button"
                      tabIndex={0}
                      className="flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-full border border-gray-200 bg-white p-2 text-lg font-medium dark:border-white/10 dark:bg-neutral-950"
                      onClick={handleCopy}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleCopy();
                        }
                      }}
                      layout
                    >
                      <motion.div layout>
                        <Link />
                      </motion.div>
                      <AnimatedText
                        from="Copy"
                        to="Copied"
                        isCopied={isCopied}
                      />
                      <motion.span layout>Link</motion.span>
                    </motion.div>

                    <div
                      role="button"
                      tabIndex={0}
                      aria-label="Close QR code"
                      className="flex cursor-pointer items-center justify-center rounded-full border border-gray-200 bg-white p-2 dark:border-white/10 dark:bg-neutral-950"
                      onClick={() => {
                        setIsExpanded(false);
                        setIsCopied(false);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setIsExpanded(false);
                          setIsCopied(false);
                        }
                      }}
                    >
                      <X />
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </MotionConfig>
    </div>
  );
};

const AnimatedText = ({
  from,
  to,
  isCopied,
}: {
  from: string;
  to: string;
  isCopied: boolean;
}) => {
  const activeText = isCopied ? to : from;

  return (
    <div className="flex text-lg tracking-tight will-change-transform">
      <AnimatePresence mode="popLayout" initial={false}>
        {activeText.split('').map((char, index) => {
          const displayChar = char === ' ' ? '\u00A0' : char;

          return (
            <motion.span
              key={char + index}
              layout
              initial={{ opacity: 0, y: 5, scale: 0.7 }}
              animate={{
                opacity: 1,
                y: 0,
                scale: 1,
                transition: {
                  type: 'spring',
                  stiffness: 200,
                  damping: 20,
                  delay: 0.03 * index,
                },
              }}
              exit={{ opacity: 0, y: -5, scale: 0.7 }}
            >
              {displayChar}
            </motion.span>
          );
        })}
      </AnimatePresence>
    </div>
  );
};
