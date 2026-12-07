// 来源：https://ui.shadcn.com/r/styles/new-york-v4/empty.json 及 4 组官方配方（演示页 https://ui.shadcn.com/docs/components/empty） | 许可证：MIT（shadcn-ui/ui）
// 移植改动：完整保留官方 Empty 原语与 4 组配方（标准图标+主次按钮、虚线轮廓、头像组、内嵌搜索框），用 VariantTabs 切换并为按钮/搜索提供本地交互反馈。

import { useState } from "react";
import { IconCloud, IconFolderCode } from "@tabler/icons-react";
import { ArrowUpRightIcon, PlusIcon, SearchIcon } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/ui/avatar";
import { Button } from "@/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/ui/input-group";
import { Kbd } from "@/ui/kbd";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "./empty";

const RECIPES = [
  { key: "default", label: "标准按钮" },
  { key: "outline", label: "虚线轮廓" },
  { key: "avatar", label: "头像组" },
  { key: "input", label: "内嵌搜索" },
] as const;

type Recipe = (typeof RECIPES)[number]["key"];

export default function ShadcnEmptyDemo() {
  const [recipe, setRecipe] = useState<Recipe>("default");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  const handleRecipeChange = (next: Recipe) => {
    setRecipe(next);
    setFeedback(null);
  };

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={RECIPES}
          value={recipe}
          onChange={handleRecipeChange}
        />
        {feedback && (
          <span className="text-xs text-muted-foreground">{feedback}</span>
        )}
      </div>

      <div className="w-full rounded-xl bg-background">
        {recipe === "default" && (
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <IconFolderCode />
              </EmptyMedia>
              <EmptyTitle>No Projects Yet</EmptyTitle>
              <EmptyDescription>
                You haven&apos;t created any projects yet. Get started by
                creating your first project.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <div className="flex gap-2">
                <Button
                  type="button"
                  onClick={() => setFeedback("已触发：Create Project")}
                >
                  Create Project
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setFeedback("已触发：Import Project")}
                >
                  Import Project
                </Button>
              </div>
            </EmptyContent>
            <Button
              variant="link"
              asChild
              className="text-muted-foreground"
              size="sm"
            >
              <a
                href="#learn-more"
                onClick={(e) => {
                  e.preventDefault();
                  setFeedback("已点击：Learn More");
                }}
              >
                Learn More <ArrowUpRightIcon />
              </a>
            </Button>
          </Empty>
        )}

        {recipe === "outline" && (
          <Empty className="border border-dashed">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <IconCloud />
              </EmptyMedia>
              <EmptyTitle>Cloud Storage Empty</EmptyTitle>
              <EmptyDescription>
                Upload files to your cloud storage to access them anywhere.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setFeedback("已触发：Upload Files")}
              >
                Upload Files
              </Button>
            </EmptyContent>
          </Empty>
        )}

        {recipe === "avatar" && (
          <Empty>
            <EmptyHeader>
              <EmptyMedia>
                <div className="flex -space-x-2 *:data-[slot=avatar]:size-12 *:data-[slot=avatar]:ring-2 *:data-[slot=avatar]:ring-background *:data-[slot=avatar]:grayscale">
                  <Avatar>
                    <AvatarImage
                      src="https://github.com/shadcn.png"
                      alt="@shadcn"
                    />
                    <AvatarFallback>CN</AvatarFallback>
                  </Avatar>
                  <Avatar>
                    <AvatarImage
                      src="https://github.com/maxleiter.png"
                      alt="@maxleiter"
                    />
                    <AvatarFallback>LR</AvatarFallback>
                  </Avatar>
                  <Avatar>
                    <AvatarImage
                      src="https://github.com/evilrabbit.png"
                      alt="@evilrabbit"
                    />
                    <AvatarFallback>ER</AvatarFallback>
                  </Avatar>
                </div>
              </EmptyMedia>
              <EmptyTitle>No Team Members</EmptyTitle>
              <EmptyDescription>
                Invite your team to collaborate on this project.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button
                type="button"
                size="sm"
                onClick={() => setFeedback("已触发：Invite Members")}
              >
                <PlusIcon />
                Invite Members
              </Button>
            </EmptyContent>
          </Empty>
        )}

        {recipe === "input" && (
          <Empty>
            <EmptyHeader>
              <EmptyTitle>404 - Not Found</EmptyTitle>
              <EmptyDescription>
                The page you&apos;re looking for doesn&apos;t exist. Try
                searching for what you need below.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <InputGroup className="sm:w-3/4">
                <InputGroupInput
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setFeedback(
                      e.target.value
                        ? `正在检索：“${e.target.value}”`
                        : null
                    );
                  }}
                  placeholder="Try searching for pages..."
                />
                <InputGroupAddon>
                  <SearchIcon />
                </InputGroupAddon>
                <InputGroupAddon align="inline-end">
                  <Kbd>/</Kbd>
                </InputGroupAddon>
              </InputGroup>
              <EmptyDescription>
                Need help?{" "}
                <a
                  href="#support"
                  onClick={(e) => {
                    e.preventDefault();
                    setFeedback("已点击：Contact support");
                  }}
                >
                  Contact support
                </a>
              </EmptyDescription>
            </EmptyContent>
          </Empty>
        )}
      </div>
    </div>
  );
}
