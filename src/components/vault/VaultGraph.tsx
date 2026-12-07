import { useMemo, useRef, useState } from 'react'
import { RotateCcw } from 'lucide-react'
import { type Vault, type VaultNote } from '../../lib/vault'

interface VaultGraphProps {
  vault: Vault
  activeNote: VaultNote
  onSelectNote: (slug: string) => void
}

type Scope = '1-hop' | '2-hop' | 'global'

interface PosNode {
  note: VaultNote
  x: number
  y: number
}

export function VaultGraph({ vault, activeNote, onSelectNote }: VaultGraphProps) {
  const [scope, setScope] = useState<Scope>('1-hop')
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null)
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const dragging = useRef(false)
  const lastPos = useRef({ x: 0, y: 0 })

  const { nodes, edges } = useMemo(() => {
    const included = new Set<string>([activeNote.slug])

    if (scope === '1-hop' || scope === '2-hop') {
      for (const s of [...activeNote.links, ...activeNote.backlinks]) {
        included.add(s)
      }
    }
    if (scope === '2-hop') {
      for (const slug of Array.from(included)) {
        const n = vault.notes.find((x) => x.slug === slug)
        if (!n) continue
        for (const s of [...n.links, ...n.backlinks]) {
          included.add(s)
        }
      }
    }
    if (scope === 'global') {
      for (const n of vault.notes) included.add(n.slug)
    }

    const list = vault.notes.filter((n) => included.has(n.slug))
    const cx = 500
    const cy = 320

    const posNodes: PosNode[] = list.map((note, i) => {
      if (note.slug === activeNote.slug && scope !== 'global') {
        return { note, x: cx, y: cy }
      }
      const total = Math.max(list.length - (scope !== 'global' ? 1 : 0), 1)
      const idx = scope !== 'global' && i > 0 ? i - 1 : i
      const angle = (idx / total) * Math.PI * 2 - Math.PI / 2
      const ring = scope === 'global' ? 160 + (idx % 3) * 85 : 190 + (idx % 2) * 65
      return {
        note,
        x: cx + Math.cos(angle) * ring,
        y: cy + Math.sin(angle) * ring,
      }
    })

    const edgeList: Array<{ from: PosNode; to: PosNode }> = []
    const posMap = new Map(posNodes.map((p) => [p.note.slug, p]))
    for (const p of posNodes) {
      for (const targetSlug of p.note.links) {
        const target = posMap.get(targetSlug)
        if (target) {
          edgeList.push({ from: p, to: target })
        }
      }
    }

    return { nodes: posNodes, edges: edgeList }
  }, [activeNote, scope])

  const isConnected = (slug: string) => {
    if (!hoveredSlug) return true
    if (hoveredSlug === slug) return true
    return edges.some(
      (e) =>
        (e.from.note.slug === hoveredSlug && e.to.note.slug === slug) ||
        (e.to.note.slug === hoveredSlug && e.from.note.slug === slug),
    )
  }

  return (
    <div className="relative w-full h-[calc(100vh-180px)] min-h-[520px] border border-foreground/15 bg-[#0b0b0b] overflow-hidden select-none">
      {/* Top-Left Scope Controls */}
      <div className="absolute top-3 left-3 z-10 flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
        {(['1-hop', '2-hop', 'global'] as const).map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setScope(s)}
            className={`px-2.5 py-1 border cursor-pointer transition-colors uppercase ${
              scope === s
                ? 'border-accent-rust bg-accent-rust text-white'
                : 'border-zinc-700 bg-zinc-900/90 text-zinc-300 hover:border-zinc-500'
            }`}
          >
            {s === 'global' ? 'GLOBAL' : `LOCAL (${s.toUpperCase()})`}
          </button>
        ))}
      </div>

      {/* Top-Right Reset View */}
      <div className="absolute top-3 right-3 z-10 flex items-center gap-2 font-mono text-[11px]">
        <span className="text-zinc-400 hidden sm:inline">
          {nodes.length} NODES · {edges.length} LINKS
        </span>
        <button
          type="button"
          onClick={() => {
            setZoom(1)
            setPan({ x: 0, y: 0 })
          }}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-zinc-700 bg-zinc-900/90 text-zinc-300 hover:border-zinc-500 cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Reset View</span>
        </button>
      </div>

      {/* Interactive SVG Canvas */}
      <svg
        viewBox="0 0 1000 640"
        className="w-full h-full cursor-grab active:cursor-grabbing"
        onWheel={(e) => {
          e.preventDefault()
          setZoom((z) => Math.min(2.5, Math.max(0.45, z - e.deltaY * 0.001)))
        }}
        onMouseDown={(e) => {
          dragging.current = true
          lastPos.current = { x: e.clientX, y: e.clientY }
        }}
        onMouseMove={(e) => {
          if (!dragging.current) return
          const dx = e.clientX - lastPos.current.x
          const dy = e.clientY - lastPos.current.y
          lastPos.current = { x: e.clientX, y: e.clientY }
          setPan((p) => ({ x: p.x + dx, y: p.y + dy }))
        }}
        onMouseUp={() => {
          dragging.current = false
        }}
        onMouseLeave={() => {
          dragging.current = false
        }}
      >
        <g transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`} style={{ transformOrigin: '500px 320px' }}>
          {edges.map((edge, idx) => {
            const highlighted =
              hoveredSlug &&
              (edge.from.note.slug === hoveredSlug || edge.to.note.slug === hoveredSlug)
            const active = !hoveredSlug || highlighted
            return (
              <line
                key={`${edge.from.note.slug}-${edge.to.note.slug}-${idx}`}
                x1={edge.from.x}
                y1={edge.from.y}
                x2={edge.to.x}
                y2={edge.to.y}
                stroke={highlighted ? '#FF5500' : '#3f3f46'}
                strokeWidth={highlighted ? 1.8 : 1}
                strokeOpacity={active ? 0.85 : 0.15}
              />
            )
          })}

          {nodes.map(({ note, x, y }) => {
            const isCenter = note.slug === activeNote.slug
            const active = isConnected(note.slug)
            const r = isCenter ? 9 : 6
            const fill = isCenter
              ? '#FF5500'
              : hoveredSlug === note.slug
                ? '#FF5500'
                : '#3B82F6'

            return (
              <g
                key={note.slug}
                transform={`translate(${x}, ${y})`}
                onMouseEnter={() => setHoveredSlug(note.slug)}
                onMouseLeave={() => setHoveredSlug(null)}
                onClick={() => onSelectNote(note.slug)}
                style={{
                  cursor: 'pointer',
                  opacity: active ? 1 : 0.15,
                  transition: 'opacity 150ms ease',
                }}
              >
                <circle r={r + 8} fill="transparent" />
                <circle r={r} fill={fill} />
                {(zoom >= 0.7 || isCenter || hoveredSlug === note.slug) && (
                  <text
                    y={isCenter ? -14 : 16}
                    textAnchor="middle"
                    fontSize={isCenter ? 11 : 9.5}
                    className="font-mono"
                    fill={isCenter ? '#FF5500' : '#e4e4e7'}
                  >
                    {note.frontmatter.title.length > 26
                      ? `${note.frontmatter.title.slice(0, 24)}…`
                      : note.frontmatter.title}
                  </text>
                )}
              </g>
            )
          })}
        </g>
      </svg>
    </div>
  )
}
