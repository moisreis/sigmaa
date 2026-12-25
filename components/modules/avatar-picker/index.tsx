'use client'

import Button from '../button'
import s from './avatar-picker.module.scss'
import { useAvatarPickerModel, type AvatarPickerProps } from './avatar-picker-model'

export type { AvatarPickerProps }

/**
 * @summary
 * Renders a profile picture picker with live preview.
 *
 * @param props - Props of the component.
 * @param props.currentUrl - Current avatar image URL, or null.
 *
 * @returns The rendered avatar picker element.
 *
 * @example
 * ```tsx
 * <AvatarPicker currentUrl={null} />
 * ```
 */
export default function AvatarPicker(props: AvatarPickerProps) {
  const model = useAvatarPickerModel(props)

  return (
    <div className={s.picker}>
      {model.src ? (
        <img className={s.picker__preview} src={model.src} alt="Profile picture preview" />
      ) : (
        <div className={s.picker__preview} />
      )}
      <input
        ref={model.inputRef}
        type="file"
        name="avatar"
        accept="image/png,image/jpeg,image/webp"
        hidden
        onChange={model.onChange}
      />
      <Button
        label="Enviar foto"
        size="compact"
        variant="secondary"
        onClick={model.openFilePicker}
      />
    </div>
  )
}
