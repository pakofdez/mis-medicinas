export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'success' | 'ghost' | 'ghostDanger'
export type ButtonSize = 'lg' | 'md'

const base =
  'inline-flex items-center justify-center gap-3 rounded-2xl font-semibold text-center select-none ' +
  'transition-colors duration-200 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 touch-manipulation'

const sizes: Record<ButtonSize, string> = {
  // 3.5rem = 70px con letra normal; nunca menos de 56px
  lg: 'min-h-14 px-6 py-3 text-xl w-full',
  md: 'min-h-12 px-5 py-2 text-lg',
}

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-on-primary hover:bg-primary-hover active:bg-primary-hover',
  secondary: 'bg-card text-primary border-2 border-primary hover:bg-primary-soft active:bg-primary-soft',
  danger: 'bg-danger text-white hover:bg-danger-hover active:bg-danger-hover',
  success: 'bg-success text-white hover:brightness-95',
  ghost: 'bg-transparent text-primary underline underline-offset-4 hover:bg-primary-soft',
  ghostDanger: 'bg-transparent text-danger underline underline-offset-4 hover:bg-danger-soft',
}

export const buttonClass = (variant: ButtonVariant = 'primary', size: ButtonSize = 'lg', extra = '') =>
  [base, sizes[size], variants[variant], extra].join(' ')
