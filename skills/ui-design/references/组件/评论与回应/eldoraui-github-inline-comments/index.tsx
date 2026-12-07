// 来源: https://www.eldoraui.site/docs/components/github-inline-comments | 许可证: MIT
// 移植说明: 将 shadcn 组件路径由 @/components/ui/* 指向 @/ui/*；把 Escape 监听从 window 改为评论线程容器局部处理以避免与其他候选冲突；持久化各行已提交评论，并在 Demo 中默认展开第 4 行以便首屏展示完整行内讨论态。

import GithubInlineComments, { type DiffLine } from "./github-inline-comments"

const SAMPLE_DIFF: readonly DiffLine[] = [
  { kind: "hunk", content: "@@ -10,8 +10,10 @@" },
  {
    kind: "context",
    old: 10,
    new: 10,
    content: "export async function getUserName(id: string) {",
  },
  {
    kind: "context",
    old: 11,
    new: 11,
    content: "  // Fetch user from cache or database",
  },
  {
    kind: "del",
    old: 12,
    new: null,
    content: "  const user = cache.get(id)",
  },
  {
    kind: "add",
    old: null,
    new: 12,
    content: "  let user = cache.get(id)",
  },
  { kind: "context", old: 13, new: 13, content: "  if (!user) {" },
  {
    kind: "add",
    old: null,
    new: 14,
    content: "    user = await db.users.findById(id)",
  },
  {
    kind: "add",
    old: null,
    new: 15,
    content: "    if (user) cache.set(id, user)",
  },
  { kind: "context", old: 14, new: 16, content: "  }" },
  { kind: "del", old: 15, new: null, content: "  return user?.name" },
  {
    kind: "add",
    old: null,
    new: 17,
    content: "  return user?.name ?? '(unknown)'",
  },
  { kind: "context", old: 16, new: 18, content: "}" },
]

export default function EldoraUIGithubInlineCommentsDemo() {
  return (
    <div className="w-full max-w-[600px] pl-5 pr-1">
      <p className="text-muted-foreground mb-3 text-xs">
        悬停任意代码行左侧露出「+」按钮，点击即可展开或切换行内评审线程，支持回复与 Resolve/Reopen。
      </p>
      <GithubInlineComments
        fileName="src/server.ts"
        diff={SAMPLE_DIFF}
        defaultOpenLine={4}
      />
    </div>
  )
}
