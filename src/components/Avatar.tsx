function initials(name: string): string {
  return name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

type AvatarProps = {
  name: string
}

export function Avatar({ name }: AvatarProps) {
  return (
    <span
      className="flex h-9 w-9 items-center justify-center rounded-full bg-purple-800 text-sm font-bold text-white"
      aria-hidden
    >
      {initials(name)}
    </span>
  )
}
