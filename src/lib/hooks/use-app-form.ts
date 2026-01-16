'use client'

import { useForm } from '@tanstack/react-form'
import { zodValidator } from '@tanstack/zod-form-adapter'
import { toast } from 'sonner'
import { startTransition } from 'react'

interface FormConfig<T> {
  initialValues: T
  onSubmit: (values: T) => Promise<void>
  schema?: any
  validateOnChange?: boolean
}

export function useAppForm<T extends Record<string, any>>(config: FormConfig<T>) {
  const form = useForm({
    defaultValues: config.initialValues,
    validators: config.schema ? {
      onChange: zodValidator(config.schema),
      onChangeAsync: zodValidator(config.schema),
      onSubmit: zodValidator(config.schema),
    } : undefined,
    onSubmit: async ({ value }) => {
      startTransition(async () => {
        try {
          await config.onSubmit(value as T)
        } catch (error) {
          console.error('Form submission error:', error)
        }
      })
    },
  })

  return form
}

// Helper to handle API errors in forms
export function handleFormError(error: unknown) {
  if (error instanceof Error) {
    toast.error(error.message)
  } else if (typeof error === 'object' && error !== null && 'error' in error) {
    toast.error((error as { error: string }).error)
  } else {
    toast.error('Something went wrong')
  }
}
