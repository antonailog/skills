// 来源：https://beui.dev/components/motion/input （MIT，starc007/ui-components，https://beui.dev/r/input.json）
// 移植改动：完整保留原作 Motion Input（左右图标槽、reserveErrorLine 固定报错行防偏移、报错横向抖动与模糊淡入、校验通过 SVG 对勾 pathLength 勾画），补充作用域化的 --color-success 语义色支持浅/深色模式。

import { Mail, Search, User, X } from "lucide-react";
import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Input } from "./input";
import "./beui-input.css";

const VIEWS = [
  { key: "validation", label: "实时校验 & 固定报错行" },
  { key: "states", label: "状态与图标槽" },
] as const;

type View = (typeof VIEWS)[number]["key"];

function ValidationDemo() {
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState<string | false>(false);
  const [emailValid, setEmailValid] = useState(false);

  const [username, setUsername] = useState("alex_01");
  const [usernameError, setUsernameError] = useState<string | false>(false);

  const usernameSuccess = /^[a-z0-9_]{3,16}$/.test(username) && !usernameError;

  const validateEmail = (val: string) => {
    const trimmed = val.trim();
    if (!trimmed) {
      setEmailValid(false);
      setEmailError("Please enter your work email.");
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setEmailValid(false);
      setEmailError("That doesn’t look like a valid email address.");
      return false;
    }
    setEmailError(false);
    setEmailValid(true);
    return true;
  };

  const handleUsernameChange = (next: string) => {
    setUsername(next);
    if (!next) {
      setUsernameError("Username is required.");
    } else if (/[^a-z0-9_]/.test(next)) {
      setUsernameError("Use lowercase letters, numbers or underscores.");
    } else if (next.length < 3) {
      setUsernameError("Must be at least 3 characters.");
    } else {
      setUsernameError(false);
    }
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        validateEmail(email);
        handleUsernameChange(username);
      }}
      className="flex w-full max-w-md flex-col gap-3 rounded-2xl border border-border bg-background p-5 shadow-sm"
    >
      <Input
        label="Work Email"
        type="email"
        placeholder="you@company.com"
        value={email}
        onChange={(next) => {
          setEmail(next);
          if (emailError) setEmailError(false);
          setEmailValid(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(next.trim()));
        }}
        leftIcon={<Mail />}
        error={emailError}
        success={emailValid}
        reserveErrorLine
      />

      <Input
        label="Username"
        placeholder="e.g. alex_01"
        value={username}
        onChange={handleUsernameChange}
        leftIcon={<User />}
        error={usernameError}
        success={usernameSuccess}
        reserveErrorLine
      />

      <div className="flex flex-wrap items-center gap-2 pt-1">
        <button
          type="submit"
          className="cursor-pointer rounded-full bg-primary px-4 py-1.5 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90"
        >
          提交校验
        </button>
        <button
          type="button"
          onClick={() => {
            setEmail("not-an-email");
            setEmailValid(false);
            setEmailError("That doesn’t look like a valid email address.");
            setUsername("Bad Name!");
            setUsernameError("Use lowercase letters, numbers or underscores.");
          }}
          className="cursor-pointer rounded-full border border-border px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        >
          触发报错抖动
        </button>
        <button
          type="button"
          onClick={() => {
            setEmail("alex@beui.dev");
            setEmailError(false);
            setEmailValid(true);
            setUsername("alex_dev");
            setUsernameError(false);
          }}
          className="cursor-pointer rounded-full border border-border px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        >
          填入有效值
        </button>
      </div>
    </form>
  );
}

function StatesDemo() {
  const [search, setSearch] = useState("spring");
  const [checkKey, setCheckKey] = useState(0);
  const [errOn, setErrOn] = useState(true);

  return (
    <div className="flex w-full max-w-md flex-col gap-4 rounded-2xl border border-border bg-background p-5 shadow-sm">
      <Input
        label="Left & Right Icon Slots"
        placeholder="Search…"
        value={search}
        onChange={setSearch}
        leftIcon={<Search />}
        rightIcon={
          search ? (
            <button
              type="button"
              aria-label="Clear input"
              onClick={() => setSearch("")}
              className="cursor-pointer transition-colors hover:text-foreground"
            >
              <X />
            </button>
          ) : null
        }
      />

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between px-1">
          <span className="text-xs text-muted-foreground">Success Checkmark Draw</span>
          <button
            type="button"
            onClick={() => setCheckKey((k) => k + 1)}
            className="cursor-pointer text-xs font-medium text-foreground underline underline-offset-2"
          >
            重播勾画
          </button>
        </div>
        <Input key={checkKey} defaultValue="verified@beui.dev" leftIcon={<Mail />} success />
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between px-1">
          <span className="text-xs text-muted-foreground">Error Shake + Reserve Line</span>
          <button
            type="button"
            onClick={() => setErrOn((v) => !v)}
            className="cursor-pointer text-xs font-medium text-foreground underline underline-offset-2"
          >
            {errOn ? "清除错误" : "触发抖动"}
          </button>
        </div>
        <Input
          defaultValue="invalid@"
          leftIcon={<Mail />}
          error={errOn ? "Please enter a valid domain name." : false}
          reserveErrorLine
        />
      </div>

      <Input label="Disabled" defaultValue="Read-only field" leftIcon={<User />} disabled />
    </div>
  );
}

export default function BeuiInputDemo() {
  const [view, setView] = useState<View>("validation");

  return (
    <div className="beui-input-scope flex w-full flex-col items-center gap-4">
      <VariantTabs items={VIEWS} value={view} onChange={setView} />
      {view === "validation" ? <ValidationDemo /> : <StatesDemo />}
    </div>
  );
}
