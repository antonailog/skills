// 来源：https://elements.ai-sdk.dev/components/inline-citation （vercel/ai-elements，Apache-2.0）
// 移植：inline-citation.tsx 完整保留全部导出（InlineCitation/Text/Card/Trigger/Body/Carousel*/Source/Quote），依赖的 shadcn carousel（embla-carousel-react 未安装）用同 API 的轻量 CSS 滑动 carousel.tsx 替代。
// Demo：顶部 VariantTabs 切换官方默认示例（example-inline-citation.tsx 原文 6 个来源）与含 InlineCitationQuote 引文块的版本。

"use client";

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import {
  InlineCitation,
  InlineCitationCard,
  InlineCitationCardBody,
  InlineCitationCardTrigger,
  InlineCitationCarousel,
  InlineCitationCarouselContent,
  InlineCitationCarouselHeader,
  InlineCitationCarouselIndex,
  InlineCitationCarouselItem,
  InlineCitationCarouselNext,
  InlineCitationCarouselPrev,
  InlineCitationQuote,
  InlineCitationSource,
  InlineCitationText,
} from "./inline-citation";

const VARIANTS = [
  { key: "default", label: "官方示例（6 来源）" },
  { key: "quote", label: "含引文块（Quote）" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

const citation = {
  sources: [
    {
      description:
        "A comprehensive study on the recent developments in natural language processing technologies and their applications.",
      quote:
        "Modern transformer architectures have reduced error rates across summarization and reasoning benchmarks by over 40%.",
      title: "Advances in Natural Language Processing",
      url: "https://example.com/nlp-advances",
    },
    {
      description:
        "An overview of the most significant machine learning breakthroughs in the past year.",
      quote:
        "Mixture-of-experts routing enables higher parameter capacity while keeping inference latency bounded.",
      title: "Breakthroughs in Machine Learning",
      url: "https://mlnews.org/breakthroughs",
    },
    {
      description:
        "A report on how artificial intelligence is transforming healthcare and diagnostics.",
      quote:
        "Clinical triage assistants cut chart-review time in half when paired with verifiable source citations.",
      title: "AI in Healthcare: Current Trends",
      url: "https://healthai.com/trends",
    },
    {
      description:
        "A discussion on the ethical considerations and challenges in the development of AI.",
      quote:
        "Transparent attribution remains essential for auditing model claims in regulated industries.",
      title: "Ethics of Artificial Intelligence",
      url: "https://aiethics.org/overview",
    },
    {
      description:
        "Insights into the technical challenges and solutions for scaling deep learning architectures.",
      quote:
        "Long-context attention optimizations have unlocked retrieval-augmented synthesis across entire repositories.",
      title: "Scaling Deep Learning Models",
      url: "https://deeplearninghub.com/scaling-models",
    },
    {
      description:
        "A summary of the latest benchmarks and evaluation metrics for natural language understanding systems.",
      quote:
        "Evaluation suites increasingly grade citation precision alongside raw answer accuracy.",
      title: "Natural Language Understanding Benchmarks",
      url: "https://nlubenchmarks.com/latest",
    },
  ],
  text: "The technology continues to evolve rapidly, with new breakthroughs being announced regularly",
};

export default function Demo() {
  const [variant, setVariant] = useState<Variant>("default");

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col items-center gap-4">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      <div className="w-full rounded-xl border border-border/60 bg-background p-6 shadow-xs">
        <p className="text-sm leading-relaxed">
          According to recent studies, artificial intelligence has shown
          remarkable progress in natural language processing.{" "}
          <InlineCitation>
            <InlineCitationText>{citation.text}</InlineCitationText>
            <InlineCitationCard>
              <InlineCitationCardTrigger
                sources={citation.sources.map((source) => source.url)}
              />
              <InlineCitationCardBody>
                <InlineCitationCarousel>
                  <InlineCitationCarouselHeader>
                    <InlineCitationCarouselPrev />
                    <InlineCitationCarouselNext />
                    <InlineCitationCarouselIndex />
                  </InlineCitationCarouselHeader>
                  <InlineCitationCarouselContent>
                    {citation.sources.map((source) => (
                      <InlineCitationCarouselItem key={source.url}>
                        <InlineCitationSource
                          description={source.description}
                          title={source.title}
                          url={source.url}
                        />
                        {variant === "quote" && (
                          <InlineCitationQuote>
                            {source.quote}
                          </InlineCitationQuote>
                        )}
                      </InlineCitationCarouselItem>
                    ))}
                  </InlineCitationCarouselContent>
                </InlineCitationCarousel>
              </InlineCitationCardBody>
            </InlineCitationCard>
          </InlineCitation>
          .
        </p>
      </div>
    </div>
  );
}
