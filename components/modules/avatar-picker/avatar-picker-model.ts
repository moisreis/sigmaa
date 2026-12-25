import { useEffect, useRef, useState, type ChangeEvent } from 'react'

export interface AvatarPickerProps {
  currentUrl?: string | null
}

export function useAvatarPickerModel({ currentUrl }: AvatarPickerProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [preview, setPreview] = useState<string | null>(null)

  useEffect(() => {
    const form = inputRef.current?.form
    const clear = () => setPreview(null)
    form?.addEventListener('reset', clear)
    return () => form?.removeEventListener('reset', clear)
  }, [])

  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview)
    },
    [preview],
  )

  const onChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    setPreview(file ? URL.createObjectURL(file) : null)
  }

  const openFilePicker = () => inputRef.current?.click()

  return {
    inputRef,
    src: preview ?? currentUrl,
    onChange,
    openFilePicker,
  }
}
