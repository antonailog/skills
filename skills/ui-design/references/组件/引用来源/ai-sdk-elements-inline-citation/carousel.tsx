"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

type CarouselEvent = "select";
type CarouselListener = () => void;

export interface CarouselApi {
  scrollPrev: () => void;
  scrollNext: () => void;
  scrollTo: (index: number) => void;
  selectedScrollSnap: () => number;
  scrollSnapList: () => number[];
  canScrollPrev: () => boolean;
  canScrollNext: () => boolean;
  on: (event: CarouselEvent, cb: CarouselListener) => void;
  off: (event: CarouselEvent, cb: CarouselListener) => void;
}

interface CarouselContextValue {
  index: number;
  setSlideCount: (count: number) => void;
}

const CarouselContext = React.createContext<CarouselContextValue | null>(null);

export interface CarouselProps extends React.ComponentProps<"div"> {
  setApi?: (api: CarouselApi) => void;
}

export function Carousel({
  setApi,
  className,
  children,
  ...props
}: CarouselProps) {
  const [index, setIndex] = React.useState(0);
  const indexRef = React.useRef(0);
  const countRef = React.useRef(0);
  const listenersRef = React.useRef<Set<CarouselListener>>(new Set());

  const notify = React.useCallback(() => {
    for (const cb of listenersRef.current) {
      cb();
    }
  }, []);

  const updateIndex = React.useCallback(
    (next: number) => {
      const max = Math.max(0, countRef.current - 1);
      const clamped = Math.min(Math.max(0, next), max);
      if (clamped !== indexRef.current) {
        indexRef.current = clamped;
        setIndex(clamped);
        notify();
      }
    },
    [notify],
  );

  const setSlideCount = React.useCallback(
    (count: number) => {
      if (countRef.current !== count) {
        countRef.current = count;
        if (indexRef.current >= count && count > 0) {
          indexRef.current = count - 1;
          setIndex(count - 1);
        }
        notify();
      }
    },
    [notify],
  );

  const api = React.useMemo<CarouselApi>(
    () => ({
      scrollPrev: () => updateIndex(indexRef.current - 1),
      scrollNext: () => updateIndex(indexRef.current + 1),
      scrollTo: (i: number) => updateIndex(i),
      selectedScrollSnap: () => indexRef.current,
      scrollSnapList: () =>
        Array.from({ length: countRef.current }, (_, i) => i),
      canScrollPrev: () => indexRef.current > 0,
      canScrollNext: () => indexRef.current < countRef.current - 1,
      on: (_event, cb) => {
        listenersRef.current.add(cb);
      },
      off: (_event, cb) => {
        listenersRef.current.delete(cb);
      },
    }),
    [updateIndex],
  );

  React.useEffect(() => {
    setApi?.(api);
  }, [api, setApi]);

  const ctx = React.useMemo(
    () => ({ index, setSlideCount }),
    [index, setSlideCount],
  );

  return (
    <CarouselContext.Provider value={ctx}>
      <div
        role="region"
        aria-roledescription="carousel"
        className={cn("relative", className)}
        {...props}
      >
        {children}
      </div>
    </CarouselContext.Provider>
  );
}

export function CarouselContent({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  const ctx = React.useContext(CarouselContext);
  const count = React.Children.count(children);

  React.useEffect(() => {
    ctx?.setSlideCount(count);
  }, [ctx, count]);

  const index = ctx?.index ?? 0;

  return (
    <div className="overflow-hidden">
      <div
        className={cn(
          "-ml-4 flex transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none",
          className,
        )}
        style={{ transform: `translateX(-${index * 100}%)` }}
        {...props}
      >
        {children}
      </div>
    </div>
  );
}

export function CarouselItem({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      role="group"
      aria-roledescription="slide"
      className={cn("min-w-0 shrink-0 grow-0 basis-full pl-4", className)}
      {...props}
    />
  );
}
