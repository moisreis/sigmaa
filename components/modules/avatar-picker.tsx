'use client'

import { useEffect, useRef, useState } from 'react'
import Button from './button'
import s from './avatar-picker.module.scss'

export default function AvatarPicker({ currentUrl }: { currentUrl?: string | null }) {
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

  const src = preview ?? currentUrl

  return (
    <div className={s.picker}>
      {src ? (
        <img className={s.picker__preview} src={src} alt="Profile picture preview" />
      ) : (
        <div className={s.picker__preview} />
      )}
      <input
        ref={inputRef}
        type="file"
        name="avatar"
        accept="image/png,image/jpeg,image/webp"
        hidden
        onChange={(event) => {
          const file = event.target.files?.[0]
          setPreview(file ? URL.createObjectURL(file) : null)
        }}
      />
      <Button
        label="Enviar foto"
        size="compact"
        variant="secondary"
        onClick={() => inputRef.current?.click()}
      />
    </div>
  )
}
