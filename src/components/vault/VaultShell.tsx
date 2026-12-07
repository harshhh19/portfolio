import { Link, useNavigate } from '@tanstack/react-router'
import { useEffect, useMemo, useState } from 'react'
import {
  ChevronDown,
  ChevronRight,
  FileText,
  Folder,
  FolderOpen,
  Link2,
  Network,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  X,
} from 'lucide-react'
import {
  getVaultNote,
  getVaultTree,
  transformVaultMarkdown,
  type Vault,
  type VaultNote,
  type VaultTreeNode,
} from '../../lib/vault'
import { MarkdownRenderer } from '../../lib/markdown'
import { VaultGraph } from './VaultGraph'

const STATUS_COLORS: Record<VaultNote['frontmatter']['status'], string> = {
  seed: 'border-zinc-500/40 text-zinc-400',
  growing: 'border-accent-blue/50 text-accent-blue',
  evergreen: 'border-accent-rust/50 text-accent-rust',
}

function FolderTreeItem({
  vaultId,
  node,
  activeSlug,
  filter,
  depth = 0,
}: {
  vaultId: string
  node: VaultTreeNode
  activeSlug: string
  filter: string
  depth?: number
}) {
  const [open, setOpen] = useState(true)

  if (node.type === 'file' && node.slug) {
    if (filter && !node.name.toLowerCase().includes(filter.toLowerCase())) {
      return null
    }
    const isActive = node.slug === activeSlug
    return (
      <Link
        to="/blog/$vaultId/$slug"
        params={{ vaultId, slug: node.slug }}
        style={{ paddingLeft: `${depth * 12 + 8}px` }}
        className={`flex items-center gap-2 py-1.5 pr-2 font-mono text-xs no-underline transition-colors ${
          isActive
            ? 'bg-accent-rust/10 text-accent-rust border-l-2 border-accent-rust'
            : 'text-muted-foreground hover:text-foreground hover:bg-foreground/[0.03]'
        }`}
      >
        <FileText className="w-3.5 h-3.5 shrink-0" />
        <span className="truncate">{node.name}</span>
      </Link>
    )
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        style={{ paddingLeft: `${depth * 12 + 4}px` }}
        className="w-full flex items-center gap-1.5 py-1.5 pr-2 font-mono text-xs text-foreground/90 hover:bg-foreground/[0.03] cursor-pointer bg-transparent border-none text-left"
      >
        {open ? (
          <ChevronDown className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
        ) : (
          <ChevronRight className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
        )}
        {open ? (
          <FolderOpen className="w-3.5 h-3.5 text-accent-rust shrink-0" />
        ) : (
          <Folder className="w-3.5 h-3.5 text-accent-rust shrink-0" />
        )}
        <span className="truncate font-semibold">{node.name}/</span>
      </button>
      {open &&
        node.children?.map((child) => (
          <FolderTreeItem
            key={child.path}
            vaultId={vaultId}
            node={child}
            activeSlug={activeSlug}
            filter={filter}
            depth={depth + 1}
          />
        ))}
    </div>
  )
}

function stripDuplicateH1(content: string, title: string): string {
  const match = content.match(/^\s*#\s+([^\n]+)\r?\n?/)
  if (!match) return content
  const h1 = match[1].trim().toLowerCase()
  if (h1 === title.trim().toLowerCase() || h1.includes(title.trim().toLowerCase())) {
    return content.slice(match[0].length)
  }
  return content
}

function extractHeadings(content: string): Array<{ level: number; text: string }> {
  const headings: Array<{ level: number; text: string }> = []
  for (const line of content.split(/\r?\n/)) {
    const m = line.match(/^(#{1,3})\s+(.+)$/)
    if (m) {
      headings.push({ level: m[1].length, text: m[2].trim() })
    }
  }
  return headings
}

export function VaultShell({ vault, activeNote }: { vault: Vault; activeNote: VaultNote }) {
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [sidebarTab, setSidebarTab] = useState<'files' | 'outline'>('files')
  const [mainView, setMainView] = useState<'note' | 'graph'>('note')
  const [explorerFilter, setExplorerFilter] = useState('')
  const [switcherOpen, setSwitcherOpen] = useState(false)
  const [query, setQuery] = useState('')

  const tree = useMemo(() => getVaultTree(vault.id), [vault.id])
  const headings = useMemo(() => extractHeadings(activeNote.content), [activeNote.content])
  const cleanedContent = useMemo(
    () => stripDuplicateH1(activeNote.content, activeNote.frontmatter.title),
    [activeNote.content, activeNote.frontmatter.title],
  )

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      const isInput =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSwitcherOpen((o) => !o)
      } else if (e.key === 'Escape') {
        setSwitcherOpen(false)
      } else if (!isInput && e.key.toLowerCase() === 'g') {
        setMainView((v) => (v === 'note' ? 'graph' : 'note'))
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const filteredNotes = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return vault.notes
    return vault.notes.filter(
      (n) =>
        n.frontmatter.title.toLowerCase().includes(q) ||
        n.folder.toLowerCase().includes(q) ||
        n.frontmatter.tags.some((t) => t.toLowerCase().includes(q)),
    )
  }, [query, vault.notes])

  const backlinkNotes = useMemo(
    () =>
      activeNote.backlinks
        .map((s) => getVaultNote(vault.id, s))
        .filter(Boolean) as VaultNote[],
    [activeNote, vault.id],
  )

  return (
    <div className="w-full flex flex-col lg:flex-row lg:h-[calc(100vh-120px)] border border-foreground/15 bg-background">
      {/* Left Sidebar: Docked Far-Left, Independent Scroll */}
      {sidebarOpen && (
        <aside className="w-full lg:w-[290px] shrink-0 border-b lg:border-b-0 lg:border-r border-foreground/15 bg-foreground/[0.02] flex flex-col lg:h-full">
          {/* Sidebar Tabs */}
          <div className="flex items-center border-b border-foreground/15 font-mono text-[11px]">
            <button
              type="button"
              onClick={() => setSidebarTab('files')}
              className={`flex-1 py-2.5 text-center cursor-pointer transition-colors border-none ${
                sidebarTab === 'files'
                  ? 'bg-accent-rust/10 text-accent-rust font-semibold'
                  : 'bg-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              FILES ({vault.notes.length})
            </button>
            <button
              type="button"
              onClick={() => setSidebarTab('outline')}
              className={`flex-1 py-2.5 text-center border-l border-foreground/15 cursor-pointer transition-colors ${
                sidebarTab === 'outline'
                  ? 'bg-accent-rust/10 text-accent-rust font-semibold'
                  : 'bg-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              OUTLINE ({headings.length})
            </button>
          </div>

          {sidebarTab === 'files' ? (
            <>
              <div className="p-2 border-b border-foreground/10">
                <input
                  type="text"
                  value={explorerFilter}
                  onChange={(e) => setExplorerFilter(e.target.value)}
                  placeholder="Filter notes..."
                  className="w-full px-2.5 py-1.5 bg-background border border-foreground/15 font-mono text-xs text-foreground outline-none focus:border-accent-rust"
                />
              </div>
              <div className="flex-1 overflow-y-auto p-2 space-y-0.5 max-h-72 lg:max-h-none">
                {tree.map((node) => (
                  <FolderTreeItem
                    key={node.path}
                    vaultId={vault.id}
                    node={node}
                    activeSlug={activeNote.slug}
                    filter={explorerFilter}
                  />
                ))}
              </div>
            </>
          ) : (
            <div className="flex-1 overflow-y-auto p-3 space-y-1.5 max-h-72 lg:max-h-none font-mono text-xs">
              {headings.length > 0 ? (
                headings.map((h, i) => (
                  <div
                    key={`${h.text}-${i}`}
                    style={{ paddingLeft: `${(h.level - 1) * 10}px` }}
                    className="text-muted-foreground truncate py-1 border-b border-foreground/5"
                  >
                    {h.text}
                  </div>
                ))
              ) : (
                <div className="text-muted-foreground text-[11px]">No headings in this note.</div>
              )}
            </div>
          )}
        </aside>
      )}

      {/* Right/Main Workspace: Independent Scroll */}
      <div className="flex-1 min-w-0 flex flex-col lg:h-full">
        {/* Top Sticky Vault Sub-Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 border-b border-foreground/15 bg-foreground/[0.02] shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen((o) => !o)}
              title={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
              className="p-1.5 border border-foreground/15 text-muted-foreground hover:text-foreground cursor-pointer bg-transparent"
            >
              {sidebarOpen ? (
                <PanelLeftClose className="w-4 h-4" />
              ) : (
                <PanelLeftOpen className="w-4 h-4" />
              )}
            </button>
            <div className="font-display text-[10px] text-accent-rust uppercase tracking-[0.14em] truncate">
              <Link to="/blog" className="text-muted-foreground hover:text-accent-rust no-underline">
                VAULTS
              </Link>{' '}
              // {vault.id.toUpperCase()} // {activeNote.path}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Skills-style [ NOTE ] / [ GRAPH ] Toggle */}
            <div className="inline-flex border border-foreground/15 font-mono text-xs">
              <button
                type="button"
                onClick={() => setMainView('note')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 cursor-pointer transition-colors border-none ${
                  mainView === 'note'
                    ? 'bg-accent-rust text-white'
                    : 'bg-transparent text-muted-foreground hover:text-foreground'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>NOTE</span>
              </button>
              <button
                type="button"
                onClick={() => setMainView('graph')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 border-l border-foreground/15 cursor-pointer transition-colors ${
                  mainView === 'graph'
                    ? 'bg-accent-rust text-white'
                    : 'bg-transparent text-muted-foreground hover:text-foreground'
                }`}
              >
                <Network className="w-3.5 h-3.5" />
                <span>GRAPH</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setSwitcherOpen(true)}
              className="inline-flex items-center gap-2 px-3 py-1.5 border border-foreground/15 hover:border-accent-rust font-mono text-xs text-muted-foreground hover:text-foreground transition-colors cursor-pointer bg-transparent"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Quick Switcher</span>
              <kbd className="text-[10px] px-1 py-0.5 border border-foreground/15">Ctrl+K</kbd>
            </button>
          </div>
        </div>

        {/* Main Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-8">
          {mainView === 'graph' ? (
            <VaultGraph
              vault={vault}
              activeNote={activeNote}
              onSelectNote={(slug) => {
                setMainView('note')
                navigate({ to: '/blog/$vaultId/$slug', params: { vaultId: vault.id, slug } })
              }}
            />
          ) : (
            <article className="w-full min-w-0">
              <header className="pb-5 mb-6 border-b border-foreground/15">
                <div className="flex flex-wrap items-center gap-2 mb-3 font-mono text-[11px]">
                  <span
                    className={`px-2 py-0.5 border uppercase ${
                      STATUS_COLORS[activeNote.frontmatter.status]
                    }`}
                  >
                    {activeNote.frontmatter.status}
                  </span>
                  <span className="text-muted-foreground">{activeNote.frontmatter.date}</span>
                  {activeNote.frontmatter.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-1.5 py-0.5 bg-foreground/[0.05] text-muted-foreground"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
                <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">
                  {activeNote.frontmatter.title}
                </h1>
                {activeNote.frontmatter.summary && (
                  <p className="text-sm text-muted-foreground mt-2 max-w-[82ch]">
                    {activeNote.frontmatter.summary}
                  </p>
                )}
              </header>

              <MarkdownRenderer content={transformVaultMarkdown(cleanedContent, vault.id)} />

              {/* Backlinks Panel */}
              <section className="mt-12 pt-6 border-t border-foreground/15">
                <h2 className="font-mono text-xs uppercase tracking-wider text-accent-rust flex items-center gap-2 mb-3">
                  <Link2 className="w-3.5 h-3.5" />
                  <span>BACKLINKS ({backlinkNotes.length})</span>
                </h2>
                {backlinkNotes.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {backlinkNotes.map((bn) => (
                      <Link
                        key={bn.slug}
                        to="/blog/$vaultId/$slug"
                        params={{ vaultId: vault.id, slug: bn.slug }}
                        className="block p-3 border border-foreground/15 hover:border-accent-rust/50 bg-foreground/[0.02] no-underline transition-colors"
                      >
                        <div className="font-mono text-[10px] text-muted-foreground">{bn.path}</div>
                        <div className="text-sm font-semibold text-foreground mt-0.5">
                          {bn.frontmatter.title}
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <p className="font-mono text-xs text-muted-foreground">
                    No incoming backlinks yet.
                  </p>
                )}
              </section>
            </article>
          )}
        </div>
      </div>

      {/* Quick Switcher Modal */}
      {switcherOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex items-start justify-center pt-24 px-4"
          onClick={() => setSwitcherOpen(false)}
        >
          <div
            className="w-full max-w-lg border border-foreground/20 bg-background shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2 px-4 py-3 border-b border-foreground/15">
              <Search className="w-4 h-4 text-accent-rust" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search vault notes by title, folder, or #tag..."
                className="flex-1 bg-transparent border-none outline-none font-mono text-sm text-foreground"
              />
              <button
                type="button"
                onClick={() => setSwitcherOpen(false)}
                className="text-muted-foreground hover:text-foreground bg-transparent border-none cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="max-h-72 overflow-y-auto divide-y divide-foreground/10">
              {filteredNotes.map((n) => (
                <button
                  key={n.slug}
                  type="button"
                  onClick={() => {
                    setSwitcherOpen(false)
                    setQuery('')
                    setMainView('note')
                    navigate({ to: '/blog/$vaultId/$slug', params: { vaultId: vault.id, slug: n.slug } })
                  }}
                  className="w-full text-left px-4 py-3 hover:bg-accent-rust/10 transition-colors cursor-pointer bg-transparent border-none"
                >
                  <div className="font-mono text-[10px] text-muted-foreground">{n.path}</div>
                  <div className="text-sm font-semibold text-foreground">{n.frontmatter.title}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
