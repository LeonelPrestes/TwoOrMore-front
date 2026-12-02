import type { ComponentProps, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import '../styles/components.css'

type ButtonVariant = 'primary' | 'secondary' | 'ghost'
type ButtonSize = 'md' | 'sm'

interface ButtonAppearance {
  variant?: ButtonVariant
  size?: ButtonSize
}

function buttonClassName(variant: ButtonVariant, size: ButtonSize, className?: string) {
  return ['ui-button', `ui-button--${variant}`, `ui-button--${size}`, className].filter(Boolean).join(' ')
}

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  type = 'button',
  ...props
}: ComponentProps<'button'> & ButtonAppearance) {
  return <button {...props} type={type} className={buttonClassName(variant, size, className)} />
}

export function ButtonLink({
  variant = 'primary',
  size = 'md',
  className,
  disabled = false,
  onClick,
  tabIndex,
  ...props
}: ComponentProps<typeof Link> & ButtonAppearance & { disabled?: boolean }) {
  return (
    <Link
      {...props}
      className={buttonClassName(variant, size, className)}
      aria-disabled={disabled || undefined}
      tabIndex={disabled ? -1 : tabIndex}
      onClick={(event) => {
        if (disabled) {
          event.preventDefault()
          return
        }
        onClick?.(event)
      }}
    />
  )
}

interface TextFieldDetails {
  id: string
  label: string
  hint?: string
  error?: string
  trailing?: ReactNode
}

export function TextField({
  id,
  label,
  hint,
  error,
  trailing,
  className,
  'aria-describedby': describedBy,
  'aria-invalid': invalid,
  ...props
}: ComponentProps<'input'> & TextFieldDetails) {
  const hintId = `${id}-hint`
  const errorId = `${id}-error`
  const descriptions = [describedBy, hint ? hintId : undefined, error ? errorId : undefined]
    .filter(Boolean).join(' ') || undefined

  return (
    <div className={`ui-field${error ? ' ui-field--invalid' : ''}`}>
      <label className="ui-field__label" htmlFor={id}>{label}</label>
      <div className="ui-field-control" data-trailing={trailing ? 'true' : undefined}>
        <input
          {...props}
          id={id}
          className={['ui-field__input', className].filter(Boolean).join(' ')}
          aria-describedby={descriptions}
          aria-invalid={error ? true : invalid}
        />
        {trailing && <div className="ui-field__trailing-slot">{trailing}</div>}
      </div>
      {hint && <p className="ui-field__hint" id={hintId}>{hint}</p>}
      {error && <p className="ui-field__error" id={errorId} role="alert">{error}</p>}
    </div>
  )
}

export type ProfileType = 'couple' | 'woman' | 'man' | 'trans' | 'lgbt'

interface ProfileChipProps {
  type: ProfileType
  label: string
  selected?: boolean
  onClick?: () => void
}

export function ProfileChip({ type, label, selected = false, onClick }: ProfileChipProps) {
  const className = `profile-chip profile-chip--${type}${selected ? ' profile-chip--selected' : ''}`
  const content = <><span className="profile-chip__dot" aria-hidden="true" /><span>{label}</span></>

  return onClick ? (
    <button type="button" className={className} onClick={onClick} aria-pressed={selected}>
      {content}
    </button>
  ) : <span className={className}>{content}</span>
}
