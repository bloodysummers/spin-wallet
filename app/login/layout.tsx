export default function Layout({ children }: LayoutProps<'/'>) {
  return (
    <div className="bg-linear-to-br from-purple-950 via-purple-800 to-purple-600 flex items-center justify-center flex-col gap-8 h-screen z-0">
      <div className="bg-white p-16 shadow-lg rounded-lg w-3xl flex flex-col items-center gap-4 relative">
        <div
          className="absolute -right-20 -top-20 h-40 w-40 rounded-full bg-white/10 z-0"
          aria-hidden
        />
        <div
          className="absolute -left-10 -bottom-15 h-30 w-30 rounded-full bg-white/10 z-0"
          aria-hidden
        />
        {children}
      </div>
    </div>
  )
}
