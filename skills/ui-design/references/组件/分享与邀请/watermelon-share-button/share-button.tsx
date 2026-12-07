// 来源：https://ui.watermelon.sh/r/share-button.json | 许可证：MIT（WatermelonCorp/watermelon-platform）
// 移植说明：因 lucide-react v1.79 移除了 Github 与 Facebook 品牌图标，按约定改用 @tabler/icons-react 同名品牌图标（IconBrandGithub / IconBrandX / IconBrandFacebook）；补充可选 forceExpanded 属性供触屏或 Demo 锁定展开态检查，悬停错峰弹簧与单图标上浮交互完全照原作。

'use client';
import * as React from 'react';
import { Share2 } from 'lucide-react';
import {
  IconBrandFacebook,
  IconBrandGithub,
  IconBrandX,
} from '@tabler/icons-react';
import { cva, type VariantProps } from 'class-variance-authority';
import { type HTMLMotionProps, motion, AnimatePresence } from 'motion/react';

import { cn } from '@/lib/utils';

const buttonVariants = cva(
  "relative overflow-hidden cursor-pointer inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-all disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
  {
    variants: {
      size: {
        default: 'min-w-28 h-10 px-4 py-2',
        sm: 'min-w-24 h-9 rounded-md gap-1.5 px-3',
        md: 'min-w-28 h-10 px-4 py-2',
        lg: 'min-w-36 h-11 px-8',
      },
      icon: {
        suffix: 'pl-4',
        prefix: 'pr-4',
      },
    },
    defaultVariants: {
      size: 'default',
    },
  },
);

const iconSizeMap = {
  sm: 16,
  md: 20,
  lg: 24,
  default: 16,
};

type SharePlatform = 'github' | 'x' | 'facebook';

type ShareButtonProps = HTMLMotionProps<'button'> & {
  children: React.ReactNode;
  className?: string;
  onIconClick?: (platform: SharePlatform) => void;
  forceExpanded?: boolean;
} & VariantProps<typeof buttonVariants>;

function ShareButton({
  children,
  className,
  size,
  icon,
  onIconClick,
  forceExpanded = false,
  ...props
}: ShareButtonProps) {
  const [hovered, setHovered] = React.useState(false);
  const expanded = hovered || forceExpanded;
  const resolvedSize = (size ?? 'default') as keyof typeof iconSizeMap;

  return (
    <motion.button
      type="button"
      className={cn(
        'bg-primary text-primary-foreground hover:bg-primary/90',
        buttonVariants({ size, className, icon }),
      )}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      {...props}
    >
      <AnimatePresence initial={false} mode="wait">
        {!expanded ? (
          <motion.div
            key="content"
            initial={{ opacity: 1, y: 0 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -24 }}
            transition={{ duration: 0.3 }}
            className="absolute left-0 right-0 top-0 bottom-0 flex items-center justify-center gap-2"
          >
            {icon === 'prefix' && (
              <Share2
                className="size-4"
                size={iconSizeMap[resolvedSize]}
              />
            )}
            {children}
            {icon === 'suffix' && (
              <Share2
                className="size-4"
                size={iconSizeMap[resolvedSize]}
              />
            )}
          </motion.div>
        ) : (
          <motion.div
            key="icons"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ duration: 0.3 }}
            className="absolute left-0 right-0 top-0 bottom-0 flex items-center justify-center gap-2"
          >
            <ShareIconGroup size={size} onIconClick={onIconClick} />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.button>
  );
}

const shareIconGroupVariants = cva('flex items-center justify-center gap-3', {
  variants: {
    size: {
      default: 'text-[16px]',
      sm: 'text-[16px]',
      md: 'text-[20px]',
      lg: 'text-[24px]',
    },
  },
  defaultVariants: {
    size: 'default',
  },
});

type ShareIconGroupProps = HTMLMotionProps<'div'> & {
  className?: string;
  onIconClick?: (
    platform: SharePlatform,
    event: React.MouseEvent<HTMLDivElement>,
  ) => void;
} & VariantProps<typeof shareIconGroupVariants>;

function ShareIconGroup({
  size = 'default',
  className,
  onIconClick,
}: ShareIconGroupProps) {
  const resolvedSize = (size ?? 'default') as keyof typeof iconSizeMap;
  const iconSize = iconSizeMap[resolvedSize];

  const handleIconClick = React.useCallback(
    (
      platform: SharePlatform,
      event: React.MouseEvent<HTMLDivElement>,
    ) => {
      event.stopPropagation();
      onIconClick?.(platform, event);
    },
    [onIconClick],
  );

  return (
    <motion.div
      className={cn(shareIconGroupVariants({ size }), 'group', className)}
    >
      <motion.div
        role="button"
        aria-label="Share on GitHub"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0, duration: 0.5, type: 'spring', bounce: 0.4 }}
        whileHover={{
          y: -8,
          transition: { duration: 0.2, ease: 'easeOut' },
        }}
        className="group-hover:opacity-100 cursor-pointer py-3 rounded-lg box-border"
        onClick={(event) => handleIconClick('github', event)}
      >
        <IconBrandGithub
          size={iconSize}
          className="size-auto"
          style={{ width: iconSize, height: iconSize }}
        />
      </motion.div>
      <motion.div
        role="button"
        aria-label="Share on X"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.5, type: 'spring', bounce: 0.4 }}
        whileHover={{
          y: -8,
          transition: { duration: 0.2, ease: 'easeOut' },
        }}
        className="group-hover:opacity-100 cursor-pointer py-3 rounded-lg box-border"
        onClick={(event) => handleIconClick('x', event)}
      >
        <IconBrandX
          size={iconSize}
          className="size-auto"
          style={{ width: iconSize, height: iconSize }}
        />
      </motion.div>
      <motion.div
        role="button"
        aria-label="Share on Facebook"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.5, type: 'spring', bounce: 0.4 }}
        whileHover={{
          y: -8,
          transition: { duration: 0.2, ease: 'easeOut' },
        }}
        className="group-hover:opacity-100 cursor-pointer py-3 rounded-lg box-border"
        onClick={(event) => handleIconClick('facebook', event)}
      >
        <IconBrandFacebook
          size={iconSize}
          className="size-auto"
          style={{ width: iconSize, height: iconSize }}
        />
      </motion.div>
    </motion.div>
  );
}

export { ShareButton, type ShareButtonProps, type SharePlatform };
