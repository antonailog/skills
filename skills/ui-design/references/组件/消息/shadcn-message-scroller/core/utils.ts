// 来源：https://github.com/shadcn-ui/ui/tree/main/packages/react/src （@shadcn/react 0.3.1 的 message-scroller 与 use-render，MIT）；npm 包没装，源码原样搬进来，只改了 use-render 的相对路径
import * as React from "react"

function useLatest<T>(value: T) {
  const ref = React.useRef(value)

  ref.current = value

  return ref
}

export { useLatest }
