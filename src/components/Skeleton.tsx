import clsx from 'clsx'

type SkeletonVariant = 'text' | 'input' | 'button'

interface SkeletonProps {
  variant?: SkeletonVariant
  className?: string
}

export const Skeleton: React.FC<SkeletonProps> = ({
  variant = 'text',
  className,
}) => {
  return (
    <div
      role="status"
      aria-label="Cargando..."
      className={clsx(
        'animate-pulse bg-gray-200 dark:bg-gray-700 w-full rounded',
        {
          'h-4': variant === 'text',
          'h-18.5': variant === 'input',
          'h-14': variant === 'button',
        },
        className,
      )}
    />
  )
}
