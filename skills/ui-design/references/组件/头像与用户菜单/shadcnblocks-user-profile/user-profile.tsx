import { useEffect, useRef, useState } from "react";
import { Briefcase, Check, MapPin } from "lucide-react";
import {
  IconBrandGithub,
  IconBrandLinkedin,
  IconBrandTwitter,
} from "@tabler/icons-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/ui/avatar";
import { Button } from "@/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/ui/tabs";
import { cn } from "@/lib/utils";

export interface ProfileExperience {
  role: string;
  company: string;
  period: string;
  description: string;
}

export interface ProfileProject {
  name: string;
  description: string;
  tags: string[];
}

export interface ProfileSocialLink {
  id: "twitter" | "linkedin" | "github";
  label: string;
  handle: string;
}

export interface UserProfileData {
  name: string;
  initials: string;
  avatarSrc: string;
  role: string;
  company: string;
  location: string;
  tagline: string;
  about: string;
  socials: ProfileSocialLink[];
  experience: ProfileExperience[];
  projects: ProfileProject[];
}

// 离线内联 SVG 肖像（冷灰棚拍背景 + 眼镜白衬衫半身像），保证单文件 HTML 离线加载稳定
const KIM_JIHOON_AVATAR_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 192 192" width="192" height="192">
    <defs>
      <radialGradient id="bg" cx="50%" cy="38%" r="65%">
        <stop offset="0%" stop-color="#dfe3e8"/>
        <stop offset="100%" stop-color="#c4c9d1"/>
      </radialGradient>
      <linearGradient id="skin" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#e8c3a8"/>
        <stop offset="100%" stop-color="#d6a789"/>
      </linearGradient>
      <linearGradient id="shirt" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#f8fafc"/>
        <stop offset="100%" stop-color="#dce2ea"/>
      </linearGradient>
      <linearGradient id="hair" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#2a2a2e"/>
        <stop offset="100%" stop-color="#17171a"/>
      </linearGradient>
    </defs>
    <rect width="192" height="192" fill="url(#bg)"/>
    <!-- Shoulders / white collared shirt -->
    <path d="M24 192 C30 156 54 142 96 142 C138 142 162 156 168 192 Z" fill="url(#shirt)"/>
    <!-- Shirt collar -->
    <path d="M74 144 L96 172 L118 144 L109 138 L96 155 L83 138 Z" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.2"/>
    <path d="M96 168 L96 192" stroke="#cbd5e1" stroke-width="1.4"/>
    <!-- Neck -->
    <path d="M81 124 L81 146 C81 153 111 153 111 146 L111 124 Z" fill="#cfa082"/>
    <path d="M81 126 C87 134 105 134 111 126 L111 135 C104 141 88 141 81 135 Z" fill="#be8e70" opacity="0.55"/>
    <!-- Ears -->
    <ellipse cx="62" cy="94" rx="6" ry="11" fill="#d9ad90"/>
    <ellipse cx="130" cy="94" rx="6" ry="11" fill="#d9ad90"/>
    <!-- Head -->
    <path d="M65 82 C65 56 127 56 127 82 C127 110 118 134 96 134 C74 134 65 110 65 82 Z" fill="url(#skin)"/>
    <!-- Hair -->
    <path d="M61 86 C58 55 72 38 98 38 C122 38 134 54 131 86 C128 73 123 64 114 60 C101 56 84 58 72 65 C66 69 64 76 61 86 Z" fill="url(#hair)"/>
    <path d="M76 58 C88 50 107 50 119 58 C108 55 91 56 76 58 Z" fill="#3b3b42" opacity="0.5"/>
    <!-- Eyebrows -->
    <path d="M74 79 Q82 76 89 79" stroke="#2c2623" stroke-width="2.4" stroke-linecap="round" fill="none"/>
    <path d="M103 79 Q110 76 118 79" stroke="#2c2623" stroke-width="2.4" stroke-linecap="round" fill="none"/>
    <!-- Eyes -->
    <ellipse cx="82" cy="89" rx="3.4" ry="2.5" fill="#1f1b18"/>
    <ellipse cx="110" cy="89" rx="3.4" ry="2.5" fill="#1f1b18"/>
    <circle cx="83" cy="88.2" r="0.9" fill="#ffffff"/>
    <circle cx="111" cy="88.2" r="0.9" fill="#ffffff"/>
    <!-- Glasses -->
    <g stroke="#26262a" stroke-width="2.1" fill="rgba(255,255,255,0.12)">
      <rect x="70" y="82" width="23" height="15" rx="5.5"/>
      <rect x="99" y="82" width="23" height="15" rx="5.5"/>
    </g>
    <path d="M93 88.5 Q96 86.5 99 88.5" stroke="#26262a" stroke-width="2" fill="none"/>
    <path d="M64 87 L70 88" stroke="#26262a" stroke-width="1.8"/>
    <path d="M122 88 L128 87" stroke="#26262a" stroke-width="1.8"/>
    <!-- Nose -->
    <path d="M96 90 L94 104 Q96 106 99 104" stroke="#b98668" stroke-width="1.7" stroke-linecap="round" fill="none"/>
    <!-- Mouth -->
    <path d="M87 115 Q96 120 105 115" stroke="#9e6452" stroke-width="2.1" stroke-linecap="round" fill="none"/>
  </svg>`
)}`;

export const DEFAULT_USER_PROFILE: UserProfileData = {
  name: "Kim Jihoon",
  initials: "KJ",
  avatarSrc: KIM_JIHOON_AVATAR_SVG,
  role: "Senior Software Engineer",
  company: "Vercel",
  location: "San Francisco, CA",
  tagline:
    "Building the future of web development. Open source contributor and TypeScript enthusiast.",
  about:
    "I'm a software engineer with 8+ years of experience building scalable web applications. I specialize in React, TypeScript, and Node.js. Currently focused on developer tools and improving the developer experience. Previously worked at Stripe and Google. I'm passionate about open source and have contributed to several popular projects including Next.js and Tailwind CSS.",
  socials: [
    { id: "twitter", label: "Twitter", handle: "@kimjihoon" },
    { id: "linkedin", label: "LinkedIn", handle: "linkedin.com/in/kimjihoon" },
    { id: "github", label: "GitHub", handle: "github.com/kimjihoon" },
  ],
  experience: [
    {
      role: "Senior Software Engineer",
      company: "Vercel",
      period: "2022 - Present",
      description:
        "Leading the development of Next.js features and improving build performance.",
    },
    {
      role: "Software Engineer",
      company: "Stripe",
      period: "2019 - 2022",
      description:
        "Built developer-facing checkout components and SDK tooling used across global merchants.",
    },
    {
      role: "Frontend Engineer",
      company: "Google",
      period: "2017 - 2019",
      description:
        "Worked on web performance diagnostics and inspection workflows for developer tooling.",
    },
  ],
  projects: [
    {
      name: "DevTools Pro",
      description:
        "A browser extension for enhanced debugging with 50k+ active users.",
      tags: ["TypeScript", "React", "Chrome APIs"],
    },
    {
      name: "API Gateway",
      description:
        "High-throughput edge routing proxy with rate limiting and real-time request tracing.",
      tags: ["TypeScript", "Node.js", "Redis"],
    },
    {
      name: "Next.js Starter",
      description:
        "Open source full-stack starter kit featuring typed routing, auth, and accessible UI primitives.",
      tags: ["Next.js", "Tailwind CSS", "Prisma"],
    },
  ],
};

function SocialIcon({ id }: { id: ProfileSocialLink["id"] }) {
  switch (id) {
    case "twitter":
      return <IconBrandTwitter className="size-4" stroke={1.8} />;
    case "linkedin":
      return <IconBrandLinkedin className="size-4" stroke={1.8} />;
    case "github":
      return <IconBrandGithub className="size-4" stroke={1.8} />;
  }
}

export interface UserProfileProps {
  profile?: UserProfileData;
  defaultTab?: "about" | "experience" | "projects";
  className?: string;
}

export function UserProfile({
  profile = DEFAULT_USER_PROFILE,
  defaultTab = "about",
  className,
}: UserProfileProps) {
  const [activeSocial, setActiveSocial] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleSocialClick = (social: ProfileSocialLink) => {
    setActiveSocial(social.handle);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setActiveSocial(null);
      timerRef.current = null;
    }, 2200);
  };

  return (
    <div
      className={cn(
        "w-full max-w-2xl rounded-xl border border-border bg-card p-6 text-card-foreground shadow-xs sm:p-8",
        className
      )}
    >
      {/* Header: Avatar + Identity + Socials */}
      <div className="flex flex-col items-start gap-5 sm:flex-row sm:gap-6">
        <Avatar className="size-24 shrink-0 border-2 border-border/80 ring-2 ring-muted">
          <AvatarImage
            src={profile.avatarSrc}
            alt={profile.name}
            className="object-cover"
          />
          <AvatarFallback className="text-lg font-semibold">
            {profile.initials}
          </AvatarFallback>
        </Avatar>

        <div className="min-w-0 flex-1">
          <h2 className="text-2xl font-bold tracking-tight text-foreground">
            {profile.name}
          </h2>

          <p className="mt-1 text-sm text-muted-foreground">
            {profile.role} at{" "}
            <span className="font-semibold text-foreground/75">
              {profile.company}
            </span>
          </p>

          <div className="mt-1.5 flex items-center gap-1.5 text-sm text-muted-foreground">
            <MapPin className="size-3.5 shrink-0" />
            <span>{profile.location}</span>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            {profile.tagline}
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            {profile.socials.map((social) => (
              <Button
                key={social.id}
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={`${social.label}: ${social.handle}`}
                title={`${social.label} (${social.handle})`}
                onClick={() => handleSocialClick(social)}
                className="text-foreground/85 hover:bg-accent hover:text-foreground"
              >
                <SocialIcon id={social.id} />
              </Button>
            ))}

            {activeSocial && (
              <span className="ml-1 inline-flex items-center gap-1 rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground animate-in fade-in-0 duration-150">
                <Check className="size-3 text-foreground" />
                {activeSocial}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Segmented Tabs */}
      <Tabs defaultValue={defaultTab} className="mt-7 w-full gap-0">
        <TabsList className="grid w-full grid-cols-3 rounded-lg bg-muted p-1 group-data-[orientation=horizontal]/tabs:h-10">
          <TabsTrigger
            value="about"
            className="cursor-pointer rounded-md text-sm font-medium data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-xs"
          >
            About
          </TabsTrigger>
          <TabsTrigger
            value="experience"
            className="cursor-pointer rounded-md text-sm font-medium data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-xs"
          >
            Experience
          </TabsTrigger>
          <TabsTrigger
            value="projects"
            className="cursor-pointer rounded-md text-sm font-medium data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-xs"
          >
            Projects
          </TabsTrigger>
        </TabsList>

        <TabsContent
          value="about"
          className="mt-6 animate-in fade-in-0 duration-150"
        >
          <p className="text-sm leading-7 text-muted-foreground">
            {profile.about}
          </p>
        </TabsContent>

        <TabsContent
          value="experience"
          className="mt-6 space-y-5 animate-in fade-in-0 duration-150"
        >
          {profile.experience.map((item) => (
            <div
              key={`${item.company}-${item.period}`}
              className="border-l-2 border-border pl-4"
            >
              <div className="flex items-start gap-2.5">
                <Briefcase className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-semibold leading-snug text-foreground">
                    {item.role}
                  </h3>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    {item.company} &middot; {item.period}
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </TabsContent>

        <TabsContent
          value="projects"
          className="mt-6 space-y-3 animate-in fade-in-0 duration-150"
        >
          {profile.projects.map((project) => (
            <div
              key={project.name}
              className="rounded-lg border border-border bg-card p-4 transition-colors hover:bg-muted/35"
            >
              <h3 className="text-sm font-semibold text-foreground">
                {project.name}
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                {project.description}
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {project.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-foreground/85"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </TabsContent>
      </Tabs>
    </div>
  );
}
