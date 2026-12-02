import { useState } from 'react'
import { useFlag } from '@/lib/useFlag'

export function useAddOrEdit<T>() {
  const addForm = useFlag()
  const [editing, setEditing] = useState<T | null>(null)
  const closeEditing = () => setEditing(null)

  function startAdding() {
    closeEditing()
    addForm.toggle()
  }

  function startEditing(item: T) {
    addForm.close()
    setEditing(item)
  }

  return { addForm, editing, closeEditing, startAdding, startEditing }
}
