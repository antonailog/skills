// 原作 code-tabs.tsx 里的 PACKAGE_MANAGERS / packageCommand（snippet 的 demo 用到），单独搬过来，免得引入整个 Code Tabs
export type PackageManager = "pnpm" | "npm" | "yarn" | "bun";
export const PACKAGE_MANAGERS: readonly PackageManager[] = ["pnpm", "npm", "yarn", "bun"];

/**
 * One command in each package manager's dialect.
 *   { add: "motion" }                 pnpm add motion · npm install motion · yarn add motion · bun add motion
 *   { dlx: "shadcn@latest add …" }    pnpm dlx · npx · yarn dlx · bunx --bun
 *   { run: "dev" }                    pnpm dev · npm run dev · yarn dev · bun run dev
 */
export function packageCommand(pm: PackageManager, cmd: { add?: string; dlx?: string; run?: string }): string {
  if (cmd.add !== undefined) return `${pm} ${pm === "npm" ? "install" : "add"} ${cmd.add}`;
  if (cmd.dlx !== undefined) return `${{ pnpm: "pnpm dlx", npm: "npx", yarn: "yarn dlx", bun: "bunx --bun" }[pm]} ${cmd.dlx}`;
  if (cmd.run !== undefined) return `${pm === "npm" || pm === "bun" ? `${pm} run` : pm} ${cmd.run}`;
  return pm;
}
