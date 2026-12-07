// 自建仿制：参考 https://bencho.dev/blocks/form-error，不是原作代码
// 说明：原站该组件属于 Bencho Pro 闭源授权，未登录仅展示静态预览图；本 Demo 按实拍截图还原白底圆角胶囊邮箱框与内嵌深色圆角方形箭头按钮，并自建提交校验、红边高亮、物理阻尼横向抖动、报错文案平滑滑出及修正通过态。
import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { FormErrorInput, validateEmail, type FormStatus } from "./FormError";

export default function Demo() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<FormStatus>("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [shakeKey, setShakeKey] = useState(0);

  const submitValue = (candidate: string) => {
    const err = validateEmail(candidate);
    if (err) {
      setStatus("error");
      setErrorMessage(err);
      setShakeKey((k) => k + 1);
    } else {
      setStatus("success");
      setErrorMessage("");
    }
  };

  const handleChange = (next: string) => {
    setEmail(next);
    if (status !== "idle") {
      setStatus("idle");
      setErrorMessage("");
    }
  };

  const triggerSample = (sample: string) => {
    setEmail(sample);
    submitValue(sample);
  };

  const handleReset = () => {
    setEmail("");
    setStatus("idle");
    setErrorMessage("");
  };

  return (
    <div className="mx-auto flex w-full max-w-[400px] flex-col items-center gap-6">
      <div className="flex min-h-[92px] w-full flex-col items-center justify-start pt-2">
        <FormErrorInput
          value={email}
          onChange={handleChange}
          status={status}
          errorMessage={errorMessage}
          shakeKey={shakeKey}
          onSubmit={() => submitValue(email)}
        />
      </div>

      <div className="flex flex-wrap items-center justify-center gap-1.5 text-xs">
        <button
          type="button"
          onClick={() => triggerSample("")}
          className="cursor-pointer rounded-full border border-black/10 bg-white/85 px-2.5 py-1 text-neutral-600 transition-colors hover:border-red-400 hover:text-red-600 dark:border-white/12 dark:bg-zinc-900/85 dark:text-zinc-300 dark:hover:border-red-500/60 dark:hover:text-red-400"
        >
          空值提交
        </button>
        <button
          type="button"
          onClick={() => triggerSample("alex@studio")}
          className="cursor-pointer rounded-full border border-black/10 bg-white/85 px-2.5 py-1 text-neutral-600 transition-colors hover:border-red-400 hover:text-red-600 dark:border-white/12 dark:bg-zinc-900/85 dark:text-zinc-300 dark:hover:border-red-500/60 dark:hover:text-red-400"
        >
          无效邮箱
        </button>
        <button
          type="button"
          onClick={() => triggerSample("you@studio.com")}
          className="cursor-pointer rounded-full border border-black/10 bg-white/85 px-2.5 py-1 text-neutral-600 transition-colors hover:border-emerald-500 hover:text-emerald-700 dark:border-white/12 dark:bg-zinc-900/85 dark:text-zinc-300 dark:hover:border-emerald-500/60 dark:hover:text-emerald-400"
        >
          有效邮箱
        </button>
        {(email || status !== "idle") && (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-black/10 bg-white/85 px-2.5 py-1 text-neutral-500 transition-colors hover:border-black/25 hover:text-neutral-900 dark:border-white/12 dark:bg-zinc-900/85 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            <RotateCcw className="size-3" />
            重置
          </button>
        )}
      </div>
    </div>
  );
}
