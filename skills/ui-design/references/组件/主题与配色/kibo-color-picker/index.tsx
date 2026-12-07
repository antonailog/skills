// 来源：https://www.kibo-ui.com/components/color-picker（https://www.kibo-ui.com/r/color-picker.json）| 许可证：MIT（haydenbleasel/kibo）
// 移植改动：按本地 @/ui/* 路径调整导入；修正原作受控 value 同步与 2D 画布初始坐标/点击定位；不支持 EyeDropper 时温和降级不打 console.error；保留原作 Figma 风格可组合原语结构并补充实时色块预览与预设色快选

"use client";

import Color from "color";
import { CheckIcon, CopyIcon, PipetteIcon } from "lucide-react";
import { Slider } from "radix-ui";
import {
  type ComponentProps,
  createContext,
  type HTMLAttributes,
  memo,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Button } from "@/ui/button";
import { Input } from "@/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/select";
import { cn } from "@/lib/utils";

type ColorPickerContextValue = {
  hue: number;
  saturation: number;
  lightness: number;
  alpha: number;
  mode: string;
  setHue: (hue: number) => void;
  setSaturation: (saturation: number) => void;
  setLightness: (lightness: number) => void;
  setAlpha: (alpha: number) => void;
  setMode: (mode: string) => void;
  syncSelectionVersion: number;
  bumpSelectionSync: () => void;
};

const ColorPickerContext = createContext<ColorPickerContextValue | undefined>(
  undefined
);

export const useColorPicker = () => {
  const context = useContext(ColorPickerContext);

  if (!context) {
    throw new Error("useColorPicker must be used within a ColorPickerProvider");
  }

  return context;
};

export type ColorPickerProps = Omit<HTMLAttributes<HTMLDivElement>, "onChange"> & {
  value?: Parameters<typeof Color>[0];
  defaultValue?: Parameters<typeof Color>[0];
  onChange?: (value: [number, number, number, number]) => void;
};

export const ColorPicker = ({
  value,
  defaultValue = "#000000",
  onChange,
  className,
  ...props
}: ColorPickerProps) => {
  const initialColor = useMemo(() => {
    try {
      return Color(value ?? defaultValue);
    } catch {
      return Color("#000000");
    }
  }, [value, defaultValue]);

  const [hue, setHue] = useState(() => initialColor.hue() || 0);
  const [saturation, setSaturation] = useState(() =>
    Number.isFinite(initialColor.saturationl())
      ? initialColor.saturationl()
      : 100
  );
  const [lightness, setLightness] = useState(() =>
    Number.isFinite(initialColor.lightness()) ? initialColor.lightness() : 50
  );
  const [alpha, setAlpha] = useState(() =>
    Math.round((initialColor.alpha() ?? 1) * 100)
  );
  const [mode, setMode] = useState("hex");
  const [syncSelectionVersion, setSyncSelectionVersion] = useState(0);

  const bumpSelectionSync = useCallback(() => {
    setSyncSelectionVersion((v) => v + 1);
  }, []);

  // Update color when controlled value changes
  useEffect(() => {
    if (value !== undefined) {
      try {
        const parsed = Color(value);
        setHue(parsed.hue() || 0);
        setSaturation(parsed.saturationl());
        setLightness(parsed.lightness());
        setAlpha(Math.round(parsed.alpha() * 100));
        setSyncSelectionVersion((v) => v + 1);
      } catch {
        // Ignore invalid controlled values
      }
    }
  }, [value]);

  // Notify parent of changes
  useEffect(() => {
    if (onChange) {
      const color = Color.hsl(hue, saturation, lightness).alpha(alpha / 100);
      const rgba = color.rgb().array();

      onChange([
        Math.round(rgba[0] ?? 0),
        Math.round(rgba[1] ?? 0),
        Math.round(rgba[2] ?? 0),
        alpha / 100,
      ]);
    }
  }, [hue, saturation, lightness, alpha, onChange]);

  return (
    <ColorPickerContext.Provider
      value={{
        hue,
        saturation,
        lightness,
        alpha,
        mode,
        setHue,
        setSaturation,
        setLightness,
        setAlpha,
        setMode,
        syncSelectionVersion,
        bumpSelectionSync,
      }}
    >
      <div
        className={cn("flex size-full flex-col gap-4", className)}
        {...props}
      />
    </ColorPickerContext.Provider>
  );
};

function hslToCanvasPos(saturation: number, lightness: number): [number, number] {
  const x = Math.max(0, Math.min(1, saturation / 100));
  const topLightness = x < 0.01 ? 100 : 50 + 50 * (1 - x);
  const y =
    topLightness <= 0
      ? 1
      : Math.max(0, Math.min(1, 1 - lightness / topLightness));
  return [x, y];
}

export type ColorPickerSelectionProps = HTMLAttributes<HTMLDivElement>;

export const ColorPickerSelection = memo(
  ({ className, ...props }: ColorPickerSelectionProps) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const [isDragging, setIsDragging] = useState(false);
    const {
      hue,
      saturation,
      lightness,
      setSaturation,
      setLightness,
      syncSelectionVersion,
    } = useColorPicker();

    const [initialX, initialY] = hslToCanvasPos(saturation, lightness);
    const [positionX, setPositionX] = useState(initialX);
    const [positionY, setPositionY] = useState(initialY);

    useEffect(() => {
      if (isDragging) return;
      const [nextX, nextY] = hslToCanvasPos(saturation, lightness);
      setPositionX(nextX);
      setPositionY(nextY);
      // Only re-sync when external value / eyedropper / preset bumps version
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [syncSelectionVersion]);

    const backgroundGradient = useMemo(() => {
      return `linear-gradient(0deg, rgba(0,0,0,1), rgba(0,0,0,0)),
            linear-gradient(90deg, rgba(255,255,255,1), rgba(255,255,255,0)),
            hsl(${hue}, 100%, 50%)`;
    }, [hue]);

    const updateFromClient = useCallback(
      (clientX: number, clientY: number) => {
        if (!containerRef.current) return;
        const rect = containerRef.current.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;

        const x = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
        const y = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
        setPositionX(x);
        setPositionY(y);
        setSaturation(x * 100);
        const topLightness = x < 0.01 ? 100 : 50 + 50 * (1 - x);
        const nextLightness = topLightness * (1 - y);
        setLightness(nextLightness);
      },
      [setSaturation, setLightness]
    );

    const handlePointerMove = useCallback(
      (event: PointerEvent) => {
        if (!isDragging) return;
        updateFromClient(event.clientX, event.clientY);
      },
      [isDragging, updateFromClient]
    );

    useEffect(() => {
      const handlePointerUp = () => setIsDragging(false);

      if (isDragging) {
        window.addEventListener("pointermove", handlePointerMove);
        window.addEventListener("pointerup", handlePointerUp);
      }

      return () => {
        window.removeEventListener("pointermove", handlePointerMove);
        window.removeEventListener("pointerup", handlePointerUp);
      };
    }, [isDragging, handlePointerMove]);

    return (
      <div
        className={cn(
          "relative size-full cursor-crosshair touch-none rounded select-none",
          className
        )}
        onPointerDown={(e) => {
          e.preventDefault();
          setIsDragging(true);
          updateFromClient(e.clientX, e.clientY);
        }}
        ref={containerRef}
        style={{
          background: backgroundGradient,
        }}
        {...props}
      >
        <div
          className="-translate-x-1/2 -translate-y-1/2 pointer-events-none absolute h-4 w-4 rounded-full border-2 border-white"
          style={{
            left: `${positionX * 100}%`,
            top: `${positionY * 100}%`,
            boxShadow: "0 0 0 1px rgba(0,0,0,0.5)",
          }}
        />
      </div>
    );
  }
);

ColorPickerSelection.displayName = "ColorPickerSelection";

export type ColorPickerHueProps = ComponentProps<typeof Slider.Root>;

export const ColorPickerHue = ({
  className,
  ...props
}: ColorPickerHueProps) => {
  const { hue, setHue } = useColorPicker();

  return (
    <Slider.Root
      aria-label="Hue"
      className={cn("relative flex h-4 w-full touch-none items-center", className)}
      max={360}
      onValueChange={([nextHue]) => setHue(nextHue)}
      step={1}
      value={[hue]}
      {...props}
    >
      <Slider.Track className="relative my-0.5 h-3 w-full grow rounded-full bg-[linear-gradient(90deg,#FF0000,#FFFF00,#00FF00,#00FFFF,#0000FF,#FF00FF,#FF0000)]">
        <Slider.Range className="absolute h-full" />
      </Slider.Track>
      <Slider.Thumb className="block h-4 w-4 cursor-pointer rounded-full border border-primary/50 bg-background shadow transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50" />
    </Slider.Root>
  );
};

export type ColorPickerAlphaProps = ComponentProps<typeof Slider.Root>;

export const ColorPickerAlpha = ({
  className,
  ...props
}: ColorPickerAlphaProps) => {
  const { alpha, setAlpha } = useColorPicker();

  return (
    <Slider.Root
      aria-label="Alpha"
      className={cn("relative flex h-4 w-full touch-none items-center", className)}
      max={100}
      onValueChange={([nextAlpha]) => setAlpha(nextAlpha)}
      step={1}
      value={[alpha]}
      {...props}
    >
      <Slider.Track className="relative my-0.5 h-3 w-full grow rounded-full bg-[url('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAMUlEQVQ4T2NkYGAQYcAP3uCTZhw1gGGYhAGBZIA/nYDCgBDAm9BGDWAAJyRCgLaBCAAgXwixzAS0pgAAAABJRU5ErkJggg==')] bg-center bg-repeat-x dark:bg-[url('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAALklEQVR4nGP8+vWrCAMewM3N/QafPBM+SWLAqAGDwQBGQgoIpZOB98KoAVQwAADxzQcSVIRCfQAAAABJRU5ErkJggg==')]">
        <div className="absolute inset-0 rounded-full bg-gradient-to-r from-transparent to-black/50 dark:to-white/50" />
        <Slider.Range className="absolute h-full rounded-full bg-transparent" />
      </Slider.Track>
      <Slider.Thumb className="block h-4 w-4 cursor-pointer rounded-full border border-primary/50 bg-background shadow transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50" />
    </Slider.Root>
  );
};

export type ColorPickerEyeDropperProps = ComponentProps<typeof Button>;

export const ColorPickerEyeDropper = ({
  className,
  ...props
}: ColorPickerEyeDropperProps) => {
  const { setHue, setSaturation, setLightness, setAlpha, bumpSelectionSync } =
    useColorPicker();
  const [supported, setSupported] = useState(true);

  useEffect(() => {
    setSupported(typeof window !== "undefined" && "EyeDropper" in window);
  }, []);

  const handleEyeDropper = async () => {
    if (typeof window === "undefined" || !("EyeDropper" in window)) {
      return;
    }
    try {
      const EyeDropperCtor = (
        window as unknown as {
          EyeDropper: new () => { open: () => Promise<{ sRGBHex: string }> };
        }
      ).EyeDropper;
      const eyeDropper = new EyeDropperCtor();
      const result = await eyeDropper.open();
      const color = Color(result.sRGBHex);
      const [h, s, l] = color.hsl().array();

      setHue(h ?? 0);
      setSaturation(s ?? 0);
      setLightness(l ?? 50);
      setAlpha(100);
      bumpSelectionSync();
    } catch {
      // User cancelled EyeDropper or API unavailable
    }
  };

  return (
    <Button
      aria-label="Pick color from screen"
      className={cn("shrink-0 text-muted-foreground", className)}
      disabled={!supported}
      onClick={handleEyeDropper}
      size="icon"
      title={supported ? "屏幕吸管取色" : "当前浏览器不支持 EyeDropper API"}
      type="button"
      variant="outline"
      {...props}
    >
      <PipetteIcon size={16} />
    </Button>
  );
};

export type ColorPickerOutputProps = ComponentProps<typeof SelectTrigger>;

const formats = ["hex", "rgb", "css", "hsl"];

export const ColorPickerOutput = ({
  className,
  ...props
}: ColorPickerOutputProps) => {
  const { mode, setMode } = useColorPicker();

  return (
    <Select onValueChange={setMode} value={mode}>
      <SelectTrigger
        aria-label="Color output format"
        className={cn("h-8 w-20 shrink-0 text-xs", className)}
        {...props}
      >
        <SelectValue placeholder="Mode" />
      </SelectTrigger>
      <SelectContent position="popper">
        {formats.map((format) => (
          <SelectItem className="text-xs" key={format} value={format}>
            {format.toUpperCase()}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

type PercentageInputProps = ComponentProps<typeof Input>;

const PercentageInput = ({ className, ...props }: PercentageInputProps) => {
  return (
    <div className="relative shrink-0">
      <Input
        aria-label="Alpha percentage"
        readOnly
        type="text"
        {...props}
        className={cn(
          "h-8 w-[3.85rem] rounded-l-none bg-secondary pl-2 pr-5 text-xs tabular-nums shadow-none",
          className
        )}
      />
      <span className="-translate-y-1/2 pointer-events-none absolute top-1/2 right-2 text-muted-foreground text-xs">
        %
      </span>
    </div>
  );
};

export type ColorPickerFormatProps = HTMLAttributes<HTMLDivElement>;

export const ColorPickerFormat = ({
  className,
  ...props
}: ColorPickerFormatProps) => {
  const { hue, saturation, lightness, alpha, mode } = useColorPicker();
  const color = Color.hsl(hue, saturation, lightness).alpha(alpha / 100);

  if (mode === "hex") {
    const hex = color.hex();

    return (
      <div
        className={cn(
          "-space-x-px relative flex w-full items-center rounded-md shadow-sm",
          className
        )}
        {...props}
      >
        <Input
          aria-label="HEX color"
          className="h-8 rounded-r-none bg-secondary px-2 font-mono text-xs shadow-none"
          readOnly
          type="text"
          value={hex}
        />
        <PercentageInput value={alpha} />
      </div>
    );
  }

  if (mode === "rgb") {
    const rgb = color
      .rgb()
      .array()
      .map((value) => Math.round(value));

    return (
      <div
        className={cn(
          "-space-x-px flex w-full items-center rounded-md shadow-sm",
          className
        )}
        {...props}
      >
        {rgb.map((value, index) => (
          <Input
            aria-label={["Red", "Green", "Blue"][index]}
            className={cn(
              "h-8 min-w-0 rounded-r-none bg-secondary px-2 text-xs tabular-nums shadow-none",
              index > 0 && "rounded-l-none"
            )}
            key={index}
            readOnly
            type="text"
            value={value}
          />
        ))}
        <PercentageInput value={alpha} />
      </div>
    );
  }

  if (mode === "css") {
    const rgb = color
      .rgb()
      .array()
      .map((value) => Math.round(value));

    return (
      <div className={cn("w-full rounded-md shadow-sm", className)} {...props}>
        <Input
          aria-label="CSS rgba color"
          className="h-8 w-full bg-secondary px-2 font-mono text-xs shadow-none"
          readOnly
          type="text"
          value={`rgba(${rgb.join(", ")}, ${alpha}%)`}
        />
      </div>
    );
  }

  if (mode === "hsl") {
    const hsl = color
      .hsl()
      .array()
      .map((value) => Math.round(value));

    return (
      <div
        className={cn(
          "-space-x-px flex w-full items-center rounded-md shadow-sm",
          className
        )}
        {...props}
      >
        {hsl.map((value, index) => (
          <Input
            aria-label={["Hue", "Saturation", "Lightness"][index]}
            className={cn(
              "h-8 min-w-0 rounded-r-none bg-secondary px-2 text-xs tabular-nums shadow-none",
              index > 0 && "rounded-l-none"
            )}
            key={index}
            readOnly
            type="text"
            value={value}
          />
        ))}
        <PercentageInput value={alpha} />
      </div>
    );
  }

  return null;
};

const QUICK_SWATCHES = [
  "#6366F1",
  "#EC4899",
  "#10B981",
  "#F59E0B",
  "#0EA5E9",
  "#18181B",
];

export default function KiboColorPickerDemo() {
  const [controlledValue, setControlledValue] = useState<string | undefined>(
    undefined
  );
  const [rgba, setRgba] = useState<[number, number, number, number]>([
    99, 102, 241, 1,
  ]);
  const [copied, setCopied] = useState(false);

  const handleChange = useCallback((next: [number, number, number, number]) => {
    setRgba(next);
  }, []);

  const cssColor = `rgba(${rgba[0]}, ${rgba[1]}, ${rgba[2]}, ${rgba[3]})`;
  const hexColor = useMemo(() => {
    try {
      return Color.rgb(rgba[0], rgba[1], rgba[2]).hex();
    } catch {
      return "#6366F1";
    }
  }, [rgba]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(
        rgba[3] < 1 ? cssColor : hexColor
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <ColorPicker
        className="w-full max-w-sm rounded-md border bg-background p-4 shadow-sm"
        defaultValue="#6366F1"
        onChange={handleChange}
        value={controlledValue}
      >
        <ColorPickerSelection className="h-44" />
        <div className="flex items-center gap-4">
          <ColorPickerEyeDropper />
          <div className="grid w-full gap-1">
            <ColorPickerHue />
            <ColorPickerAlpha />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <ColorPickerOutput />
          <ColorPickerFormat />
        </div>
      </ColorPicker>

      {/* Live readout & quick swatch presets */}
      <div className="flex w-full max-w-sm items-center justify-between gap-3 rounded-md border bg-background px-3 py-2 shadow-xs">
        <div className="flex items-center gap-2.5">
          <div
            className="relative h-7 w-7 shrink-0 overflow-hidden rounded border bg-[url('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAMUlEQVQ4T2NkYGAQYcAP3uCTZhw1gGGYhAGBZIA/nYDCgBDAm9BGDWAAJyRCgLaBCAAgXwixzAS0pgAAAABJRU5ErkJggg==')]"
          >
            <div className="size-full" style={{ backgroundColor: cssColor }} />
          </div>
          <div className="flex flex-col">
            <span className="font-mono text-xs font-medium leading-tight">
              {hexColor}
            </span>
            <span className="text-[11px] text-muted-foreground tabular-nums leading-tight">
              α {Math.round(rgba[3] * 100)}%
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {QUICK_SWATCHES.map((swatch) => (
            <button
              key={swatch}
              aria-label={`Select preset ${swatch}`}
              className="h-5 w-5 cursor-pointer rounded-full border border-black/15 transition-transform hover:scale-110 dark:border-white/20"
              onClick={() => {
                setControlledValue(swatch);
                // Release back to uncontrolled on next tick so dragging remains fluid
                requestAnimationFrame(() => setControlledValue(undefined));
              }}
              style={{ backgroundColor: swatch }}
              type="button"
            />
          ))}
          <Button
            aria-label="Copy color"
            className="ml-1 h-7 w-7 shrink-0"
            onClick={handleCopy}
            size="icon"
            type="button"
            variant="ghost"
          >
            {copied ? (
              <CheckIcon className="size-3.5 text-emerald-500" />
            ) : (
              <CopyIcon className="size-3.5" />
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
