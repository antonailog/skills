// https://ui.watermelon.sh/animated-components/card-split-accordian | MIT
import React, { useState, type FC } from "react"
import { motion, MotionConfig, type Transition } from "motion/react"
import { ChevronDown, Layers, Send } from "lucide-react"
import { HiCursorArrowRipple } from "react-icons/hi2"
import { IoIosTimer } from "react-icons/io"
import { PiHandTap } from "react-icons/pi"
import useMeasure from "react-use-measure"

export interface AccordionItemData {
  id: number
  title: string
  icon: React.ReactNode
  content: string
}

interface AccordionItemProps {
  item: AccordionItemData
  setOpenId: (id: number | null) => void
  index: number
  total: number
  openIndex: number
}

export interface CardSplitAccordionProps {
  items?: AccordionItemData[]
  defaultOpenId?: number | null
}

const springTransition: Transition = {
  type: "spring",
  stiffness: 600,
  damping: 50,
  mass: 1,
}

export const DEFAULT_ITEMS: AccordionItemData[] = [
  {
    id: 1,
    title: "What is Interaction Design?",
    icon: <HiCursorArrowRipple className="size-4 -rotate-10 md:size-5" />,
    content:
      "Interaction design focuses on creating engaging interfaces with well-thought-out behaviors and actions.",
  },
  {
    id: 2,
    title: "Principles & Patterns",
    icon: <Layers className="size-5 md:size-6" />,
    content:
      "Fundamental guidelines and repeated solutions that ensure consistency and usability in design.",
  },
  {
    id: 3,
    title: "Usability & Accessibility",
    icon: <PiHandTap className="size-5 -rotate-20 md:size-6" />,
    content:
      "Designing experiences that are easy to use and accessible to people of all abilities.",
  },
  {
    id: 4,
    title: "Prototyping & Testing",
    icon: <Send className="size-5 md:size-6" />,
    content:
      "Rapid experimentation and validation of ideas through prototypes and real user testing.",
  },
  {
    id: 5,
    title: "UX Optimisation",
    icon: <IoIosTimer className="size-5 md:size-6" />,
    content:
      "Improving user experience by analyzing behavior and refining interactions over time.",
  },
]

const AccordionItem: FC<AccordionItemProps> = ({
  item,
  setOpenId,
  index,
  total,
  openIndex,
}) => {
  const [ref, bounds] = useMeasure()
  const hasOpen = openIndex !== -1
  const isOpen = hasOpen && index === openIndex

  const isFirst = index === 0
  const isLast = index === total - 1

  const isBeforeOpen = hasOpen && index === openIndex - 1
  const isAfterOpen = hasOpen && index === openIndex + 1

  const isAlone = (isAfterOpen && isLast) || (isBeforeOpen && isFirst)

  const BORDER_WIDTH = "1px"
  const BORDER_STYLE = "solid"
  const borderTopWidth =
    isFirst || isAfterOpen || isOpen ? BORDER_WIDTH : "0px"
  const borderBottomWidth =
    isLast || isBeforeOpen || isOpen ? BORDER_WIDTH : "0px"
  const borderLeftWidth = BORDER_WIDTH
  const borderRightWidth = BORDER_WIDTH

  let borderTopLeftRadius = 0
  let borderTopRightRadius = 0
  let borderBottomLeftRadius = 0
  let borderBottomRightRadius = 0

  if (isOpen || isAlone) {
    borderTopLeftRadius = 20
    borderTopRightRadius = 20
    borderBottomLeftRadius = 20
    borderBottomRightRadius = 20
  } else if (isBeforeOpen) {
    borderBottomLeftRadius = 20
    borderBottomRightRadius = 20
  } else if (isAfterOpen) {
    borderTopLeftRadius = 20
    borderTopRightRadius = 20
  } else if (isFirst) {
    borderTopLeftRadius = 20
    borderTopRightRadius = 20
  } else if (isLast) {
    borderBottomLeftRadius = 20
    borderBottomRightRadius = 20
  }

  return (
    <motion.li layout>
      <motion.div
        animate={{
          borderTopLeftRadius,
          borderTopRightRadius,
          borderBottomLeftRadius,
          borderBottomRightRadius,
        }}
        className="overflow-hidden border-solid border-zinc-200 bg-zinc-50 will-change-transform dark:border-zinc-800 dark:bg-zinc-900"
        style={{
          borderTopWidth,
          borderBottomWidth,
          borderLeftWidth,
          borderRightWidth,
          borderStyle: BORDER_STYLE,
          marginBlock: isOpen ? "10px" : "0px",
        }}
      >
        <button
          type="button"
          aria-expanded={isOpen}
          onClick={() => setOpenId(isOpen ? null : item.id)}
          className="flex w-full cursor-pointer items-center justify-between px-3.5 py-3 text-left"
        >
          <div className="flex items-center gap-3 text-[#272729] dark:text-zinc-100">
            <span className="flex size-6 shrink-0 items-center justify-center">
              {item.icon}
            </span>

            <span className="text-sm font-bold text-[#272729] md:text-[17px] dark:text-zinc-100">
              {item.title}
            </span>
          </div>

          <motion.div animate={{ rotate: isOpen ? 180 : 0 }}>
            <ChevronDown className="size-5 text-neutral-400 md:size-6 dark:text-zinc-500" />
          </motion.div>
        </button>

        <motion.div
          initial={false}
          animate={{
            height: isOpen ? bounds.height : 0,
            opacity: isOpen ? 1 : 0,
          }}
          className="overflow-hidden will-change-transform"
        >
          <div ref={ref}>
            <div className="px-5 pb-4 text-xs leading-relaxed font-medium text-[#545359] md:text-[15px] dark:text-zinc-400">
              {item.content}
            </div>
          </div>
        </motion.div>
      </motion.div>
    </motion.li>
  )
}

export const AccordionApp: FC<CardSplitAccordionProps> = ({
  items,
  defaultOpenId = null,
}) => {
  const defaultItems = items ?? DEFAULT_ITEMS
  const [openId, setOpenId] = useState<number | null>(defaultOpenId)

  const openIndex = defaultItems.findIndex((item) => item.id === openId)

  return (
    <MotionConfig transition={springTransition}>
      <div className="flex w-full flex-col items-center justify-center py-2 transition-colors duration-500">
        <ul className="w-full max-w-[400px]">
          {defaultItems.map((item, index) => (
            <AccordionItem
              key={item.id}
              item={item}
              setOpenId={setOpenId}
              index={index}
              total={defaultItems.length}
              openIndex={openIndex}
            />
          ))}
        </ul>
      </div>
    </MotionConfig>
  )
}
