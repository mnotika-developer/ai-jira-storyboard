import { useEffect, useState } from 'react'


export function useLocalStorage(
  key,
  initialValue
) {
  const [value, setValue] =
    useState(() => {
      try {
        const raw =
          localStorage.getItem(key)

        if (raw !== null) {
          return JSON.parse(raw)
        }
      } catch {
        // Fall through to initial value
      }

      return initialValue
    })


  useEffect(() => {
    try {
      localStorage.setItem(
        key,
        JSON.stringify(value)
      )
    } catch {
      // Ignore write failures (quota, private mode)
    }
  }, [key, value])


  return [value, setValue]
}