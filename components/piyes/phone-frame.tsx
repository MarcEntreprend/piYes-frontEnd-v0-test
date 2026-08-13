import { cn } from '@/lib/utils'

// Device frame used on desktop. On mobile the app fills the screen.
export function PhoneFrame({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        'relative mx-auto w-full max-w-[402px] shrink-0',
        // Full height on small screens, framed device on larger screens
        'h-[100dvh] sm:h-[860px] sm:w-[402px]',
        'sm:rounded-[3.2rem] sm:border-[10px] sm:border-neutral-900 sm:bg-neutral-900 sm:p-0 sm:shadow-[0_40px_120px_-20px_rgba(30,40,90,0.45)]',
        className,
      )}
    >
      <div className="relative flex h-full w-full flex-col overflow-hidden bg-background sm:rounded-[2.5rem]">
        {/* Dynamic island (desktop frame only) */}
        <div className="pointer-events-none absolute left-1/2 top-2 z-50 hidden h-7 w-28 -translate-x-1/2 rounded-full bg-neutral-900 sm:block" />
        {children}
      </div>
    </div>
  )
}
