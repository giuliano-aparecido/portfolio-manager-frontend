import { useState } from 'react'

export function useFlag(initial = false) {
  const [isOn, setIsOn] = useState(initial)
  return {
    isOn,
    open: () => setIsOn(true),
    close: () => setIsOn(false),
    toggle: () => setIsOn(!isOn),
  }
}

export type Flag = ReturnType<typeof useFlag>
