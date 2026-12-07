// 代替 @radix-ui/react-use-controllable-state（没装）：同签名的小 hook。
// 传了 prop 就受控，没传就用内部 state；setValue 时都会调 onChange
import { useCallback, useRef, useState } from "react"

export function useControllableState<T>({
  prop,
  defaultProp,
  onChange,
}: {
  prop?: T
  defaultProp: T
  onChange?: (value: T) => void
}): [T, (value: T) => void] {
  const [uncontrolled, setUncontrolled] = useState(defaultProp)
  const isControlled = prop !== undefined
  const value = isControlled ? prop : uncontrolled
  const onChangeRef = useRef(onChange)
  onChangeRef.current = onChange

  const setValue = useCallback(
    (next: T) => {
      if (!isControlled) setUncontrolled(next)
      if (next !== value) onChangeRef.current?.(next)
    },
    [isControlled, value]
  )

  return [value, setValue]
}
