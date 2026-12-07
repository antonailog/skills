// 来源：https://shadcnspace.com/components/rating（https://shadcnspace.com/r/rating-03.json） · 许可证：MIT（shadcnspace/shadcnspace）
// 移植：保留原作 Rating03（0–10 刻度单选组 + 两端极值锚点 + 卡片头语言 Select 与 Done 按钮），按钮文字改为 text-white 以适配深色模式，并补全 Done 提交回执与重置。
import { useState } from "react";
import { Check } from "lucide-react";
import { Button } from "@/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/select";
import { Rating03 } from "./rating-03";

const COPY: Record<
  string,
  { title: string; question: string; low: string; high: string; done: string; thanks: string }
> = {
  English: {
    title: "Help us improve your experience",
    question: "How easy are we to do business with?",
    low: "Extremely difficult",
    high: "Extremely easy",
    done: "Done",
    thanks: "Thanks for rating us",
  },
  Spanish: {
    title: "Ayúdanos a mejorar tu experiencia",
    question: "¿Qué tan fácil es hacer negocios con nosotros?",
    low: "Extremadamente difícil",
    high: "Extremadamente fácil",
    done: "Listo",
    thanks: "Gracias por calificarnos",
  },
  French: {
    title: "Aidez-nous à améliorer votre expérience",
    question: "Est-il facile de travailler avec nous ?",
    low: "Très difficile",
    high: "Très facile",
    done: "Terminer",
    thanks: "Merci pour votre note",
  },
  German: {
    title: "Helfen Sie uns, Ihr Erlebnis zu verbessern",
    question: "Wie einfach ist die Zusammenarbeit mit uns?",
    low: "Äußerst schwierig",
    high: "Äußerst einfach",
    done: "Fertig",
    thanks: "Vielen Dank für Ihre Bewertung",
  },
};

export default function ShadcnspaceNpsScaleDemo() {
  const [score, setScore] = useState<number | undefined>(undefined);
  const [language, setLanguage] = useState("English");
  const [submitted, setSubmitted] = useState(false);

  const t = COPY[language] ?? COPY.English;

  return (
    <div className="w-full max-w-3xl rounded-2xl border border-border bg-card p-6 md:p-8">
      <div className="flex items-start justify-between gap-4">
        <h2 className="text-xl font-semibold text-foreground md:text-2xl">
          {t.title}
        </h2>

        <Select
          value={language}
          onValueChange={(val) => {
            if (val) setLanguage(val);
          }}
        >
          <SelectTrigger className="w-28 shrink-0">
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper">
            <SelectItem value="English">English</SelectItem>
            <SelectItem value="Spanish">Spanish</SelectItem>
            <SelectItem value="French">French</SelectItem>
            <SelectItem value="German">German</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <p className="mt-8 text-base text-foreground">{t.question}</p>

      <Rating03
        className="mt-6"
        value={score}
        lowLabel={t.low}
        highLabel={t.high}
        onValueChange={(v) => {
          setScore(v);
          setSubmitted(false);
        }}
      />

      <div className="mt-10 flex items-center justify-between gap-4">
        <div className="text-sm text-muted-foreground">
          {submitted && score !== undefined ? (
            <span className="inline-flex items-center gap-1.5 font-medium text-emerald-600 dark:text-emerald-400">
              <Check className="size-4" />
              {t.thanks}: {score}/10
            </span>
          ) : score !== undefined ? (
            <span>Selected: {score}/10</span>
          ) : null}
        </div>

        <Button
          type="button"
          disabled={score === undefined}
          onClick={() => setSubmitted(true)}
          className="rounded-lg bg-emerald-700 px-6 text-white hover:bg-emerald-800 disabled:opacity-50"
        >
          {t.done}
        </Button>
      </div>
    </div>
  );
}
