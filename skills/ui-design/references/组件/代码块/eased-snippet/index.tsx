// 来源：https://eased.dev/components/snippet （Eased，easedui/ui，MIT；条目 https://eased.dev/r/snippet.json 及其依赖 eased-text-swap / eased-copy / eased-code-core / segmented / eased-indicator / eased-motion / eased-tokens）
// 移植：snippet、segmented 和依赖的原语原样搬进本文件夹；eased-tokens 的 Tailwind 主题类换成任意值类 + .eased-snippet 作用域里的 --eased-* 变量，@utility（focus-ring、hit-area、radius-nested、fade-x）改成加前缀的普通类；
// shiki 改成 shiki/core + JS 正则引擎 + 静态引入 bash（和 tsx / json）；demo 用到的 packageCommand 从 code-tabs 单独搬成 pm.ts；Demo 照原作 snippet-demo.tsx

import { useChoice } from "./choice";
import { DemoFrame } from "./demo-frame";
import { PACKAGE_MANAGERS, packageCommand, type PackageManager } from "./pm";
import { Segmented } from "./segmented";
import { Snippet } from "./snippet";
import "./eased.css";

const OPTIONS = PACKAGE_MANAGERS.map((pm) => ({ value: pm, label: pm }));

const TITLE = "text-[0.875rem]/[1.45] tracking-[-0.006em] font-medium text-(--eased-text)";
const DESC = "text-[0.8125rem]/[1.4] tracking-[-0.003em] text-(--eased-text-secondary)";

/** An install card: pick a package manager (shared with every Code Tabs on the page) and both commands follow. */
export default function Demo() {
  const [pm, setPm] = useChoice("package-manager", "pnpm", PACKAGE_MANAGERS);
  const manager = pm as PackageManager;
  return (
    <div className="eased-snippet flex w-full justify-center">
      <DemoFrame title="Install" actions={<Segmented options={OPTIONS} value={manager} onValueChange={setPm} aria-label="Package manager" />}>
        <ol className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto p-4">
          <li className="flex min-w-0 flex-col gap-2">
            <div>
              <p className={TITLE}>Add the component</p>
              <p className={DESC}>Copies the source into components/eased.</p>
            </div>
            <Snippet className="self-start" text={packageCommand(manager, { dlx: "shadcn add https://eased.dev/r/code-block.json" })} />
          </li>
          <li className="flex min-w-0 flex-col gap-2">
            <div>
              <p className={TITLE}>Start your dev server</p>
              <p className={DESC}>Then open localhost:3000.</p>
            </div>
            <Snippet className="self-start" text={packageCommand(manager, { run: "dev" })} />
          </li>
          <li className="flex min-w-0 flex-col gap-2">
            <div>
              <p className={TITLE}>Or clone the starter</p>
              <p className={DESC}>A Next.js app with every free component.</p>
            </div>
            <Snippet className="self-start" text="git clone https://github.com/eased-dev/starter.git my-app" />
          </li>
        </ol>
      </DemoFrame>
    </div>
  );
}
