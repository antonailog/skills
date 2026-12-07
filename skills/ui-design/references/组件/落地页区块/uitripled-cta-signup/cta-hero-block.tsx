"use client";

import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Input } from "@/ui/input";
import { motion } from "motion/react";
import {
  ArrowRight,
  CheckCircle2,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Zap,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import { Card } from "./card";

const benefits = [
  "No credit card required",
  "Cancel anytime",
  "Free 14-day trial",
];

const AVATARS = [
  { bg: "#e0e7ff", hair: "#312e81", skin: "#f5cba7", shirt: "#4f46e5" },
  { bg: "#dcfce7", hair: "#14532d", skin: "#e5b887", shirt: "#16a34a" },
  { bg: "#fef3c7", hair: "#78350f", skin: "#f2c6a0", shirt: "#d97706" },
  { bg: "#fce7f3", hair: "#831843", skin: "#d49c73", shirt: "#db2777" },
];

function IllustratedAvatar({ index }: { index: number }) {
  const palette = AVATARS[index % AVATARS.length];
  return (
    <svg
      viewBox="0 0 40 40"
      className="h-full w-full"
      aria-hidden="true"
    >
      <rect width="40" height="40" fill={palette.bg} />
      <circle cx="20" cy="36" r="13" fill={palette.shirt} />
      <circle cx="20" cy="17" r="7.5" fill={palette.skin} />
      <path
        d="M12.5 16c0-5 3.4-8.5 7.5-8.5s7.5 3.5 7.5 8.5c-1.5-2.2-4-3.2-7.5-3.2s-6 1-7.5 3.2Z"
        fill={palette.hair}
      />
      <circle cx="17.5" cy="17.5" r="1" fill="#1f2937" />
      <circle cx="22.5" cy="17.5" r="1" fill="#1f2937" />
      <path
        d="M17.5 21c1.3 1.2 3.7 1.2 5 0"
        fill="none"
        stroke="#1f2937"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function CTAHeroBlock() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);
  const [isVideoHovered, setIsVideoHovered] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!EMAIL_RE.test(trimmed)) {
      setError("Please enter a valid work email.");
      return;
    }
    setError("");
    setSubmittedEmail(trimmed);
  };

  return (
    <section className="relative flex min-h-full w-full items-center overflow-hidden bg-gradient-to-b from-primary/5 via-background to-background px-6 py-8 md:px-10 lg:py-10">
      {/* Animated background elements */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            rotate: [0, 180, 360],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
          className="absolute -right-1/4 -top-1/4 h-96 w-96 rounded-full bg-primary/10 blur-3xl md:h-[520px] md:w-[520px]"
        />
        <motion.div
          animate={{
            scale: [1.2, 1, 1.2],
            rotate: [360, 180, 0],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute -bottom-1/4 -left-1/4 h-96 w-96 rounded-full bg-primary/10 blur-3xl md:h-[520px] md:w-[520px]"
        />
      </div>

      <div className="mx-auto w-full max-w-6xl">
        <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-12">
          {/* Left side - Content */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: [0.6, 0.05, 0.01, 0.9] }}
            className="flex flex-col justify-center"
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Badge className="mb-3 md:mb-4" variant="secondary">
                <Sparkles className="mr-1 h-3 w-3" />
                Limited Time Offer
              </Badge>
            </motion.div>

            <motion.h1
              className="mb-3 bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-3xl font-bold tracking-tight text-transparent md:mb-4 md:text-5xl"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              Transform Your Business{" "}
              <span className="bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                Today
              </span>
            </motion.h1>

            <motion.p
              className="mb-5 text-sm text-muted-foreground md:mb-6 md:text-base lg:text-lg"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              Join thousands of companies using our platform to streamline their
              workflow, boost productivity, and achieve remarkable results.
            </motion.p>

            {/* Email signup form */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="mb-5 md:mb-6"
            >
              {submittedEmail ? (
                <div
                  role="status"
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-primary/25 bg-primary/5 px-4 py-3 text-sm"
                >
                  <div className="flex items-center gap-2 text-foreground">
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-primary" />
                    <span>
                      Trial link sent to{" "}
                      <strong className="font-semibold">{submittedEmail}</strong>
                    </span>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setSubmittedEmail(null);
                      setEmail("");
                    }}
                  >
                    <RotateCcw className="mr-1 h-3.5 w-3.5" />
                    Reset
                  </Button>
                </div>
              ) : (
                <form noValidate onSubmit={handleSubmit} className="space-y-1.5">
                  <div className="flex flex-col gap-3 sm:flex-row">
                    <Input
                      type="email"
                      placeholder="Enter your email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (error) setError("");
                      }}
                      aria-invalid={!!error}
                      className="h-11 flex-1 text-sm md:h-12 md:text-base"
                    />
                    <Button
                      type="submit"
                      size="lg"
                      className="group h-11 cursor-pointer md:h-12"
                    >
                      Get Started
                      <motion.div
                        className="ml-2"
                        animate={{ x: [0, 5, 0] }}
                        transition={{ repeat: Infinity, duration: 1.5 }}
                      >
                        <ArrowRight className="h-4 w-4" />
                      </motion.div>
                    </Button>
                  </div>
                  {error && (
                    <p role="alert" className="text-xs text-destructive">
                      {error}
                    </p>
                  )}
                </form>
              )}
            </motion.div>

            {/* Benefits list */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="flex flex-wrap gap-4 md:gap-5"
            >
              {benefits.map((benefit, index) => (
                <motion.div
                  key={benefit}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.7 + index * 0.1 }}
                  className="flex items-center gap-2"
                >
                  <CheckCircle2 className="h-4 w-4 text-primary" />
                  <span className="text-xs text-muted-foreground md:text-sm">
                    {benefit}
                  </span>
                </motion.div>
              ))}
            </motion.div>

            {/* Social proof */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9 }}
              className="mt-6 flex flex-wrap items-center gap-4 md:mt-7"
            >
              <div className="flex -space-x-2">
                {[0, 1, 2, 3].map((i) => (
                  <motion.div
                    key={i}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 1 + i * 0.1, type: "spring" }}
                    className="h-9 w-9 overflow-hidden rounded-full border-2 border-background"
                  >
                    <IllustratedAvatar index={i} />
                  </motion.div>
                ))}
              </div>
              <div className="text-sm">
                <span className="font-semibold text-foreground">10,000+</span>
                <span className="text-muted-foreground"> happy customers</span>
              </div>
            </motion.div>
          </motion.div>

          {/* Right side - Video/Visual */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: [0.6, 0.05, 0.01, 0.9] }}
            className="flex items-center justify-center"
          >
            <motion.div
              onHoverStart={() => setIsVideoHovered(true)}
              onHoverEnd={() => setIsVideoHovered(false)}
              className="relative w-full max-w-lg"
            >
              <Card className="relative gap-0 overflow-hidden border-border/50 bg-gradient-to-br from-card to-card/50 p-4 shadow-2xl md:p-5">
                <motion.div
                  className="relative aspect-video overflow-hidden rounded-lg bg-gradient-to-br from-primary/20 to-primary/5"
                  whileHover={{ scale: 1.02 }}
                  transition={{ duration: 0.3 }}
                >
                  {isPlaying ? (
                    <div className="absolute inset-0 flex flex-col justify-between bg-neutral-950 p-4 text-white">
                      <div className="flex items-center justify-between text-xs text-white/70">
                        <span className="inline-flex items-center gap-1.5 font-medium text-white">
                          <span className="size-2 animate-pulse rounded-full bg-emerald-400" />
                          Product Tour · 01:42
                        </span>
                        <button
                          type="button"
                          onClick={() => setIsPlaying(false)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-white/10 px-2.5 py-1 text-xs text-white transition-colors hover:bg-white/20"
                        >
                          <Pause className="h-3 w-3" />
                          Pause
                        </button>
                      </div>

                      <div className="mx-auto grid w-full max-w-xs grid-cols-3 gap-2">
                        {[72, 94, 86].map((pct, idx) => (
                          <div
                            key={idx}
                            className="rounded-md border border-white/10 bg-white/5 p-2.5 text-left"
                          >
                            <div className="text-[10px] text-white/50">
                              Step {idx + 1}
                            </div>
                            <motion.div
                              initial={{ width: "15%" }}
                              animate={{ width: `${pct}%` }}
                              transition={{
                                duration: 1.4,
                                repeat: Infinity,
                                repeatType: "reverse",
                                delay: idx * 0.25,
                              }}
                              className="mt-2 h-1.5 rounded-full bg-emerald-400"
                            />
                          </div>
                        ))}
                      </div>

                      <div className="space-y-1">
                        <div className="h-1 w-full overflow-hidden rounded-full bg-white/15">
                          <motion.div
                            initial={{ width: "0%" }}
                            animate={{ width: "100%" }}
                            transition={{
                              duration: 8,
                              repeat: Infinity,
                              ease: "linear",
                            }}
                            className="h-full bg-white"
                          />
                        </div>
                        <div className="flex justify-between text-[10px] text-white/50">
                          <span>Workflow automation demo</span>
                          <span>HD · 60fps</span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <>
                      {/* Video thumbnail */}
                      <button
                        type="button"
                        aria-label="Play product demo preview"
                        onClick={() => setIsPlaying(true)}
                        className="absolute inset-0 flex cursor-pointer items-center justify-center bg-gradient-to-br from-primary/10 to-purple-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <motion.div
                          animate={
                            isVideoHovered
                              ? { scale: 1.1, rotate: 0 }
                              : { scale: 1, rotate: 0 }
                          }
                          transition={{ duration: 0.3 }}
                          className="relative"
                        >
                          <motion.div
                            className="absolute inset-0 rounded-full bg-primary/20 blur-xl"
                            animate={{ scale: [1, 1.3, 1] }}
                            transition={{ duration: 2, repeat: Infinity }}
                          />
                          <div className="relative flex h-16 w-16 items-center justify-center rounded-full bg-primary shadow-lg md:h-20 md:w-20">
                            <Play className="ml-1 h-8 w-8 text-primary-foreground md:h-10 md:w-10" />
                          </div>
                        </motion.div>
                      </button>

                      {/* Floating elements */}
                      <motion.div
                        className="pointer-events-none absolute right-4 top-4 rounded-lg bg-background/80 p-2 shadow-lg backdrop-blur-sm md:p-3"
                        animate={{ y: [0, -10, 0] }}
                        transition={{ duration: 3, repeat: Infinity }}
                      >
                        <Zap className="h-4 w-4 text-primary md:h-5 md:w-5" />
                      </motion.div>

                      <motion.div
                        className="pointer-events-none absolute bottom-4 left-4 rounded-lg bg-background/80 p-2 shadow-lg backdrop-blur-sm md:p-3"
                        animate={{ y: [0, 10, 0] }}
                        transition={{
                          duration: 3,
                          repeat: Infinity,
                          delay: 1,
                        }}
                      >
                        <CheckCircle2 className="h-4 w-4 text-primary md:h-5 md:w-5" />
                      </motion.div>
                    </>
                  )}
                </motion.div>

                {/* Stats overlay */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1.2 }}
                  className="mt-4 grid grid-cols-3 gap-2 md:gap-4"
                >
                  {[
                    { label: "Users", value: "50K+" },
                    { label: "Rating", value: "4.9★" },
                    { label: "Countries", value: "120+" },
                  ].map((stat, index) => (
                    <motion.div
                      key={stat.label}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{
                        delay: 1.3 + index * 0.1,
                        type: "spring",
                      }}
                      className="rounded-lg bg-muted/50 p-2 text-center backdrop-blur-sm md:p-3"
                    >
                      <div className="text-base font-bold md:text-lg">
                        {stat.value}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {stat.label}
                      </div>
                    </motion.div>
                  ))}
                </motion.div>
              </Card>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
