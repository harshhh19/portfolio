import { z } from 'zod'

export const VaultFrontmatterSchema = z.object({
  title: z.string(),
  date: z.string(),
  updated: z.string().optional(),
  tags: z.array(z.string()).optional().default([]),
  aliases: z.array(z.string()).optional().default([]),
  status: z.enum(['seed', 'growing', 'evergreen']).optional().default('seed'),
  summary: z.string().optional(),
  draft: z.boolean().optional().default(false),
})

export const VaultMetaSchema = z.object({
  title: z.string(),
  description: z.string().optional().default(''),
  status: z.enum(['active', 'archived', 'wip']).optional().default('active'),
  tags: z.array(z.string()).optional().default([]),
  stack: z.array(z.string()).optional().default([]),
  entryNote: z.string().optional(),
  repoUrl: z.string().optional(),
  projectSlug: z.string().optional(),
  order: z.number().optional().default(99),
  draft: z.boolean().optional().default(false),
})

export type VaultFrontmatter = z.infer<typeof VaultFrontmatterSchema>
export type VaultMeta = z.infer<typeof VaultMetaSchema>

export interface VaultNote {
  vaultId: string
  slug: string
  path: string
  folder: string
  frontmatter: VaultFrontmatter
  content: string
  links: string[]
  backlinks: string[]
}

export interface Vault {
  id: string
  meta: VaultMeta
  notes: VaultNote[]
  entrySlug: string
}

export interface VaultTreeNode {
  name: string
  path: string
  type: 'folder' | 'file'
  slug?: string
  children?: VaultTreeNode[]
}

const rawVaultFiles = import.meta.glob('/content/vaults/**/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

const rawVaultMetas = import.meta.glob('/content/vaults/*/vault.json', {
  eager: true,
  import: 'default',
}) as Record<string, unknown>

function formatFolderName(id: string): string {
  return id
    .split(/[-_]+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')
}

function parseFrontmatter(raw: string, fallbackTitle: string): { data: VaultFrontmatter; content: string } {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/)
  if (!match) {
    return {
      data: VaultFrontmatterSchema.parse({
        title: fallbackTitle,
        date: new Date().toISOString().slice(0, 10),
      }),
      content: raw,
    }
  }

  const yamlBlock = match[1]
  const body = match[2]
  const parsed: Record<string, unknown> = {}
  let currentKey: string | null = null

  for (const line of yamlBlock.split(/\r?\n/)) {
    const listItem = line.match(/^\s+-\s+(.*)$/)
    if (listItem && currentKey) {
      const arr = Array.isArray(parsed[currentKey]) ? (parsed[currentKey] as string[]) : []
      arr.push(listItem[1].trim().replace(/^['"]|['"]$/g, ''))
      parsed[currentKey] = arr
      continue
    }

    const kv = line.match(/^([a-zA-Z0-9_]+):\s*(.*)$/)
    if (kv) {
      currentKey = kv[1]
      const val = kv[2].trim()
      if (val === 'true') parsed[currentKey] = true
      else if (val === 'false') parsed[currentKey] = false
      else if (val.startsWith('[') && val.endsWith(']')) {
        parsed[currentKey] = val
          .slice(1, -1)
          .split(',')
          .map((s) => s.trim().replace(/^['"]|['"]$/g, ''))
          .filter(Boolean)
      } else if (val) {
        parsed[currentKey] = val.replace(/^['"]|['"]$/g, '')
      } else {
        parsed[currentKey] = []
      }
    }
  }

  if (!parsed.title) parsed.title = fallbackTitle
  if (!parsed.date) parsed.date = new Date().toISOString().slice(0, 10)
  if (typeof parsed.tags === 'string') {
    parsed.tags = parsed.tags
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
  }

  const result = VaultFrontmatterSchema.safeParse(parsed)
  if (result.success) {
    return { data: result.data, content: body }
  }

  return {
    data: VaultFrontmatterSchema.parse({
      title: typeof parsed.title === 'string' ? parsed.title : fallbackTitle,
      date: typeof parsed.date === 'string' ? parsed.date : new Date().toISOString().slice(0, 10),
    }),
    content: body,
  }
}

function buildVaults(): Vault[] {
  const vaultNotesMap = new Map<string, VaultNote[]>()

  for (const [fullPath, raw] of Object.entries(rawVaultFiles)) {
    const relFromVaults = fullPath.replace(/^\/content\/vaults\//, '')
    const parts = relFromVaults.split('/')
    if (parts.length < 2) continue

    const vaultId = parts[0]
    const noteParts = parts.slice(1)

    if (vaultId.startsWith('_') || vaultId.startsWith('.')) continue
    if (noteParts.some((p) => p.startsWith('_') || p.startsWith('.'))) continue

    const relPath = noteParts.join('/')
    const fileName = noteParts[noteParts.length - 1].replace(/\.md$/, '')
    const folder = noteParts.length > 1 ? noteParts.slice(0, -1).join('/') : 'root'
    const slug = relPath.replace(/\.md$/, '').replace(/\//g, '--')

    const { data, content } = parseFrontmatter(raw, fileName)
    if (import.meta.env.PROD && data.draft) continue

    const list = vaultNotesMap.get(vaultId) ?? []
    list.push({
      vaultId,
      slug,
      path: relPath,
      folder,
      frontmatter: data,
      content,
      links: [],
      backlinks: [],
    })
    vaultNotesMap.set(vaultId, list)
  }

  const vaults: Vault[] = []

  for (const [vaultId, notes] of vaultNotesMap.entries()) {
    const metaPath = `/content/vaults/${vaultId}/vault.json`
    const rawMeta = rawVaultMetas[metaPath]
    const parsedMeta = VaultMetaSchema.safeParse(
      rawMeta && typeof rawMeta === 'object'
        ? { title: formatFolderName(vaultId), ...rawMeta }
        : { title: formatFolderName(vaultId) },
    )
    const meta = parsedMeta.success
      ? parsedMeta.data
      : VaultMetaSchema.parse({ title: formatFolderName(vaultId) })

    if (import.meta.env.PROD && meta.draft) continue

    // Build lookup map within this vault
    const lookup = new Map<string, VaultNote>()
    for (const note of notes) {
      lookup.set(note.slug.toLowerCase(), note)
      lookup.set(note.frontmatter.title.toLowerCase(), note)
      const baseName = note.path.split('/').pop()?.replace(/\.md$/, '').toLowerCase()
      if (baseName) lookup.set(baseName, note)
      for (const alias of note.frontmatter.aliases) {
        lookup.set(alias.toLowerCase(), note)
      }
    }

    const wikiRegex = /\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g
    for (const note of notes) {
      const found = new Set<string>()
      let m: RegExpExecArray | null
      while ((m = wikiRegex.exec(note.content)) !== null) {
        const targetKey = m[1].trim().toLowerCase()
        const targetNote = lookup.get(targetKey)
        if (targetNote && targetNote.slug !== note.slug) {
          found.add(targetNote.slug)
        }
      }
      note.links = Array.from(found)
      for (const targetSlug of note.links) {
        const target = notes.find((n) => n.slug === targetSlug)
        if (target && !target.backlinks.includes(note.slug)) {
          target.backlinks.push(note.slug)
        }
      }
    }

    notes.sort((a, b) => a.path.localeCompare(b.path))

    const entryCandidate = meta.entryNote?.replace(/\.md$/, '').replace(/\//g, '--')
    const entryNote =
      (entryCandidate && notes.find((n) => n.slug === entryCandidate)) ||
      notes.find((n) => n.slug.includes('Dashboard') || n.slug.includes('welcome') || n.slug === 'index') ||
      notes[0]

    vaults.push({
      id: vaultId,
      meta,
      notes,
      entrySlug: entryNote?.slug ?? '',
    })
  }

  return vaults.sort((a, b) => a.meta.order - b.meta.order)
}

export const VAULTS: Vault[] = buildVaults()

export function getVaultById(vaultId: string): Vault | undefined {
  return VAULTS.find((v) => v.id === vaultId)
}

export function getVaultNote(vaultId: string, slug: string): VaultNote | undefined {
  return getVaultById(vaultId)?.notes.find((n) => n.slug === slug)
}

export function resolveWikilinkSlug(vaultId: string, target: string): string | undefined {
  const vault = getVaultById(vaultId)
  if (!vault) return undefined
  const key = target.trim().toLowerCase()
  const note = vault.notes.find(
    (n) =>
      n.slug.toLowerCase() === key ||
      n.frontmatter.title.toLowerCase() === key ||
      n.path.split('/').pop()?.replace(/\.md$/, '').toLowerCase() === key ||
      n.frontmatter.aliases.some((a) => a.toLowerCase() === key),
  )
  return note?.slug
}

export function transformVaultMarkdown(content: string, vaultId: string): string {
  const base = import.meta.env.BASE_URL || '/'
  return content.replace(
    /\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g,
    (_full, target: string, alias?: string) => {
      const label = (alias || target).trim()
      const slug = resolveWikilinkSlug(vaultId, target)
      if (slug) {
        return `[${label}](${base}blog/${vaultId}/${slug})`
      }
      return `**${label}**`
    },
  )
}

export function getVaultTree(vaultId: string): VaultTreeNode[] {
  const vault = getVaultById(vaultId)
  if (!vault) return []

  const root: VaultTreeNode[] = []
  for (const note of vault.notes) {
    const parts = note.path.split('/')
    let currentLevel = root

    for (let i = 0; i < parts.length; i++) {
      const part = parts[i]
      const isFile = i === parts.length - 1
      if (isFile) {
        currentLevel.push({
          name: note.frontmatter.title,
          path: note.path,
          type: 'file',
          slug: note.slug,
        })
      } else {
        let folderNode = currentLevel.find((n) => n.type === 'folder' && n.name === part)
        if (!folderNode) {
          folderNode = {
            name: part,
            path: parts.slice(0, i + 1).join('/'),
            type: 'folder',
            children: [],
          }
          currentLevel.push(folderNode)
        }
        currentLevel = folderNode.children!
      }
    }
  }

  return root
}
