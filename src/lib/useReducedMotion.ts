import { useEffect, useState } from 'react'
import { AccessibilityInfo } from 'react-native'

export function useReducedMotion(): boolean {
  const [reducedMotion, setReducedMotion] = useState(true)

  useEffect(() => {
    let active = true
    let changed = false
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', (value) => {
      changed = true
      setReducedMotion(value)
    })
    AccessibilityInfo.isReduceMotionEnabled().then((value) => {
      if (active && !changed) setReducedMotion(value)
    }).catch((error: unknown) => {
      console.warn('Não foi possível verificar a preferência de movimento reduzido.', error)
    })
    return () => {
      active = false
      subscription.remove()
    }
  }, [])

  return reducedMotion
}
