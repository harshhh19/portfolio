import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { useServerFn } from '@tanstack/react-start'
import { getProjectById, deleteProject, getPosts } from '../lib/db'
import { MarkdownRenderer } from '../lib/markdown'
import { ArrowLeft, Github, ExternalLink, Edit3, Trash2, BookOpen } from 'lucide-react'
import { CyberButton } from '../components/primitives/CyberButton'

export const Route = createFileRoute('/project/$id')({
  loader: async ({ params }) => {
    const [project, allPosts] = await Promise.all([
      getProjectById({ data: params.id }),
      getPosts(),
    ])
    const projectTags = (project.tags || []).map((t: string) => t.toLowerCase())
    const relatedPosts = allPosts.filter((post: any) => {
      if (post.projectId && post.projectId === project.id) return true
      if (project.blogSlug && post.slug === project.blogSlug) return true
      const postTags = (post.tags || []).map((t: string) => t.toLowerCase())
      return postTags.some((t: string) => projectTags.includes(t))
    })
    return { project, relatedPosts }
  },
  component: ProjectDetail,
})

function ProjectDetail() {
  const { project, relatedPosts } = Route.useLoaderData()
  const navigate = useNavigate()
  const deleteProjectFn = useServerFn(deleteProject)

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this project?')) {
      try {
        await deleteProjectFn({ data: id })
        navigate({ to: '/projects', replace: true })
      } catch (err) {
        console.error(err)
        alert('Failed to delete project')
      }
    }
  }

  return (
    <div className="animate-in fade-in duration-500 pb-20 max-w-4xl mx-auto">
      <Link to="/projects" className="inline-flex items-center gap-2 text-muted-foreground hover:text-oled-green transition-colors font-mono text-sm mb-12">
        <ArrowLeft size={16} /> BACK TO PROJECTS
      </Link>

      <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground leading-tight mb-4">
        {project.title}
      </h1>

      <div className="flex flex-wrap gap-2 mb-8">
        {project.tags.map((tag: string) => (
          <span key={tag} className="font-mono text-xs text-accent-rust border border-accent-rust/30 px-2 py-0.5">
            {tag}
          </span>
        ))}
      </div>

      <div className="flex gap-4 mb-12">
        {project.github && (
          <CyberButton href={project.github} variant="blue" className="!p-2.5" title="Source Code">
            <Github size={18} className="inline" />
          </CyberButton>
        )}
        {project.demo && (
          <CyberButton href={project.demo} variant="rust" className="!p-2.5" title="Live Demo">
            <ExternalLink size={18} className="inline" />
          </CyberButton>
        )}
        
        {import.meta.env.DEV && (
          <div className="ml-auto flex gap-2">
             <CyberButton href={`/admin/edit-project/${project.id}`} variant="blue" className="!p-2.5" title="Edit Project">
               <Edit3 size={18} className="inline" />
             </CyberButton>
             <CyberButton onClick={() => handleDelete(project.id)} variant="rust" className="!p-2.5" title="Delete Project">
               <Trash2 size={18} className="inline" />
             </CyberButton>
          </div>
        )}
      </div>

      <div className="mt-8">
        <MarkdownRenderer content={project.body || project.summary} />
      </div>

      {/* Corresponding Blog Posts */}
      <section className="mt-14 pt-8 border-t border-foreground/15">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-mono text-xs uppercase tracking-wider text-accent-rust flex items-center gap-2">
            <BookOpen className="w-3.5 h-3.5" />
            <span>CORRESPONDING TECHNICAL LOGS</span>
          </h2>
          <Link
            to="/blog"
            className="font-mono text-xs text-muted-foreground hover:text-foreground no-underline"
          >
            ALL LOGS →
          </Link>
        </div>

        {relatedPosts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {relatedPosts.map((post: any) => (
              <Link
                key={post.slug}
                to="/blog/$slug"
                params={{ slug: post.slug }}
                className="block p-4 border border-foreground/15 bg-foreground/[0.02] hover:border-accent-rust/50 transition-colors no-underline"
              >
                <div className="font-mono text-[11px] text-muted-foreground mb-1">
                  {new Date(post.created_at).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: '2-digit',
                  })}
                </div>
                <div className="text-sm font-semibold text-foreground">{post.title}</div>
                {post.excerpt && (
                  <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{post.excerpt}</p>
                )}
              </Link>
            ))}
          </div>
        ) : (
          <p className="font-mono text-xs text-muted-foreground border border-foreground/10 p-4 bg-foreground/[0.02]">
            No dedicated blog post linked yet. Tag a post in <code className="text-foreground">data/posts.json</code> with matching tags or <code className="text-foreground">projectId: &quot;{project.id}&quot;</code> to list it here.
          </p>
        )}
      </section>
    </div>
  )
}
