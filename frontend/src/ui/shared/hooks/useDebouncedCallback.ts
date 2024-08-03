import { useEffect, useRef } from 'react'

export function useDebouncedCallback(callback: () => void, delayMs: number) {
  const pendingCall = useRef<ReturnType<typeof setTimeout>>()
  useEffect(() => {
    return () => {
      clearTimeout(pendingCall.current)
    }
  }, [])
  return () => {
    clearTimeout(pendingCall.current)
    pendingCall.current = setTimeout(callback, delayMs)
  }
}
