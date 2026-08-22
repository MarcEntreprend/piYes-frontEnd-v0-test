import { cn } from '@/lib/utils'

// piYès wordmark + mark. The mark is a simple coin/"pièce" glyph.
export function Logo({
  className,
  showText = true,
  size = 'md',
}: {
  className?: string
  showText?: boolean
  size?: 'sm' | 'md' | 'lg'
}) {
  const markSize = { sm: 'size-8', md: 'size-10', lg: 'size-16' }[size]
  const textSize = { sm: 'text-lg', md: 'text-xl', lg: 'text-3xl' }[size]
  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      <span
        className={cn(
          'relative flex items-center justify-center rounded-2xl bg-primary font-black text-primary-foreground shadow-md shadow-primary/30',
          markSize,
        )}
        aria-hidden="true"
      >
        <span className={size === 'lg' ? 'text-2xl' : 'text-base'}>p</span>
        <span className="absolute right-1 top-1 size-1.5 rounded-full bg-accent" />
      </span>
      {showText ? (
        <span className={cn('font-extrabold tracking-tight', textSize)}>
          pi<span className="text-primary">Yès</span>
        </span>
      ) : null}
    </div>
  )
}
