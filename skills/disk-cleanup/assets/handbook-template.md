# 清理手册

这台 Mac 怎么查空间、哪些东西能清、怎么清才安全、哪些你定了不动。每次清理前先读这份，清完把新学到的补进来。

## 怎么查

1. 整盘：`df -h /`，`diskutil apfs list`。VM 卷是交换空间，只能靠重启释放；Preboot、Recovery 由系统管理。
2. 一层层钻：`mo analyze <路径>`，或 `du -sh <目录>/* | sort -rh`。
3. 注意 APFS 克隆：按路径统计的大小会把共享的数据重复计算（比如 Chrome 的签名副本按路径算上百 G，实际只占几 G）。拿不准时，按版本或内容去重后再估。

## 你定了不动的

路径一列用反引号括起来，脚本按它跳过；说不出路径的只写「什么」，清理前人工对一遍。

| 什么 | 路径（脚本按它跳过） | 定的时间 |
| --- | --- | --- |

## 常见大头怎么清

| 什么 | 在哪 | 怎么清 | 注意 |
| --- | --- | --- | --- |
| Chrome 签名副本 | `/private/var/folders/…/X/com.google.Chrome.code_sign_clone` | 删版本不是当前 Chrome、且 `lsof +D` 没有占用的 | Chrome 每次更新后都会再积累 |
| 交换空间 | VM 卷 | 只能重启 | 退出应用不一定能还回磁盘 |
| uv 缓存 | `~/.cache/uv` | `uv cache clean` | 已建好的虚拟环境不受影响 |
| pnpm 仓库 | `~/Library/pnpm/store` | `pnpm store prune` | 只删没有项目引用的包；先删完没用的 node_modules 再跑，效果最好 |
| npm 下载缓存 | `~/.npm/_cacache` | 直接删 | `~/.npm/_npx` 可能有 MCP 服务在用，别删 |
| 自动化测试浏览器 | `~/Library/Caches/ms-playwright`、`~/.cache/puppeteer` | 每类留最新版本；Playwright 在 `ms-playwright/.links` 里登记着的包要的版本也留 | 删了别的项目要用的版本，那个项目截图会报找不到浏览器，要在项目里重跑 `npx playwright install` |
| 浏览器网页缓存 | `~/Library/Caches/<浏览器>`、`<浏览器>/User Data` 下的 Service Worker、GPUCache | 退出浏览器后删 | 登录、书签、标签页不受影响 |
| VS Code | `Code/CachedExtensionVSIXs`、`Code/logs` 里旧的、`~/.vscode/extensions` 里的旧版本插件 | 直接删 | 当天的日志、还有会话在用的插件版本不删 |
| 依赖目录 | 各项目的 node_modules、.venv、.next | 很久没动的项目删 | 删前 `lsof +D` 看有没有服务在跑；要用时 npm/pnpm install |
| Claude Code 会话临时目录 | `/private/tmp/claude-<uid>/<项目>/<会话>` | 会话结束后可删 | 会话记录 24 小时内还在更新的不动 |

## 要你自己做的

- **VS Code 的图片缓存**：先完全退出 VS Code，打开「终端」粘贴：

  ```
  rm -rf ~/Library/Application\ Support/Code/WebStorage/*/CacheStorage
  ```

  只删插件显示图片时存的临时副本，设置、插件、登录都不受影响。

## 查重和核对时的坑

- 判断「项目没改过、可以直接删」前先 `git status`，看有没有本地改动。
- 删 git 跟踪的文件会在仓库留下未提交的删除，只删没跟踪的。
- 删 Java、Python 这类运行环境前，先看它是不是系统默认在用的那个（`/usr/libexec/java_home`）。
- 子 agent 说「能删」「没改过」的结论要逐条抽查，常有错。
- 压缩包和文件夹比内容：中文文件名在压缩包里常有编码问题，按每个文件的大小 + CRC 比，不按文件名比。

## 传备份盘

- 挂载：在 Finder 里挂上以后，路径写进配置的 `backup_mount`。Claude Code 里写网络盘要关沙箱。
- 怎么传：用 skill 的 `scripts/backup_copy.sh`。它用 `rsync -rt --inplace --exclude .DS_Store`，传完逐个比 SHA-256，全部一致才提示可以删本机。
- 每个备份文件夹放一份 说明.md：里面有什么、本机原路径、怎么拷回去。
- 传完记进备份记录，再删本机。
