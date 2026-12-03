export function Footer() {
  return (
    <footer className="mt-16 py-6 border-t border-dashed border-foreground/15">
      <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 font-mono text-xs text-muted-foreground tracking-wider uppercase">
        <span className="flex items-center gap-1.5">
          <span
            className="inline-block w-1.5 h-1.5 rounded-full bg-accent-rust"
            style={{
              boxShadow: '0 0 4px oklch(58% 0.16 42 / 0.7)',
            }}
          />
          ONLINE
        </span>
        <span className="text-foreground/20">·</span>
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 border border-accent-rust/35 bg-accent-rust/[0.08] text-foreground">
          <span className="text-accent-rust font-semibold">WORKING ON:</span>
          <span>AUTONOMOUS MOBILE ROBOT (JETSON NANO + ROS 2)</span>
        </span>
        <span className="text-foreground/20">·</span>
        <span>© {new Date().getFullYear()} HARSH</span>
      </div>
    </footer>
  )
}
