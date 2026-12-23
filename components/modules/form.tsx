import type { ComponentPropsWithoutRef } from 'react'

export type FormProps = ComponentPropsWithoutRef<'form'>

export default function Form(props: FormProps) {
  return <form {...props} />
}
