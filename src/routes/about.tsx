import { createFileRoute } from '@tanstack/react-router'
import { DotMatrixText } from '../components/primitives/DotMatrixText'
import { SectionLabel } from '../components/primitives/SectionLabel'
import { Divider } from '../components/primitives/Divider'

export const Route = createFileRoute('/about')({
  component: About,
})

function About() {
  return (
    <div className="animate-in fade-in duration-500 pb-20 p-10 max-w-4xl">
      <DotMatrixText size="xl" as="h1" glow="rust" className="mb-12">
        ABOUT
      </DotMatrixText>

      <SectionLabel number="00" label="SYS_INFO" />
      
      <div className="prose-cyber max-w-2xl text-muted-foreground leading-relaxed">
        <p className="mb-6">
          I am an <strong className="!text-accent-blue font-medium">Embedded and Edge AI Engineer & Researcher</strong>. 
          My work is focused on bridging the gap between bare-metal hardware and intelligent systems. From developing custom RISC-V architectures from logic gates, to deploying local LLMs on simulated ROS2 robotic arms, I build systems that bring AI directly to the edge.
        </p>
        
        <p className="mb-6">
          Beyond building hardware and firmware, I am actively involved in applied research and entrepreneurial engineering. I am a core member of my college's startup incubation club, <strong className="!text-accent-blue font-medium">C.A.R.E (Centre for Applied Research and Engineering)</strong>.
        </p>
        
        <p className="mb-10">
          Through CARE, we successfully incubated <strong className="!text-accent-blue font-medium">Scratchbox</strong>—a next-generation Ed-Tech platform designed to outclass industry standards like HackerRank and SkillRack.
        </p>
        
        <Divider />
        
        <h3 className="font-display text-lg text-foreground mb-4 mt-8">BACKGROUND & LEADERSHIP</h3>
        <ul className="list-disc pl-5 space-y-2">
          <li><strong className="!text-accent-blue font-medium">B.Tech Electronics & Communication Engineering</strong> — Indore Institute of Science and Technology</li>
          <li><strong className="!text-accent-blue font-medium">Embedded Systems & Robotics Researcher</strong> — AIHEITTLR Published Author</li>
          <li><strong className="!text-accent-blue font-medium">C.A.R.E Incubation Club</strong> — Core Member / Startup Incubator</li>
          <li><strong className="!text-accent-blue font-medium">Scratchbox</strong> — Incubated Ed-Tech Platform</li>
        </ul>
      </div>
    </div>
  )
}
