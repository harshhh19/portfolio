import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowUpRight, FolderGit2, Layers } from 'lucide-react'
import { VAULTS } from '../../lib/vault'

export const Route = createFileRoute('/blog/')({
  component: VaultsDirectory,
})

function VaultsDirectory() {
  return (
    <div className="pb-20 space-y-8">
      <header className="pb-6 border-b border-foreground/15">
        <div className="font-display text-[10px] text-accent-rust uppercase tracking-[0.16em] mb-3">
          OBSIDIAN_VAULTS // KNOWLEDGE BASE
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
          Engineering Vaults
        </h1>
        <p className="font-mono text-xs text-muted-foreground mt-2 max-w-[82ch]">
          Select a project vault to explore its full folder hierarchy, architecture notes, backlinks, and local graph.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {VAULTS.map((vault) => (
          <Link
            key={vault.id}
            to="/blog/$vaultId"
            params={{ vaultId: vault.id }}
            className="group flex flex-col border border-foreground/15 bg-foreground/[0.02] hover:border-accent-rust/60 transition-colors p-6 no-underline"
          >
            <div className="flex items-center justify-between font-mono text-[11px] mb-4 pb-3 border-b border-foreground/10">
              <span className="inline-flex items-center gap-1.5 text-accent-rust font-semibold uppercase">
                <FolderGit2 className="w-3.5 h-3.5" />
                <span>{vault.id}</span>
              </span>
              <span className="text-muted-foreground uppercase">
                {vault.notes.length} NOTES · {vault.meta.status}
              </span>
            </div>

            <h2 className="text-lg font-semibold text-foreground group-hover:text-accent-rust transition-colors">
              {vault.meta.title}
            </h2>
            {vault.meta.description && (
              <p className="text-sm text-muted-foreground mt-2 mb-5 flex-1">
                {vault.meta.description}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-foreground/10 mt-auto">
              <div className="flex flex-wrap gap-1.5">
                {vault.meta.stack.slice(0, 4).map((tech) => (
                  <span
                    key={tech}
                    className="px-2 py-0.5 border border-foreground/15 font-mono text-[10px] text-foreground/80"
                  >
                    {tech}
                  </span>
                ))}
              </div>
              <span className="inline-flex items-center gap-1 font-mono text-[11px] text-accent-rust">
                <Layers className="w-3 h-3" />
                <span>OPEN</span>
                <ArrowUpRight className="w-3 h-3" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
