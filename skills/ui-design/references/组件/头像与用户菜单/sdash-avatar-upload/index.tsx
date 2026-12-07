// 来源：https://shadcndashboard.dev/components/avatar （shadcndashboard/shadcndashboard · avatar-10） · 许可证：MIT（shadcndashboard/shadcndashboard LICENSE）
// 移植：完整保留原作 97 行结构、相机悬停蒙层、2MB 与 MIME 校验、ObjectURL 释放与移除回退首字母交互；默认预览图改为内置离线 SVG 肖像（零外链失效），底部附轻量快捷测试按钮便于一键体验换图与两类校验报错态。
"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { Camera, Trash2, Upload } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/ui/avatar";
import { Button } from "@/ui/button";

const MAX_SIZE_MB = 2;

function sampleAvatarSvg(bg1: string, bg2: string, skin: string, hair: string, shirt: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${bg1}"/><stop offset="100%" stop-color="${bg2}"/></linearGradient></defs><rect width="120" height="120" fill="url(#g)"/><path d="M22 120c5-24 20-35 38-35s33 11 38 35z" fill="${shirt}"/><rect x="51" y="68" width="18" height="20" rx="8" fill="${skin}"/><circle cx="60" cy="50" r="23" fill="${skin}"/><path d="M36 47c0-16 11-27 24-27s24 11 24 27c-5-8-13-11-24-11s-19 3-24 11z" fill="${hair}"/><circle cx="52" cy="51" r="2.6" fill="#18181b"/><circle cx="68" cy="51" r="2.6" fill="#18181b"/><path d="M54 61q6 5 12 0" fill="none" stroke="#18181b" stroke-width="2.4" stroke-linecap="round"/></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const INITIAL_PHOTO = sampleAvatarSvg("#dbeafe", "#a5b4fc", "#f3cfb8", "#1e293b", "#3b82f6");
const ALT_PHOTO = sampleAvatarSvg("#d1fae5", "#6ee7b7", "#e8b896", "#3f2d24", "#059669");

const AvatarDemo = () => {
  const [preview, setPreview] = useState<string | null>(INITIAL_PHOTO);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const objectUrl = useRef<string | null>(null);

  // Release the blob URL when it is replaced or the component unmounts.
  const setObjectUrl = (url: string | null) => {
    if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
    objectUrl.current = url;
  };

  useEffect(() => () => setObjectUrl(null), []);

  const validateAndApply = (file: File) => {
    if (!file.type.startsWith("image/")) {
      setError("Choose an image file.");
      return;
    }
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      setError(`Image must be under ${MAX_SIZE_MB} MB.`);
      return;
    }
    const url = URL.createObjectURL(file);
    setObjectUrl(url);
    setPreview(url);
    setError(null);
  };

  const handleFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    validateAndApply(file);
  };

  const remove = () => {
    setObjectUrl(null);
    setPreview(null);
    setError(null);
  };

  const simulateOversize = () => {
    const oversized = new File([new Uint8Array(MAX_SIZE_MB * 1024 * 1024 + 1024)], "large.png", {
      type: "image/png",
    });
    validateAndApply(oversized);
  };

  const simulateInvalidType = () => {
    const pdf = new File(["%PDF-1.4"], "resume.pdf", { type: "application/pdf" });
    validateAndApply(pdf);
  };

  const switchSample = () => {
    setObjectUrl(null);
    setPreview((curr) => (curr === INITIAL_PHOTO ? ALT_PHOTO : INITIAL_PHOTO));
    setError(null);
  };

  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center gap-5">
      <div className="flex w-full justify-center rounded-2xl border border-border bg-card p-6 shadow-xs">
        <div className="flex w-full max-w-sm items-center gap-4">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            aria-label="Change profile photo"
            className="group relative rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <Avatar className="size-20">
              {preview && <AvatarImage src={preview} alt="Profile photo" />}
              <AvatarFallback className="bg-blue-500/15 text-xl font-medium text-foreground">
                JD
              </AvatarFallback>
            </Avatar>
            <span className="absolute inset-0 flex items-center justify-center rounded-full bg-gray-950/50 text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none">
              <Camera className="size-5" aria-hidden="true" />
            </span>
          </button>

          <div className="flex flex-col gap-2">
            <div>
              <p className="text-sm font-medium text-foreground">Profile photo</p>
              <p className="text-xs text-muted-foreground">
                PNG, JPG or GIF, up to {MAX_SIZE_MB} MB.
              </p>
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={() => inputRef.current?.click()}>
                <Upload />
                Upload
              </Button>
              {preview && (
                <Button size="sm" variant="ghost" onClick={remove}>
                  <Trash2 />
                  Remove
                </Button>
              )}
            </div>
            {error && (
              <p role="alert" className="text-xs text-destructive">
                {error}
              </p>
            )}
          </div>

          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="sr-only"
            tabIndex={-1}
            aria-hidden="true"
            onChange={handleFile}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <Button size="sm" variant="outline" className="h-7 text-xs" onClick={switchSample}>
          换示例头像
        </Button>
        <Button size="sm" variant="outline" className="h-7 text-xs" onClick={simulateOversize}>
          模拟超 2MB 校验
        </Button>
        <Button size="sm" variant="outline" className="h-7 text-xs" onClick={simulateInvalidType}>
          模拟非图片格式
        </Button>
      </div>
    </div>
  );
};

export default AvatarDemo;
