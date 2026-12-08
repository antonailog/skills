# 第 6 步：组件

定每一块用什么做。这份文件前半是这一步的做法，后半是组件资料。

## 第 6 步怎么做

**先列每块怎么做。** 块从 brief 第四段的分段来。组件多的页面，第 5 步已经连同风格一起挑定了一套整块组件（见 style.md）：brief 第五段记着是哪一套、用在哪几块，这几块在清单里标「第 5 步已定」，不再出题。其余每块是四种之一：

- **直接写。** 浏览器原生的元素加第 5 步的变量就能做的，不用他挑。
- **沿用他选过的。** 同一个项目里同类的块他以前选过，直接用，标明哪天选的。
- **要他挑。** 库里有两个以上合适的，或者库里的组件和直接写各有道理。
- **库里没有、要自己实现交互的。** 写明查过哪里、差在哪，由他定手写还是换方案。

这张清单本身就要交给他看，他能一眼看出漏了哪块。

**只有「要他挑」的出题。** 一块一题，候选两到三个，标推荐的排前面。库外的做法（照线框直接写）可以和库里的组件放在一起比。

**候选放进页面里比。** 用第 5 步定的风格、真实内容、实际大小，放在它在页面上的位置；再把它放进整页里看一眼，单独一小块看不出它在整张里占多大、挡了什么。同时给库里原始演示的链接，有交互的去那里试手感。成品是静态图时写明「交互用不上，只借画法」。

**挑选页上写清楚三样。** 每块的标题写成「页面上哪个位置 · 管什么」（如「筛选行：城市、时间」），旁边放一张整页线框，标出这块的位置和尺寸；只写组件类别（「切换胶囊」），他不知道是为哪块选的。每个候选写三行：核心效果（看过原始演示以后用自己的话说）、放进这个页面会怎样（和已定的布局、风格对不对得上）、你的看法（推不推荐、为什么）。不能只给候选库的对比页链接。

**有交互的组件，放在能操作的整页稿上比。** 做一张按实际尺寸、用真实数据的整页稿，挑选页上一键切换候选，他在真实布局里试手感；再加一个「shadcn 默认（不加动效）」做对照，让他看清每个候选多给了什么。切换候选前把动画库留在元素上的值归位，不然上一个候选的动画会带到下一个。

**拿来用的规矩是「取，不调」。** 项目是 React 的，用源码，不照着样子手写：现成组件带着键盘操作、焦点管理、各种状态和打磨过的间距，照着画只能得到外观。只换内容，颜色、圆角、字体对到第 5 步的变量；间距、细节、状态这些做工不动。成品是单个 HTML 文件（海报、独立的稿子）时没法直接装源码：组件文件夹里有 `原生.html`（原生单文件版，索引那一行会写「有原生单文件版」）的直接拿它改；没有的照源码改写成原生的 HTML、CSS、JS，尺寸、间距、状态一样一样照搬，并在 brief 第六段写明这一块是改写的。

**他挑完以后**，brief 加第六段：每块怎么做、选中的是库里哪一条、拿来以后改什么不改什么。样例见 `样例/brief-功能更新海报.md` 的第六段。后面的步骤发现这个选择影响了前面的段（尺寸、圆角、总长），回去改，记进修订记录。

用户不在、或说了「你定」：每块选推荐的；没有推荐的，选底层组件库和项目一致、描述最对得上的，记进 `代你做的决定.md`。

## 组件资料怎么查

顺序是：先查随 skill 带的组件库 `references/组件/目录.md`（配了 `私有组件索引` 的查那份，见下），标「推荐」的先用；没有合适的，再在「按页面类型选」找候选库，到「库清单」看怎么取用、要注意什么，然后打开库的官网找到具体组件和它的演示；都没有才手写。项目自己已有组件库的，见下面第 3 条。
标 ★ 的是作者常用的库，同类里先用它；标 ☆ 的是作者收藏过组件的库。资料核查日期是 2026-09-21，版本、许可和安装命令以官网当前内容为准。

## 先查组件目录

`references/组件/` 是作者的组件库，从各家开源组件库收来、统一移植成 React + Tailwind 的组件，有源码、能直接拷；只收了许可允许公开再分发的，每个的来源和许可证写在它的 `说明.md`，许可证原文在 `references/组件/许可证/`。索引分两层，不用整份读：

- `目录.md` 一个模块一行。页面这一块属于哪个模块（侧栏去「侧边栏」），就读那个模块的 `索引.md`。
- `<模块>/索引.md` 一个组件一行：结构、底层组件库、额外依赖、一句话描述、特征、英文关键词、原站。不确定在哪个模块时，直接 grep 所有模块的索引，命中一行就是一个组件。
- 标「**推荐**」的是作者看过效果、勾上的，同一结构里排在前面。有推荐的先用推荐的。
- 没勾过的条目是作者还没看到，不是看过否掉的，和下面「库清单」里的库放在一起比。
- 看「底层组件库」：项目已经用了一套（比如 shadcn/Radix），就不选底层是另一套的，见第 3 条。
- 本机配置：`~/.config/ui-design/config.json` 可以配三项，都可选，没有这个文件就全按没配处理：`组件演示`（本机跑着的组件演示服务地址）、`私有组件索引`（本机另一份组件库的 `目录.md` 所在目录）、`参考库`（见 research.md）。写法如 `{"组件演示": "http://127.0.0.1:4341", "私有组件索引": "/path/to/索引", "参考库": "/path/to/参考库"}`。
- 原始演示：配了 `组件演示` 的，单个组件开 `<组件演示>/?only=<id>`，几个并排开 `<组件演示>/?选型=侧栏:<id>,<id>;表格:<id>,<id>&标题=<页面名>`，都是能操作的真组件。挑选页上每个库里的候选都附上演示链接：写进选择页选项的 `links`（`[{ name: '原始演示', href: '<组件演示>/?only=<id>' }]`），显示在候选名字下面，新标签打开。
- 没配或打不开：附 说明.md 里的原站链接（原站一般有官方演示）；看不到效果就只凭描述选，并在挑选页上写明这一个没看到原始效果。
- 选中的点进 `说明.md` 看依赖、许可和怎么拿去用。
- 拿去用：React 项目把文件夹拷进来，装 说明.md 列的 npm 包，`@/ui`、`@/lib` 从 `_共用/` 拷或换成项目自己的同名组件；单个 HTML 页面有 `原生.html` 就拿它改，没有就照源码改写成原生 JS 和 CSS，交互逻辑照搬。两种都要把颜色、圆角、字体换成第 5 步定的变量（下面第 6 条）。
- 配了 `私有组件索引` 的，直接查那份：它是全集，随 skill 带的组件都在里面，另有许可受限的。随 skill 带的目录里也有的组件，说明.md 在这边同名的文件夹里；只在那份里的没有说明.md，依赖和许可看索引那一行和源码文件夹。这类组件可以用在自己的页面里，源码不能公开发布。
- 目录是作者的同步脚本生成的，不要手改。

## 怎么用现成组件

1. 用到库里组件的块，在 brief 第六段记清是哪一条。可以用下面这种表，也可以写成列表：「组件库条目」写目录里的路径，勾过的标「推荐」；没用目录里的写「无」。

   | 页面哪一块 | 组件库条目 | 哪个库的哪个组件 | 演示链接 | 怎么装 |
   | --- | --- | --- | --- | --- |
   | 侧栏导航 | 侧边栏/shadcn-sidebar-icon-collapse（推荐） | shadcn/ui · sidebar-07 | <组件演示>/?only=shadcn-sidebar-icon-collapse | 拷文件夹，依赖见 说明.md |
   | 日期选择 | 无 | shadcn/ui · Date Picker | https://ui.shadcn.com/docs/components/date-picker | shadcn CLI 把源码加进项目 |

2. 用命令安装或把源码复制进项目，不照着演示的样子手画。现成组件带着键盘操作、焦点管理和各种状态，照着画只能得到外观。本文件没有逐字命令，装之前打开该组件的官方页面，按页面当前的写法装，旧教程的 API 经常已经变了。
3. 项目已有组件库时，先用项目自己的，不引入第二个同类库。两套库会带来两套外观和全局样式冲突，两套弹层还会争夺焦点。先看项目的依赖和现有组件目录，确认已经有什么。
4. 浏览器原生的元素（`table`、`details`、`dialog`、各种 `input`、`select`）不算手写组件。一张普通的表格、一个带底色的状态标签，用原生元素加第 5 步的变量来做，清单里归到「直接写」，不用逐块问用户。要自己实现交互行为的才算手写：自定义下拉、日期选择、可拖拽排序。
5. 找不到合适的现成组件时，直接告诉用户：查过哪几个库、差在哪里，由用户决定手写还是换方案。勉强拼出来的组件和页面其他部分对不上，用户也无从知道这一块是手写的。
6. 装进来之后，把颜色、圆角、字体对到第 5 步定的变量。不同来源的组件各带默认主题，直接拼在一起会出现多种外观。组件内部的间距、状态和细节不动，那是它的做工。
7. 许可按条目看。免费组件的许可不自动覆盖同品牌的 Pro、模板和素材；「注意」栏写了许可的照着办，写「资料没写」的用前先查。

## 按页面类型选

| 页面类型 | 先看哪几个库 |
| --- | --- |
| React 业务后台、表单和管理工作台 | Ant Design · MUI · Mantine |
| 有独立品牌视觉的产品界面 | ★Base UI · ★shadcn/ui · Radix · React Aria |
| Vue / Nuxt 产品与后台 | Element Plus · Naive UI · Nuxt UI · PrimeVue |
| AI 对话、工具调用与工作区 | Kokonut UI · Beautiful UI · beUI · Cult UI |
| SaaS 官网和产品功能展示 | ☆Aceternity UI · ☆React Bits · Magic UI |
| 作品集、品牌首屏与创意展示 | ☆React Bits · Skiper UI · Rare UI |
| 日常控件增加细腻反馈 | Animate UI · Motion Primitives · Fluid Functionalism |
| 移动网页、混合应用或原生应用 | Vant · Ant Design Mobile · Ionic Framework · Tamagui · React Native Paper |
| 数据表格（要排序、筛选、编辑、分组的） | TanStack Table · AG Grid |
| 数据图表 | ★Recharts · Apache ECharts |
| 单个 HTML 文件、不能有构建步骤 | 先用浏览器原生的元素；要库就只看能用 CDN 引入的：Bootstrap · Apache ECharts · 98.css · daisyUI 的预生成 CSS |
| 手绘、复古或粗野风格 | Drawably · 98.css · Neobrutalism.dev · Dither Kit |
| 精确编排动画、材质或场景 | ★Motion · GSAP · Anime.js · Paper Shaders · Galacean Effects |
| 还没确定具体效果 | ★21st.dev · Uiverse · Codrops · Details.so |
| Toast 提示、密码输入这类单个控件（作者清单补充） | ★sonner · ★input-otp |
| 3D 效果、3D 地球（作者清单补充） | ★Three.js Examples · ★Cobe |
| 调 shadcn 主题、找现成页面区块（作者清单补充） | ★TweakCN · ★shadcn blocks |
| 架构图、流程图这类示意图（作者清单补充） | ★archify |

- 这些库不在同一层。先选应用基础（成套组件或无样式原语），再挑少量局部效果，两类可以一起用。无样式原语（Radix Primitives、Base UI、React Aria）装完没有外观，外观要自己写。AI 界面库只提供界面，模型调用、工具执行和权限要另接。移动端先分清是 Web 渲染还是原生渲染，再选库。
- 按想要的效果找：背景效果看 React Bits（运动）和 Paper Shaders（材质、纹理、光感）；官网的局部展示效果看 Magic UI，完整的滚动与空间表现看 Aceternity UI；状态切换的连续性看 Motion Primitives，展开式交互看 Cult UI，常用控件的动效看 Animate UI；图片与鼠标交互看 Skiper UI；没想好就先去 21st.dev 看页面区块，再去 Uiverse 看小组件。

## 库清单

「怎么取用」只写资料里写明的方式，逐字命令到官网查。链接是资料里给的官网。

### 作者常用（★）和收藏过组件的库（☆）

| 库 | 是什么 | 怎么取用 | 适合用在哪 | 注意 |
| --- | --- | --- | --- | --- |
| ★ [shadcn/ui](https://ui.shadcn.com/) | 可修改的 React 组件源码，通过 CLI 和 registry 分发 | shadcn CLI 把源码加进项目，常见基础是 React + Tailwind | SaaS、后台、AI 工具；要直接控制组件内部结构和样式时 | 官方源码 MIT，收费模板和相似域名另核。新项目默认基于 Base UI，Radix 继续支持，React Aria 可选。源码进项目后，同步官方更新由项目承担 |
| ★ [shadcn blocks](https://ui.shadcn.com/blocks) | shadcn 官方区块（作者清单原话） | 资料没写 | 资料没写 | 01 篇提醒：Blocks、registry 的分发能力与核心目录分开，第三方内容不自动属于官方 |
| ★ [TweakCN](https://tweakcn.com/) | shadcn 主题编辑（作者清单原话） | 资料没写 | 给 shadcn 项目调主题 | 许可、导出方式资料没写 |
| ★ [Base UI](https://base-ui.com/) | 无样式的 React 基础组件，以可组合部件交付 | 安装 `@base-ui/react`，按组件子路径导入 | 自己设计外观，又不想从头写表单、菜单、浮层、导航的交互 | MIT。只适合 React，外观全部自己写。它替代旧 `@mui/base`，旧包的 API 不能照搬 |
| ★ [21st.dev](https://21st.dev/) | 带 AI 提示词的组件集合（作者清单）；多位作者的组件和页面区块的发现平台（08 篇） | 逐条看条目的框架、依赖和安装方式 | 知道要做定价页、聊天入口或首屏，但没定视觉方向时找候选 | 没有统一许可，逐条看授权。只挑少量候选，装进来后统一字体、颜色、圆角 |
| ★ [Recharts](https://recharts.github.io/) | React 组件式图表，SVG 实现，图形、坐标轴、图例、提示层可组合 | npm 接入 | React 产品里的折线、面积、柱形、组合图；业务看板的图表模块 | MIT。只适合 React。容器尺寸和数据映射要显式处理，有 3.0 迁移指南。shadcn 的 Chart 是对它的包装，两者算一套图表 |
| ★ [archify](https://github.com/tt-a1i/archify/blob/main/README_ZH.md) | 图表（作者清单原话） | 资料没写 | 资料没写 | 许可、依赖资料没写。清单里它和 Recharts 都写「图表」，区别资料没写，用前打开链接确认 |
| ★ [sonner](https://github.com/emilkowalski/sonner) | Toast 渲染（作者清单原话） | 资料没写 | 需要 Toast 提示的地方 | 许可、依赖、支持的框架资料没写 |
| ★ [input-otp](https://input-otp.rodz.dev/) | 密码组件（作者清单原话） | 资料没写 | 资料没写 | 许可、依赖、支持的框架资料没写。源码在 https://github.com/guilhermerodz/input-otp |
| ★ [Motion](https://motion.dev/) | 通用动画引擎，有 JavaScript、React、Vue 入口；React 方向的前身是 Framer Motion | 按对应框架的官方文档安装，入口 https://motion.dev/docs/quick-start | 列表重排、详情展开、进入退出、拖拽；动画要和组件状态、布局、手势联动时 | 核心 MIT，Motion+ 的额外 API、示例、Motion UI 另计。同一个属性只交给一套动画机制管 |
| ★ [Three.js Examples](https://threejs.org/examples) | 3D 官方示例（作者清单原话） | 资料没写 | 找 3D 效果的参考实现 | 许可、取用方式资料没写。用前看文末「效果类组件什么时候别用」 |
| ★ [Cobe](https://cobe.vercel.app/) | 3D 地球（作者清单原话） | 资料没写 | 需要 3D 地球的地方 | 许可、依赖资料没写。用前看文末「效果类组件什么时候别用」 |
| ☆ [Aceternity UI](https://ui.aceternity.com/) | React 视觉组件、页面区块和模板 | 各组件页给出安装方式和源码；常见基础是 React、Tailwind、Motion，复杂效果另有依赖 | 落地页的首屏、功能介绍、定价、评价、导航；展示多张产品截图、用滚动讲产品 | 免费组件与 Pro/All-Access 的区块、模板并存，没有全站统一的 MIT，按条目看。要处理图片资源、响应式和减少动态效果 |
| ☆ [React Bits](https://reactbits.dev/) | 按效果挑选的 React 创意组件：文字动画、背景、图像、指针互动 | 复制源码或用 CLI 获取，有 JS/TS 与普通 CSS/Tailwind 共四种变体 | 品牌首屏、发布页、作品集里，让标题、封面或背景承担视觉重点 | MIT + Commons Clause：可用于商业产品，限制销售或再分发组件本身，Pro 另计。依赖随组件变化（如 Aurora 用 OGL）。Tilted Card 官方提示未针对移动端优化 |

作者收藏过下面这些组件，说明这类效果做得好。用不用仍按文末「效果类组件什么时候别用」判断，不因为收藏过就默认放进页面：Aceternity UI 的 [功能展示区块](https://ui.aceternity.com/blocks/feature-sections)、[Moving border](https://ui.aceternity.com/components/moving-border) 和 [Gooey Input](https://ui.aceternity.com/components/gooey-input) 输入框、[Terminal](https://ui.aceternity.com/components/terminal)、[导航栏](https://ui.aceternity.com/blocks/navbars)、[FAQ 折叠](https://ui.aceternity.com/blocks/faqs/frequently-asked-questions-with-accordion)、[Draggable Card](https://ui.aceternity.com/components/draggable-card)、[Comet Card](https://ui.aceternity.com/components/comet-card)、[3D Globe](https://ui.aceternity.com/components/3d-globe)；React Bits 的 [水波纹](https://reactbits.dev/animations/ripple-distortion)。

### 应用基础：成套组件与无样式原语

| 库 | 是什么 | 怎么取用 | 适合用在哪 | 注意 |
| --- | --- | --- | --- | --- |
| [Ant Design](https://ant.design/) | 面向企业 Web 产品的 React 组件体系 | npm 安装 `antd` | 后台、工作台、管理工具；查数据、修改、审批、批量操作 | 核心 MIT。ProTable、ProForm、Charts、Mobile、Ant Design X 是独立项目，另行接入和核查许可 |
| [MUI](https://mui.com/) | React 组件家族：Material UI 是带样式的基础组件（Material Design 2），MUI X 是高级数据组件 | 安装 `@mui/material`，MUI X 按需另装 | 整套应用遵循 Material 规则，后续要加数据网格、日期、图表 | Material UI 和 X Community 是 MIT，X Pro/Premium 是商业许可。默认样式依赖 Emotion |
| [Mantine](https://mantine.dev/) | React 组件体系，带表单、命令搜索、通知、编辑器等官方扩展 | 按框架指南安装 `@mantine/*` 并引入对应 CSS，用 MantineProvider 管主题 | SaaS、内部工具、设置页、编辑界面 | 官方包 MIT，第三方插件另看条款 |
| [Radix](https://www.radix-ui.com/) | React 组件家族：Primitives 是无样式交互底座，Themes 是带默认外观的成品组件 | Primitives 安装 `radix-ui` 或独立组件包；Themes 安装 `@radix-ui/themes`、引入 CSS、配置 Theme | 产品后台、设置页、编辑器 | 两者都是 MIT。先定用哪一层，避免一个项目里维护两套外观。Primitives 的颜色、动画参数、标签要自己提供 |
| [React Aria](https://react-aria.adobe.com/) | Adobe 的无样式 React 交互基础 | 通常安装 `react-aria-components` | 多语言产品、复杂日期选择、集合与拖放 | Apache-2.0。带 Adobe 外观的是上层的 React Spectrum；第三方 Spectrum UI 是另一个项目 |
| [Headless UI](https://headlessui.com/) | Tailwind Labs 的无样式组件，有 React 和 Vue 版 | 安装 `@headlessui/react` 或 `@headlessui/vue` | 菜单、弹窗、组合选择、折叠这几类常见交互，样式自己写 | MIT，Tailwind Plus 付费资源另看。不含完整的日期、颜色、企业网格。Vue 版功能不一定与 React v2 同步 |
| [Element Plus](https://element-plus.org/) | Vue 3 业务组件库 | 安装 `element-plus`，整体注册或按需导入 | 中文管理后台、审批、数据录入 | 核心 MIT，外部后台模板另看授权。Vue 2 的 Element UI 不能只换包名迁移 |
| [Naive UI](https://www.naiveui.com/) | Vue 3 组件库，主题用带类型的配置对象管理 | npm 安装 `naive-ui`，无需另行导入组件 CSS | 数据工作台、设置页、表单密集的产品 | 核心 MIT。部分 Result 图形用 Twemoji，另看 CC-BY 条款 |
| [Nuxt UI](https://ui.nuxt.com/) | 带样式的 Vue 组件与应用布局，普通 Vue 项目也能用 | Nuxt 通过模块接入；普通 Vue 有 Vite 和 Inertia 路线 | 官网、文档、登录后工作区、AI 对话共用一套外观的产品 | v4 起是统一的 MIT 开源库。采用 Tailwind 4，框架版本要匹配 |
| [PrimeVue](https://primevue.dev/) | Vue 企业组件套件，表格、树表、日期、流程、文件类组件多 | 按当前 Vite 或 Nuxt 文档安装，并配置主题与许可 | 筛选、编辑、批量操作多的数据页面 | 当前 v5 采用 PrimeUI 许可：Community 要符合资格，其他组织按 Commercial 评估；旧 MIT 版本保留原授权。用前先核许可 |
| [Reka UI](https://reka-ui.com/) | Vue 的无样式交互原语，是原 Radix Vue 在 v2 的新名称 | 安装 `reka-ui`，按需组合子组件 | Vue 项目自己做组件外观：弹层、选择、日期、树、导航 | MIT。外观全部自己写。它不能替换 React 的 Radix |
| [Bits UI](https://bits-ui.com/) | Svelte 的无样式原语 | 安装 `bits-ui`，自己提供样式 | Svelte 项目的选择器、弹层、菜单、日期、命令面板 | MIT。当前 v2 基于 Svelte 5 |
| [daisyUI](https://daisyui.com/) | Tailwind 之上的语义化 CSS 类（button、card、input 等），也可用预生成 CSS | 通常作为 Tailwind 插件安装 | 多框架或服务端 HTML 项目，统一按钮、表单和页面主题 | 本体 MIT，商业模板另核。只交付外观和状态样式，复杂行为由应用实现 |
| [Bootstrap](https://getbootstrap.com/) | 面向 HTML 的响应式布局、常规组件和部分交互插件 | CDN 或 npm 引入 | 服务端模板、传统网站、已采用其样式约定的系统 | 代码 MIT，文档 CC BY 3.0。它的插件和 React、Vue、Angular 同时修改同一 DOM 可能冲突 |

### 移动端、表格与图表

| 库 | 是什么 | 怎么取用 | 适合用在哪 | 注意 |
| --- | --- | --- | --- | --- |
| [Vant](https://vant-ui.github.io/vant/) | Vue 移动网页的控件集合，主线面向 Vue 3 | npm 包 `vant`，按需引入组件和样式 | 手机表单、服务流程、商品或订单列表 | MIT。Vue 2 旧版、Vant Weapp、社区 React Vant 是不同的版本或项目 |
| [Ant Design Mobile](https://mobile.ant.design/) | React 移动 Web 的表单、列表和手势组件 | 安装 `antd-mobile` | 服务办理、交易流程、应用内 H5 | MIT。和桌面 Ant Design 是不同的包和组件接口 |
| [Ionic Framework](https://ionicframework.com/) | 用 Web 技术做移动应用的组件与导航体系，核心是 Web Components，有 React、Vue、Angular 集成 | 按框架安装集成包并引入核心样式，原生能力可配合 Capacitor | 移动网页、PWA、混合应用，连应用外壳和导航一起做 | 框架 MIT，云服务和商业支持另算。放进原生容器后，界面仍是 Web 渲染 |
| [Tamagui](https://tamagui.dev/) | 让 React Web 与 React Native 共享设计变量、组件和适配规则 | 安装包名资料没写；需要 Provider、配置和主题 | 明确要同时覆盖 Web 和原生，并长期维护一套品牌体系 | 开源核心 MIT，Pro、Starter 和付费复制资源按各自条款。只做一个网站时，配置成本可能超过收益 |
| [React Native Paper](https://oss.callstack.com/react-native-paper/) | React Native / Expo 的 Material 组件套装 | 安装 `react-native-paper`，按 Expo 或普通 RN 指南配置 PaperProvider | 采用 Material 语言的 RN 产品 | MIT。稳定 5.x 与预览 6.x 的 API 不混用。纯 Web 项目先看 Web 专用库 |
| [TanStack Table](https://tanstack.com/table/latest) | 无默认 DOM 的表格引擎：排序、筛选、分组、分页、列状态 | 安装包名资料没写；React 适配包要求 React 18+ | 表格的外观和信息结构要完全自己设计 | MIT。官方 latest 为 v9，旧 v8 示例不能直接当现用法。装完不会出现一张现成的表格 |
| [AG Grid](https://www.ag-grid.com/) | 自带渲染、主题和编辑交互的数据网格，有 React、Angular、Vue 3 集成 | 安装包名资料没写 | 用户在表格里筛选、编辑、分组、分析、导出 | Community 及框架包 MIT，Enterprise 是商业许可。简单列表用不上它的复杂度 |
| [Apache ECharts](https://echarts.apache.org/) | 框架无关的配置式可视化库 | npm 或 CDN | 关系、层级、地理等多类型图表和复杂联动 | Apache-2.0。初始化、resize 和销毁要自己管理；第三方框架封装和 GL 扩展另核 |

### 日常交互与 AI 界面（都是 React）

| 库 | 是什么 | 怎么取用 | 适合用在哪 | 注意 |
| --- | --- | --- | --- | --- |
| [Animate UI](https://animate-ui.com/) | 给 React/shadcn 风格界面加动效的源码组件：动画原语、带基线样式的组件、动态图标 | 通过 registry / CLI 复制源码 | 展开、切换、反馈显得生硬的常规控件 | 许可文件是 MIT + Commons Clause，README 只写了 MIT。基础是 React、TypeScript、Tailwind、Motion |
| [Motion Primitives](https://motion-primitives.com/) | 基于 React、Motion、Tailwind 的动效组件：文字出现、卡片展开、工具栏伸展 | 按官方页面安装或复制源码 | 阅读、笔记、详情预览、轻工具里的内容切换 | MIT。README 标明 beta，记录使用的版本和本地改动。它和 Motion 引擎是两个项目 |
| [Fluid Functionalism](https://www.fluidfunctionalism.com) | React/shadcn registry，做接近、悬停、选中、切换的连续微交互 | 通过 @fluid registry 按组件安装，有 Radix 版和 Base UI 版 | 设置面板、AI 工具、侧栏等要反复选择的界面 | MIT。栈含 React、Tailwind v4、Framer Motion。默认字重动画依赖 Inter 可变字体，中文字体要另处理；接近悬停在触屏上不成立 |
| [Kokonut UI](https://kokonutui.com/) | React 组件集合，输入、搜索和局部反馈按钮 | 复制源码或 shadcn 安装 | AI 提示输入框、搜索入口、关键按钮 | 公开仓库 MIT，Pro 另付费。栈为 React、Tailwind、Motion。模型、上传、消息保存和真实搜索要自己接 |
| [Beautiful UI](https://www.beautifului.dev/) | 面向 Agent 界面的结构原语：思考、执行、审批、结果 | 通过官方 registry 引入 | AI 产品要展示正在做什么、用了哪些工具、哪里要人决定 | 代码 MIT，但 SidebarNav 用付费的 Central Icons，要授权或替换。栈为 React、Next.js App Router、TypeScript、Tailwind 4。SSE、工具事件、审批要自己实现 |
| [beUI](https://beui.dev/) | React 源码集合：面板形变、弹性反馈、AI Agent 界面区块 | shadcn registry 或复制 | 钱包、设置页、生产力工具里要有触感的操作 | 公开组件 MIT，Pro 的完整区块、模板另付费。官网面向 React 19 / Tailwind 4，旧项目先核依赖 |
| [Cult UI](https://www.cult-ui.com/docs) | 按钮、卡片、可展开工具容器、浮动导航、营销 Hero | 资料只写「采用 React/shadcn 分发」 | 少量关键操作和品牌表达 | 公开仓库 MIT，外链的付费 blocks、templates 另看条款。Motion、Tailwind 等依赖随组件不同 |

### 展示效果与强风格

| 库 | 是什么 | 怎么取用 | 适合用在哪 | 注意 |
| --- | --- | --- | --- | --- |
| [Magic UI](https://magicui.design/) | React 展示页面的动效源码集合，官方定位是 shadcn/ui 的补充 | 按条目安装 registry 源码或手工复制 | SaaS 官网、AI 产品介绍、功能区、集成展示（Bento、评价列表、设备画框、连接图） | 公开仓库 MIT，Pro 区块和模板另售。连续动画要有静态呈现。和 shadcn/ui 搭配时统一圆角、边框和品牌色 |
| [Skiper UI](https://skiper-ui.com/) | React 与 shadcn 生态的特色交互集合：图片、指针、状态容器 | 按官方条目通过 registry 获取源码 | 作品集、摄影站、创作者主页；给工具产品做一个重点入口 | 分 Free 和 Premium，图片类代表组件含付费内容。部分免费条目要求署名，资料没确认全站是 MIT |
| [Rare UI](https://www.rareui.com/) | React 特色源码组件，做带形态变化的小交互 | 按组件用 shadcn CLI 安装 | 轻工具、AI 界面、个人作品里加一两个记忆点 | 仓库写 MIT，页面又要求不要当作自己的套件转售，两处都要读。项目较年轻 |
| [Vue Bits](https://vue-bits.dev/) | React Bits 的官方 Vue 移植 | jsrepo CLI 或复制 Vue 源码 | Vue/Nuxt 的作品集、品牌首屏、活动页 | MIT + Commons Clause。目录和 API 可能与 React 版不同步，依赖随组件变化 |
| [Inspira UI](https://inspira-ui.com/) | Vue/Nuxt 的社区展示组件集合 | 按当前安装文档使用对应 registry | Vue 项目加卡片层次、连续展示、背景和文本效果 | MIT。保留 v1/v2 两套文档，复制时匹配版本。某些 Nuxt 示例用 ClientOnly，普通 Vue 要调整 |
| [Neobrutalism.dev](https://www.neobrutalism.dev) | 按 shadcn 分发方式组织的 React 组件集合，粗边框、实色、硬阴影 | registry 或手工复制，先配置全局主题 | 创意工具、年轻品牌、个人站、轻业务应用；整套界面都用这种风格时 | MIT。主线用 React 19、Tailwind 4，2026 年 9 月由 Radix 转向 Base UI。更新日志已移除暗色模式 |
| [Drawably](https://github.com/danielwh2/drawably) | 给控件和文字标注加手绘 SVG 外观，可装饰原生元素，也有 React 包装 | 安装 `drawably` 并导入脚本和 CSS | 学习工具、草稿编辑、个人网站 | MIT。连续笔迹集中在少量重点，中文字体要和线条一起选 |
| [98.css](https://jdan.github.io/98.css/) | Windows 98 风格的纯 CSS 外观库 | CSS 链接或 npm 引入 | 怀旧展示、浏览器桌面模拟、个人作品 | MIT。没有 JavaScript 行为，Tabs、拖拽、缩放自己补。要处理它的全局样式对现有控件的影响 |
| [Dither Kit](https://www.tripwire.sh/dither-kit) | 面向 shadcn/ui 项目的 Canvas 点阵颗粒图表、头像、按钮、渐变 | 官方 CLI 或 registry 导入 | 品牌化数据展示、科技风落地页 | 资料没核到统一的许可文本，正式使用前确认授权。需要 Tailwind 与 shadcn 项目。API 类似 Recharts，但不能直接替换 Recharts |
| [mdxcn](https://mdxcn.dev/) | 用于 MDX 的 React 图形组件：表格、流程、树、时间线、指标 | 在已有 shadcn 项目里通过 registry 按名称复制源码 | 技术文档、复盘、方案比较、知识报告 | MIT。通常配合 Motion。它不是一个整体安装的 npm 包 |

### 动画引擎、材质与场景

| 库 | 是什么 | 怎么取用 | 适合用在哪 | 注意 |
| --- | --- | --- | --- | --- |
| [GSAP](https://gsap.com/) | 框架无关的 JavaScript 动画工具集：tween、timeline，插件扩展滚动、SVG、文字、拖拽 | npm 或分发脚本，按需注册插件 | 多个对象按精确顺序运动；用滚动控制一段产品演示 | 全库免费，但许可不是 MIT，保留官方条款。React 等环境在卸载时清理动画 |
| [Anime.js](https://animejs.com/) | 通用 JavaScript 动画引擎：时间线、拖拽、布局、文本 | 按当前文档安装所需模块 | 不绑定组件框架，自己编排图形和文字的节奏 | MIT。旧版教程和当前 API 有差异 |
| [Transitions.dev](https://transitions.dev/) | 产品界面过渡配方（带命名空间的 CSS 与语义变量），配有 CLI | 用 CLI 按名称添加 | 外观和功能已有，改善卡片、图标、菜单、加载的状态切换 | CLI 是 MIT，配方按站点条款：授权后可用于产品，限制重新打包销售。按条目核对免费还是 Pro |
| [Paper Shaders](https://shaders.paper.design/) | 网页 Canvas 着色器库：金属、玻璃、颗粒等材质 | 原生 JavaScript 包 `@paper-design/shaders`，另有 React 包 | 品牌标志、首屏背景、视觉封面、少量重点区域 | Apache-2.0。早期版本可能有破坏性变更，锁定依赖。多个画布、像素密度和分辨率影响负载，准备静态或低强度方案 |
| [ShaderGradient](https://shadergradient.co/) | 动态三维渐变（平面、球体、水面），有 React 渲染器 | 核心包 `@shadergradient/react` | 欢迎页、局部封面的背景 | README 声明 MIT。依赖 Three.js、React Three Fiber，按官方兼容矩阵匹配版本。保留低动态版本 |
| [ThreeUI](https://threeui.com/) | 视觉组件和场景集合：背景、着色器、图形、首屏、完整落地页 | 安装 `@designcodeio/threeui` 并导入共享 CSS，或复制 Community 源码 | 产品故事、品牌发布、实验性网站 | Community 代码 MIT，字体、第三方运行库、远程预览媒体另有边界，Pro/Beta 源码不在公开包里。检查资源体积、触屏退化、停止播放方式和载入失败状态 |
| [Galacean Effects](https://www.galacean.com/effects/) | 动效制作与播放体系：设计师在编辑器制作，运行时加载场景数据 | Web 安装 `@galacean/effects`，创建 Player 后用 loadScene 加载 | 有设计师参与的复杂粒子、角色形变、三维演出 | 运行时 MIT，Spine 插件和素材另看条款。只做按钮反馈或输入聚焦时，用 CSS 或 Motion |

### 找参考的平台

| 库 | 是什么 | 怎么取用 | 适合用在哪 | 注意 |
| --- | --- | --- | --- | --- |
| [Uiverse](https://uiverse.io/) | 社区提交的单个界面元素：按钮、开关、输入框、加载提示 | 复制 HTML/CSS 或 Tailwind，部分条目有 React、Figma 入口 | 页面结构已定，只给一个小元素换表现 | UI elements 是 MIT，采用时保留许可与署名。不同条目不一定能直接组合 |
| [Codrops](https://tympanus.net/codrops/) | 创意动效的文章、教程和演示 | 源码入口按具体教程查找 | 现成组件表达不了的画廊、滚动叙事、品牌体验；学习实现机制 | 可下载的 Demo 默认 MIT（另有声明的除外），图片和字体不在内。整段复制会带进不需要的依赖和布局假设 |
| [Details.so](https://www.details.so/) | 真实网站参考（Inspo）加可复制的实现资源（Vault） | Vault 以 HTML/CSS/JavaScript 为主，接入 React 要改生命周期和路由处理 | 品牌站、产品官网的导航、首屏、转场细节 | 有 Starter、Pro、Max、Team 等计划，资源权益看现行定价页。收录的真实网站不提供源码 |

## 效果类组件什么时候别用

背景特效、3D、鼠标跟随这类效果，作者收藏过不少（鼠标探照灯、拖拽卡片、3D 地球、水波纹），可以用。遇到下面的情况，改用静态画面或普通过渡。

- 一屏已经有一个主效果时，不加第二个。资料对 React Bits、Vue Bits 的建议都是同屏只留一个主要运动来源，读者要先看懂内容。
- 背景上要放正文或密集信息时，不用连续运动的背景。连续背景要让位于文字；信息密集的工具里，动态渐变只用在欢迎页或局部封面。
- 高频操作的页面（表单录入、后台、反复点击的控件），不用强指针追踪、大幅弹性和持续运动。这类效果会干扰输入，用户还在编辑时文本会变得难以定位。
- 主要在手机上看的页面，不用依赖鼠标悬停或鼠标位置的效果，要用就另做触屏方案。接近悬停、跟随鼠标倾斜在触屏上不成立。
- 简单信息页不用完整 3D 场景、长滚动演出或多个渲染层。完整场景带来更多资源和运行成本，多个画布和高像素密度会加重负载。确定要用，就准备静态或低强度版本，并处理载入失败和「减少动态效果」设置。
- 按钮反馈、输入聚焦、换悬停色这类小变化，用 CSS 过渡，不为它引入动画引擎。任务规模和工具不匹配，还多一套要维护的机制。
- 关键文字、链接和操作结果用真实文本和控件写出来，画布、透视和光效只做装饰。装饰画布承担不了可读文字和操作标签。
- 不把多个来源里最醒目的效果拼在同一页。先定页面整体气质，再挑一类表现，页面才不会变成不同作者风格的拼贴。
