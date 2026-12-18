import { useEffect, useState } from 'react'

/**
 * `read()` every `ms`, as state: for values that live outside React (the party's peer list).
 * A snapshot, not a re-render tick: the React Compiler memoizes reads of module state.
 */
export function usePoll<T>(read: () => T, ms: number): T {
  const [value, setValue] = useState(read)
  useEffect(() => {
    const id = setInterval(() => setValue(read()), ms)
    return () => clearInterval(id)
  }, [read, ms])
  return value
}
