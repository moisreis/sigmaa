'use client'

import { cva } from 'class-variance-authority'
import s from './avatar.module.scss'
import { useAvatarModel, type AvatarProps } from './avatar-model'

export { getInitials } from './avatar-model'
export type { AvatarProps }

const avatarVariants = cva(s.avatar, {
  variants: {
    size: {
      compact: s.avatar__compact,
      normal: s.avatar__normal,
      large: s.avatar__large,
      extra_large: s.avatar__extra_large,
    },
    shape: {
      square: null,
      circle: s.avatar__circle,
    },
    tone: {
      primary: s.avatar__primary,
      secondary: s.avatar__secondary,
      success: s.avatar__success,
      alert: s.avatar__alert,
      danger: s.avatar__danger,
      neutral: s.avatar__neutral,
    },
  },
  defaultVariants: {
    size: 'normal',
    shape: 'square',
  },
})

/**
 * @summary
 * Renders a user avatar with image or name initials fallback.
 *
 * @param props - Props of the component.
 * @param props.name - Display name used for initials and label.
 * @param props.src - Image source URL/object, or null.
 * @param props.size - Visual size variant.
 * @param props.shape - Visual shape variant.
 * @param props.tone - Color tone, or `auto` to derive from name.
 * @param props.className - Optional extra class name.
 *
 * @returns The rendered avatar element.
 *
 * @example
 * ```tsx
 * <Avatar name="Ana Silva" src={null} />
 * ```
 */
export default function Avatar(props: AvatarProps) {
  const model = useAvatarModel(props)

  return (
    <span
      role="img"
      aria-label={props.name}
      className={avatarVariants({
        size: props.size,
        shape: props.shape,
        tone: model.showImage ? null : model.resolvedTone,
        className: props.className,
      })}
    >
      {model.showImage ? (
        <img
          className={s.avatar__image}
          src={model.url}
          alt=""
          loading="lazy"
          decoding="async"
          onError={model.markImageFailed}
        />
      ) : (
        <span className={s.avatar__initials} aria-hidden="true">
          {model.initials}
        </span>
      )}
    </span>
  )
}
