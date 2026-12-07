import React, { useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeRaw from 'rehype-raw'
import rehypeSanitize, { defaultSchema } from 'rehype-sanitize'
import {
  AlertCircle,
  AlertTriangle,
  BookOpen,
  Bug,
  Check,
  Copy,
  Flame,
  Info,
  Lightbulb,
  Quote,
} from 'lucide-react'

interface MarkdownRendererProps {
  content: string
}

const schema = {
  ...defaultSchema,
  protocols: {
    ...defaultSchema.protocols,
    src: [...(defaultSchema.protocols?.src || []), 'blob', 'data'],
    href: [...(defaultSchema.protocols?.href || []), 'blob', 'data'],
  },
}

const CALLOUT_STYLES: Record<
  string,
  { border: string; bg: string; text: string; icon: React.ReactNode }
> = {
  note: {
    border: 'border-l-accent-blue',
    bg: 'bg-accent-blue/[0.06]',
    text: 'text-accent-blue',
    icon: <Info className="w-4 h-4" />,
  },
  info: {
    border: 'border-l-accent-blue',
    bg: 'bg-accent-blue/[0.06]',
    text: 'text-accent-blue',
    icon: <Info className="w-4 h-4" />,
  },
  important: {
    border: 'border-l-accent-rust',
    bg: 'bg-accent-rust/[0.08]',
    text: 'text-accent-rust',
    icon: <AlertCircle className="w-4 h-4" />,
  },
  tip: {
    border: 'border-l-emerald-500',
    bg: 'bg-emerald-500/[0.06]',
    text: 'text-emerald-500',
    icon: <Lightbulb className="w-4 h-4" />,
  },
  warning: {
    border: 'border-l-amber-500',
    bg: 'bg-amber-500/[0.06]',
    text: 'text-amber-500',
    icon: <AlertTriangle className="w-4 h-4" />,
  },
  caution: {
    border: 'border-l-amber-500',
    bg: 'bg-amber-500/[0.06]',
    text: 'text-amber-500',
    icon: <AlertTriangle className="w-4 h-4" />,
  },
  danger: {
    border: 'border-l-accent-red',
    bg: 'bg-accent-red/[0.06]',
    text: 'text-accent-red',
    icon: <Flame className="w-4 h-4" />,
  },
  bug: {
    border: 'border-l-accent-red',
    bg: 'bg-accent-red/[0.06]',
    text: 'text-accent-red',
    icon: <Bug className="w-4 h-4" />,
  },
  abstract: {
    border: 'border-l-accent-blue',
    bg: 'bg-accent-blue/[0.06]',
    text: 'text-accent-blue',
    icon: <BookOpen className="w-4 h-4" />,
  },
  example: {
    border: 'border-l-zinc-400',
    bg: 'bg-foreground/[0.03]',
    text: 'text-foreground',
    icon: <BookOpen className="w-4 h-4" />,
  },
  quote: {
    border: 'border-l-zinc-500',
    bg: 'bg-foreground/[0.03]',
    text: 'text-muted-foreground',
    icon: <Quote className="w-4 h-4" />,
  },
}

function CodeBlock({ language, code }: { language: string; code: string }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div className="my-5 w-full max-w-full border border-zinc-300 dark:border-zinc-800 bg-[#f4f4f6] dark:bg-[#0c0c0f]">
      <div className="flex items-center justify-between px-3 py-1.5 border-b border-zinc-300 dark:border-zinc-800 font-mono text-[10px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
        <span>{language || 'TEXT'}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 hover:text-foreground cursor-pointer bg-transparent border-none text-inherit"
        >
          {copied ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
          <span>{copied ? 'COPIED' : 'COPY'}</span>
        </button>
      </div>
      <pre className="!m-0 !border-0">
        <code>{code}</code>
      </pre>
    </div>
  )
}

function extractText(node: React.ReactNode): string {
  if (typeof node === 'string') return node
  if (typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(extractText).join('')
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) {
    return extractText(node.props.children)
  }
  return ''
}

export function MarkdownRenderer({ content }: MarkdownRendererProps) {
  return (
    <div className="prose-cyber w-full">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeRaw, [rehypeSanitize, schema]]}
        urlTransform={(value: string) => value}
        components={{
          p: ({ children }) => <p className="max-w-[82ch]">{children}</p>,
          ul: ({ children }) => <ul className="max-w-[82ch]">{children}</ul>,
          ol: ({ children }) => <ol className="max-w-[82ch]">{children}</ol>,
          h1: ({ children }) => (
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight mt-8 mb-4">{children}</h1>
          ),
          h2: ({ children }) => (
            <h2 className="text-xl md:text-2xl font-semibold tracking-tight mt-8 mb-3">{children}</h2>
          ),
          h3: ({ children }) => (
            <h3 className="text-lg font-semibold tracking-tight mt-6 mb-2">{children}</h3>
          ),
          img: ({ ...props }) => (
            <img {...props} className="rounded-sm border border-foreground/20 max-w-full my-4" />
          ),
          pre: ({ children }) => <>{children}</>,
          code: ({ className, children, ...props }) => {
            const raw = String(children).replace(/\n$/, '')
            const langMatch = /language-(\w+)/.exec(className || '')
            const isBlock = Boolean(langMatch) || String(children).includes('\n')
            if (!isBlock) {
              return (
                <code className="inline" {...props}>
                  {children}
                </code>
              )
            }
            return <CodeBlock language={langMatch?.[1]?.toUpperCase() || 'TEXT'} code={raw} />
          },
          blockquote: ({ children }) => {
            const firstText = extractText(children).trim()
            const calloutMatch = firstText.match(/^\[!([a-zA-Z]+)\]([+-])?\s*([^\n]*)/)
            if (calloutMatch) {
              const type = calloutMatch[1].toLowerCase()
              const title = calloutMatch[3]?.trim() || type.toUpperCase()
              const style = CALLOUT_STYLES[type] || CALLOUT_STYLES.note

              // Strip the [!TYPE] token from the first paragraph if possible
              const childArray = React.Children.toArray(children)
              const rest = childArray.map((child, idx) => {
                if (idx === 0 && React.isValidElement<{ children?: React.ReactNode }>(child)) {
                  const text = extractText(child.props.children)
                  const cleaned = text.replace(/^\[![a-zA-Z]+\][+-]?\s*[^\n]*\n?/, '')
                  if (!cleaned.trim()) return null
                  return <p key={idx}>{cleaned}</p>
                }
                return child
              })

              return (
                <div
                  className={`my-5 w-full border border-foreground/15 border-l-4 ${style.border} ${style.bg} p-4`}
                >
                  <div className={`flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider mb-1.5 ${style.text}`}>
                    {style.icon}
                    <span>{title}</span>
                  </div>
                  <div className="text-sm text-foreground/90 space-y-2">{rest}</div>
                </div>
              )
            }

            return <blockquote>{children}</blockquote>
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  )
}
