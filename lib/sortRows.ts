import { useState } from 'react'

export type SortDir = 'asc' | 'desc'

type SortValue = string | number | null

/** Sorts a copy of `rows`; rows whose value is null go last in either direction. */
export function sortRows<T, K extends string>(
  rows: T[],
  key: K,
  dir: SortDir,
  accessors: Record<K, (row: T) => SortValue>,
): T[] {
  const accessor = accessors[key]
  return [...rows].sort((a, b) => compareWithMissingLast(accessor(a), accessor(b), dir))
}

function compareWithMissingLast(a: SortValue, b: SortValue, dir: SortDir) {
  if (a === null || b === null) return Number(a === null) - Number(b === null)
  return compareInDirection(a, b, dir)
}

function compareInDirection(a: string | number, b: string | number, dir: SortDir) {
  if (typeof a === 'string' && typeof b === 'string') {
    return dir === 'asc' ? a.localeCompare(b) : b.localeCompare(a)
  }
  return dir === 'asc' ? (a as number) - (b as number) : (b as number) - (a as number)
}

export function useSortState<K extends string>(initialKey: K, initialDir: SortDir = 'asc') {
  const [key, setKey] = useState<K>(initialKey)
  const [dir, setDir] = useState<SortDir>(initialDir)

  function toggle(newKey: K, switchDir: SortDir = 'asc') {
    if (key === newKey) {
      setDir(dir === 'asc' ? 'desc' : 'asc')
    } else {
      setKey(newKey)
      setDir(switchDir)
    }
  }

  return [key, dir, toggle] as const
}
