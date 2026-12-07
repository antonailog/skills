// 移植：HextaUI 的浮层默认挂到 body，这里挂到带 .hextaui-menubar-scope 的容器里，才能吃到 hextaui-menubar.css 里的字号和主题变量
let el: HTMLElement | null = null

export function hxPortal(): HTMLElement | undefined {
  if (typeof document === "undefined") return undefined
  if (!el || !el.isConnected) {
    el = document.createElement("div")
    el.className = "hextaui-menubar-scope"
    el.setAttribute("data-hextaui-menubar-portal", "")
    document.body.appendChild(el)
  }
  return el
}
