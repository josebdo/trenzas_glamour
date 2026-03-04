import Link from 'next/link'
import { cn } from '@/lib/utils'
import { SALON_NAME } from '@/lib/constants'

export function Logo({
  className,
  variant = 'default',
}: {
  className?: string
  variant?: 'default' | 'light' | 'small'
}) {
  return (
    <Link
      href="/"
      className={cn(
        'font-serif font-bold tracking-tight',
        variant === 'default' && 'text-2xl text-foreground',
        variant === 'light' && 'text-2xl text-primary-foreground',
        variant === 'small' && 'text-lg text-foreground',
        className,
      )}
    >
      {SALON_NAME}
    </Link>
  )
}
