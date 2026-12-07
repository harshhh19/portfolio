import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { ChevronDown, ChevronRight, FileCode, Folder, FolderOpen, Network } from 'lucide-react'
import { SKILLS } from '../data/skills'

export const Route = createFileRoute('/skills')({
  component: Skills,
})

function toFileName(skill: string) {
  return (
    skill
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '') + '.md'
  )
}

function toFolderName(title: string) {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '')
}

interface GraphNode {
  id: string
  label: string
  x: number
  y: number
  kind: 'root' | 'category' | 'skill'
  category?: string
}

interface GraphEdge {
  from: string
  to: string
}

function buildGraph(): { nodes: GraphNode[]; edges: GraphEdge[] } {
  const cx = 560
  const rootY = 48
  const catY = 140
  const nodes: GraphNode[] = [{ id: 'root', label: 'HARSH_SKILLS', x: cx, y: rootY, kind: 'root' }]
  const edges: GraphEdge[] = []

  const colCenters = [140, 410, 690, 960]

  SKILLS.forEach((cat, ci) => {
    const catX = colCenters[ci % colCenters.length]
    const catId = `cat:${cat.title}`

    nodes.push({ id: catId, label: cat.title, x: catX, y: catY, kind: 'category' })
    edges.push({ from: 'root', to: catId })

    cat.skills.forEach((skill, si) => {
      const sx = catX + (si % 2 === 0 ? -42 : 42)
      const sy = 225 + si * 58
      const skillId = `skill:${skill}`

      nodes.push({
        id: skillId,
        label: skill,
        x: sx,
        y: sy,
        kind: 'skill',
        category: cat.title,
      })
      edges.push({ from: catId, to: skillId })
    })
  })

  return { nodes, edges }
}

const { nodes: GRAPH_NODES, edges: GRAPH_EDGES } = buildGraph()

function Skills() {
  const navigate = useNavigate()
  const [view, setView] = useState<'obsidian' | 'tree'>('obsidian')
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [openFolders, setOpenFolders] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(SKILLS.map((c) => [c.title, true])),
  )

  const toggleFolder = (title: string) => {
    setOpenFolders((prev) => ({ ...prev, [title]: !prev[title] }))
  }

  const isConnected = (nodeId: string) => {
    if (!hoveredId) return true
    if (hoveredId === nodeId) return true
    return GRAPH_EDGES.some(
      (e) => (e.from === hoveredId && e.to === nodeId) || (e.to === hoveredId && e.from === nodeId),
    )
  }

  return (
    <div className="animate-in fade-in duration-500 pb-20">
      <header className="mb-8 pb-6 border-b border-foreground/15 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="font-display text-[10px] text-accent-rust uppercase tracking-[0.16em] mb-3">
            SYS_GRAPH // OBSIDIAN VAULT
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
            Technical Skill Graph
          </h1>
          <p className="font-mono text-xs text-muted-foreground mt-2">
            Hover any node to trace connections. Click a skill node to filter matching projects.
          </p>
        </div>

        <div className="inline-flex border border-foreground/15 font-mono text-xs">
          <button
            type="button"
            onClick={() => setView('obsidian')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 cursor-pointer transition-colors ${
              view === 'obsidian'
                ? 'bg-accent-rust text-white'
                : 'bg-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            <Network className="w-3.5 h-3.5" />
            <span>GRAPH</span>
          </button>
          <button
            type="button"
            onClick={() => setView('tree')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 border-l border-foreground/15 cursor-pointer transition-colors ${
              view === 'tree'
                ? 'bg-accent-rust text-white'
                : 'bg-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            <Folder className="w-3.5 h-3.5" />
            <span>TREE</span>
          </button>
        </div>
      </header>

      {view === 'obsidian' ? (
        <div className="border border-foreground/15 bg-[#0b0b0b] overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-zinc-800 font-mono text-[11px] text-zinc-400">
            <span>VAULT // {GRAPH_NODES.length} NODES · {GRAPH_EDGES.length} LINKS</span>
            <span className="text-accent-rust">
              {hoveredId ? hoveredId.replace(/^(cat|skill):/, '') : 'HOVER TO INSPECT'}
            </span>
          </div>

          <svg viewBox="0 0 1120 700" className="w-full h-auto select-none">
            {/* Edges */}
            {GRAPH_EDGES.map((edge) => {
              const from = GRAPH_NODES.find((n) => n.id === edge.from)!
              const to = GRAPH_NODES.find((n) => n.id === edge.to)!
              const active =
                !hoveredId || hoveredId === edge.from || hoveredId === edge.to
              const midY = (from.y + to.y) / 2
              return (
                <path
                  key={`${edge.from}-${edge.to}`}
                  d={`M ${from.x} ${from.y} C ${from.x} ${midY}, ${to.x} ${midY}, ${to.x} ${to.y}`}
                  fill="none"
                  stroke={
                    hoveredId && (hoveredId === edge.from || hoveredId === edge.to)
                      ? '#FF5500'
                      : '#27272a'
                  }
                  strokeWidth={
                    hoveredId && (hoveredId === edge.from || hoveredId === edge.to)
                      ? 1.5
                      : 1
                  }
                  strokeOpacity={active ? 0.9 : 0.15}
                />
              )
            })}

            {/* Nodes */}
            {GRAPH_NODES.map((node) => {
              const active = isConnected(node.id)
              const r = node.kind === 'root' ? 10 : node.kind === 'category' ? 7 : 4.5
              const fill =
                node.kind === 'root'
                  ? '#FF5500'
                  : node.kind === 'category'
                    ? '#3B82F6'
                    : hoveredId === node.id
                      ? '#FF5500'
                      : '#d4d4d8'

              return (
                <g
                  key={node.id}
                  transform={`translate(${node.x}, ${node.y})`}
                  onMouseEnter={() => setHoveredId(node.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onClick={() => {
                    if (node.kind === 'skill') {
                      navigate({ to: '/projects', search: { skill: node.label } })
                    }
                  }}
                  style={{
                    cursor: node.kind === 'skill' ? 'pointer' : 'default',
                    opacity: active ? 1 : 0.2,
                    transition: 'opacity 150ms ease',
                  }}
                >
                  <circle r={r + 6} fill="transparent" />
                  <circle r={r} fill={fill} />
                  <text
                    y={node.kind === 'root' ? -16 : node.kind === 'category' ? -13 : 15}
                    textAnchor="middle"
                    className="font-mono"
                    fontSize={node.kind === 'root' ? 11 : node.kind === 'category' ? 10.5 : 9.5}
                    fill={
                      node.kind === 'root'
                        ? '#FF5500'
                        : node.kind === 'category'
                          ? '#93c5fd'
                          : '#e4e4e7'
                    }
                  >
                    {node.label}
                  </text>
                </g>
              )
            })}
          </svg>
        </div>
      ) : (
        <div className="border border-foreground/15 bg-foreground/[0.02] font-mono text-sm">
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-foreground/15 bg-foreground/[0.03] text-xs text-muted-foreground">
            <span>~/harsh/skills</span>
            <span>{SKILLS.reduce((acc, c) => acc + c.skills.length, 0)} FILES</span>
          </div>

          <div className="p-4 sm:p-6 space-y-2">
            {SKILLS.map((category) => {
              const isOpen = !!openFolders[category.title]
              const folderSlug = toFolderName(category.title)

              return (
                <div key={category.title}>
                  <button
                    type="button"
                    onClick={() => toggleFolder(category.title)}
                    className="w-full flex items-center gap-2.5 py-2 px-2 hover:bg-foreground/[0.04] text-left transition-colors cursor-pointer bg-transparent border-none"
                  >
                    {isOpen ? (
                      <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
                    )}
                    {isOpen ? (
                      <FolderOpen className="w-4 h-4 text-accent-rust shrink-0" />
                    ) : (
                      <Folder className="w-4 h-4 text-accent-rust shrink-0" />
                    )}
                    <span className="text-foreground font-semibold">{folderSlug}/</span>
                    <span className="text-xs text-muted-foreground ml-auto">
                      {category.skills.length} items
                    </span>
                  </button>

                  {isOpen && (
                    <div className="ml-6 pl-4 border-l border-foreground/15 space-y-0.5 my-1">
                      {category.skills.map((skill, idx) => {
                        const isLast = idx === category.skills.length - 1
                        return (
                          <Link
                            key={skill}
                            to="/projects"
                            search={{ skill }}
                            className="group flex items-center justify-between gap-3 py-1.5 px-2.5 hover:bg-accent-rust/[0.08] text-muted-foreground hover:text-foreground transition-colors no-underline"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span className="text-foreground/25 select-none text-xs">
                                {isLast ? '└──' : '├──'}
                              </span>
                              <FileCode className="w-3.5 h-3.5 text-accent-blue/80 group-hover:text-accent-rust shrink-0 transition-colors" />
                              <span className="text-xs sm:text-sm truncate">
                                {toFileName(skill)}
                              </span>
                            </div>
                            <span className="text-[11px] text-muted-foreground/70 group-hover:text-accent-rust shrink-0">
                              {skill}
                            </span>
                          </Link>
                        )
                      })}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
