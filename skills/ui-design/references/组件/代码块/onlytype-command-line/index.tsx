// 来源：https://thedirectors.agency/ui/docs/command-line/ （0nlyType，luv-jeri/0nlyType）· 许可证：MIT；字体 Archivo / Bodoni Moda 为 SIL OFL 1.1
// 移植：command-line、radio-group、refs 照 registry 原样搬；source 只取 CopyButton，button 只留 quiet，roll 只留 roll()；
// tokens、base 的相关部分、各组件样式合在 onlytype.css（收窄到 Demo 根 .onlytype-command-line，深色跟 html.dark 换原作 Nocturne），默认字体对 Parma 在 fonts.css；
// 类名、CSS 变量、keyframes、@property、字体族名的 ot- 前缀都换成 onlytype-command-line-。
// Demo 照仓库 examples/command-line.tsx：带运行器的 line、parsed（逐词注释）、synopsis（填空 + 运行器），运行器选择全页共享并记在 localStorage（原作已 try/catch）。
// registryURL("button") 写死成 https://thedirectors.agency/ui/r/button.json
import { CommandLine } from "./command-line"
import "./fonts.css"
import "./onlytype.css"

const ADD = "shadcn@latest add https://thedirectors.agency/ui/r/button.json"

export default function Demo() {
  return (
    <div className="onlytype-command-line w-full rounded-xl p-6">
      <div className="grid gap-y-16">
        <CommandLine runner command={ADD} emphasis="button" />
        <div className="grid gap-y-4">
          <span className="onlytype-command-line-label">parsed</span>
          <CommandLine variant="parsed" command={ADD} emphasis="button" glosses={["the shadcn tool", "copies an item in", "where the item lives"]} />
        </div>
        <div className="grid gap-y-4">
          <span className="onlytype-command-line-label">synopsis</span>
          <CommandLine variant="synopsis" runner command={ADD} emphasis="button" blank="Item name" />
        </div>
      </div>
    </div>
  );
}
