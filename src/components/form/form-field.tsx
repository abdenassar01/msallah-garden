'use client'

import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import type { FieldApi } from '@tanstack/react-form'

interface FormFieldProps {
  field: FieldApi<any, any, any, any, any, any, any, any, any, any, any, any, any, any, any, any, any, any, any, any, any, any, any>
  label?: string
  placeholder?: string
  type?: string
  rows?: number
  disabled?: boolean
}

export function FormField({ field, label, placeholder, type = 'text', rows, disabled }: FormFieldProps) {
  if (type === 'textarea') {
    return (
      <div className="space-y-2">
        {label && <Label htmlFor={field.name}>{label}</Label>}
        <Textarea
          id={field.name}
          value={field.state.value || ''}
          placeholder={placeholder}
          rows={rows}
          disabled={disabled}
          onBlur={() => field.handleBlur()}
          onChange={(e) => field.handleChange(e.target.value)}
        />
      </div>
    )
  }

  return (
    <div className="space-y-2">
      {label && <Label htmlFor={field.name}>{label}</Label>}
      <Input
        id={field.name}
        type={type}
        value={field.state.value || ''}
        placeholder={placeholder}
        disabled={disabled}
        onBlur={() => field.handleBlur()}
        onChange={(e) => field.handleChange(e.target.value)}
      />
    </div>
  )
}

interface FormCheckboxProps {
  field: FieldApi<any, any, any, any, any, any, any, any, any, any, any, any, any, any, any, any, any, any, any, any, any, any, any>
  label?: string
  disabled?: boolean
}

export function FormCheckbox({ field, label, disabled }: FormCheckboxProps) {
  return (
    <div className="flex items-center space-x-2">
      <Checkbox
        id={field.name}
        checked={field.state.value || false}
        disabled={disabled}
        onCheckedChange={(checked) => field.handleChange(checked as boolean)}
        onBlur={() => field.handleBlur()}
      />
      {label && (
        <Label htmlFor={field.name} className="cursor-pointer">
          {label}
        </Label>
      )}
    </div>
  )
}

interface FormSelectProps {
  field: FieldApi<any, any, any, any, any, any, any, any, any, any, any, any, any, any, any, any, any, any, any, any, any, any, any>
  label?: string
  options: { value: string; label: string }[]
  disabled?: boolean
}

export function FormSelect({ field, label, options, disabled }: FormSelectProps) {
  return (
    <div className="space-y-2">
      {label && <Label htmlFor={field.name}>{label}</Label>}
      <select
        id={field.name}
        value={field.state.value || ''}
        disabled={disabled}
        onBlur={() => field.handleBlur()}
        onChange={(e) => field.handleChange(e.target.value)}
        className="w-full rounded-md border bg-background px-3 py-2 text-sm"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  )
}
