import type { ComponentPropsWithoutRef } from 'react'

export type FormProps = ComponentPropsWithoutRef<'form'>

/**
 * @summary
 * Renders a native form element.
 *
 * @returns The rendered form element.
 *
 * @example
 * ```tsx
 * <Form action={saveAction}>...</Form>
 * ```
 */
export default function Form(props: FormProps) {
  return <form {...props} />
}
