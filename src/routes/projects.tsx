import { createFileRoute, useNavigate, Link } from '@tanstack/react-router'
import { getProjects } from '../lib/db'
import { DotMatrixText } from '../components/primitives/DotMatrixText'
import { SectionLabel } from '../components/primitives/SectionLabel'
import { Card } from '../components/primitives/Card'
import { CyberButton } from '../components/primitives/CyberButton'
import { ProjectBanner } from '../components/ProjectBanner'
import { Plus, X } from 'lucide-react'

type ProjectsSearch = {
  skill?: string
}

export const Route = createFileRoute('/projects')({
  validateSearch: (search: Record<string, unknown>): ProjectsSearch => {
    return {
      skill: typeof search.skill === 'string' ? search.skill : undefined,
    }
  },
  loader: async () => {
    const projects = await getProjects()
    return { projects }
  },
  component: Projects,
})

function Projects() {
  const { projects } = Route.useLoaderData()
  const { skill } = Route.useSearch()
  const navigate = useNavigate()

  const handleCardClick = (e: React.MouseEvent, id: string) => {
    if ((e.target as HTMLElement).closest('a, button')) return;
    navigate({ to: '/project/$id', params: { id } })
  }

  const displayedProjects = skill 
    ? projects.filter(p => p.tags.some((t: string) => t.toLowerCase() === skill.toLowerCase()))
    : projects

  return (
    <div className="animate-in fade-in duration-500 pb-20">
      <DotMatrixText size="xl" as="h1" glow="blue" className="mb-12">
        PROJECTS
      </DotMatrixText>

      <div className="flex items-center justify-between mt-8">
        <SectionLabel number="03" label="HARDWARE & SOFTWARE" />
        <div className="flex items-center gap-3">
          {skill && (
            <Link 
              to="/projects" 
              className="flex items-center gap-1.5 px-3 py-1 border border-accent-blue bg-accent-blue/10 text-accent-blue font-mono text-xs hover:bg-accent-blue/20 transition-colors"
            >
              FILTER: {skill.toUpperCase()}
              <X size={14} />
            </Link>
          )}
          {import.meta.env.DEV && (
            <CyberButton href="/admin/write-project" variant="blue" className="!p-2.5">
              <Plus size={18} />
            </CyberButton>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-6">
        {displayedProjects.length === 0 ? (
          <div className="col-span-full py-12 text-center text-muted-foreground font-mono">
            NO PROJECTS FOUND FOR THIS FILTER.
          </div>
        ) : (
          displayedProjects.map((p) => (
            <Card key={p.id} className="flex flex-col h-full cursor-pointer hover:border-foreground/30 transition-colors" onClick={(e) => handleCardClick(e, p.id)}>
              <ProjectBanner projectId={p.id} />
              <div className="mb-4 flex justify-between items-start">
                <h3 className="font-display text-xl text-foreground">{p.title}</h3>
                <span className="font-mono text-xs text-muted-foreground bg-muted px-2 py-1">
                  {p.date}
                </span>
              </div>
              
              <p className="prose-cyber flex-grow mb-6">
                {p.summary}
              </p>
              
              <div className="flex flex-wrap gap-2 mb-6">
                {p.tags.map((tag: string) => (
                  <Link 
                    key={tag} 
                    to="/projects" 
                    search={{ skill: tag }} 
                    className="font-mono text-xs text-accent-rust border border-accent-rust/30 px-2 py-0.5 hover:bg-accent-rust/10 transition-colors"
                  >
                    {tag}
                  </Link>
                ))}
              </div>

              <div className="flex gap-4 mt-auto">
                {p.github && (
                  <CyberButton href={p.github} variant="blue" className="!py-1.5 !px-3">
                    SRC
                  </CyberButton>
                )}
                {p.demo && (
                  <CyberButton href={p.demo} variant="rust" className="!py-1.5 !px-3">
                    DEMO
                  </CyberButton>
                )}
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
