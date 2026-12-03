import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { Printer, Pencil, Check } from 'lucide-react'
import { DotMatrixText } from '../components/primitives/DotMatrixText'
import { SectionLabel } from '../components/primitives/SectionLabel'
import { Divider } from '../components/primitives/Divider'

export const Route = createFileRoute('/about')({
  component: About,
})

function About() {
  const [isEditing, setIsEditing] = useState(false)
  const isDev = import.meta.env.DEV

  const handlePrint = () => {
    const root = document.documentElement
    const wasDark = root.classList.contains('dark')
    if (wasDark) root.classList.remove('dark')
    window.print()
    if (wasDark) root.classList.add('dark')
  }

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

      <Divider />

      <section className="mt-10">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <SectionLabel number="01" label="RESUME" />
          <div className="flex items-center gap-2">
            {isDev && (
              <button
                type="button"
                onClick={() => setIsEditing((v) => !v)}
                className={`inline-flex items-center gap-2 px-3 py-1.5 font-mono text-xs uppercase tracking-wider border transition-colors cursor-pointer bg-transparent ${
                  isEditing
                    ? 'border-accent-blue text-accent-blue bg-accent-blue/10'
                    : 'border-foreground/20 text-muted-foreground hover:text-foreground'
                }`}
              >
                {isEditing ? <Check className="w-3.5 h-3.5" /> : <Pencil className="w-3.5 h-3.5" />}
                <span>{isEditing ? 'Done Editing' : 'Edit Resume'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-2 px-3 py-1.5 font-mono text-xs uppercase tracking-wider border border-accent-rust/40 text-accent-rust hover:bg-accent-rust/10 transition-colors cursor-pointer bg-transparent"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Save PDF</span>
            </button>
          </div>
        </div>

        {/* Dark PDF-style Document Preview */}
        <article
          id="resume-document"
          contentEditable={isEditing}
          suppressContentEditableWarning
          className={`bg-[#0b0b0b] text-zinc-200 border shadow-2xl p-6 sm:p-10 font-sans text-sm leading-relaxed space-y-6 ${
            isEditing ? 'border-accent-blue/60 outline-none ring-1 ring-accent-blue/30' : 'border-foreground/15'
          }`}
        >
          {/* Header */}
          <header className="text-center border-b border-zinc-800 pb-5">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Harsh Singh Chouhan
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400 mt-1.5">
              Indore, Madhya Pradesh &nbsp;|&nbsp; +91 9755124070 &nbsp;|&nbsp;{' '}
              <a href="mailto:harshsinghchouhan1595@gmail.com" className="text-zinc-300 hover:text-accent-rust underline-offset-2 hover:underline">
                harshsinghchouhan1595@gmail.com
              </a>
            </p>
            <p className="text-xs text-zinc-400 mt-1 flex flex-wrap justify-center gap-x-2">
              <a href="https://www.linkedin.com/in/harsh-singh-chouhan-4626302a6" target="_blank" rel="noopener noreferrer" className="text-accent-blue hover:underline">
                linkedin.com/in/harsh-singh-chouhan
              </a>
              <span>|</span>
              <a href="https://github.com/harshhh19" target="_blank" rel="noopener noreferrer" className="text-accent-blue hover:underline">
                github.com/harshhh19
              </a>
              <span>|</span>
              <a href="https://harshhh19.github.io/portfolio/" target="_blank" rel="noopener noreferrer" className="text-accent-blue hover:underline">
                Portfolio
              </a>
            </p>
          </header>

          {/* Summary */}
          <section>
            <h3 className="text-xs font-mono uppercase tracking-widest text-accent-rust border-b border-zinc-800 pb-1 mb-2.5">
              Summary
            </h3>
            <p className="text-zinc-300 text-xs sm:text-sm">
              Embedded Systems and Robotics Engineer with hands-on experience in real-time sensor fusion (6-DOF IMU, LiDAR), serial telemetry, and PWM motor control on ESP32 and NVIDIA Jetson platforms. Proven background in hardware assembly, bare-metal peripheral interfacing, and field troubleshooting. Ready for extensive field trials, UAV integration, and autonomous systems testing.
            </p>
          </section>

          {/* Education */}
          <section>
            <h3 className="text-xs font-mono uppercase tracking-widest text-accent-rust border-b border-zinc-800 pb-1 mb-2.5">
              Education
            </h3>
            <div className="flex flex-col sm:flex-row sm:justify-between text-xs sm:text-sm">
              <div>
                <p className="font-semibold text-white">Indore Institute of Science and Technology</p>
                <p className="italic text-zinc-400">B.Tech, Electronics and Communication Engineering (affiliated to RGPV)</p>
              </div>
              <div className="sm:text-right text-zinc-400 mt-1 sm:mt-0">
                <p>Indore, MP</p>
                <p>2023 – 2027</p>
              </div>
            </div>
          </section>

          {/* Technical Skills */}
          <section>
            <h3 className="text-xs font-mono uppercase tracking-widest text-accent-rust border-b border-zinc-800 pb-1 mb-2.5">
              Technical Skills
            </h3>
            <div className="space-y-1.5 text-xs sm:text-sm text-zinc-300">
              <p><strong className="text-white">Embedded &amp; Hardware:</strong> ESP32, STM32 basics, NVIDIA Jetson Nano, Raspberry Pi, KiCad, PWM Motor Drivers, 6-DOF IMUs, LiDAR, Power Distribution &amp; Soldering.</p>
              <p><strong className="text-white">Protocols &amp; Telemetry:</strong> UART, I2C, SPI, CAN Bus fundamentals, Serial Telemetry, Hardware Timers, GPIO.</p>
              <p><strong className="text-white">Robotics &amp; Autonomy:</strong> ROS2 (Humble/Iron), Nav2, MoveIt2, 2D/3D LiDAR SLAM, EKF (robot_localization), TF2, Kinematics, Gazebo.</p>
              <p><strong className="text-white">Languages &amp; Tools:</strong> Modern C++ (C++14/17), Python, Linux (Ubuntu 22.04, Bash), Git, Docker, CMake, Verilog, Xilinx Vivado.</p>
              <p><strong className="text-white">Edge AI &amp; Perception:</strong> OpenCV, Jetson Inference, Point Clouds, Edge Classification.</p>
            </div>
          </section>

          {/* Projects */}
          <section>
            <h3 className="text-xs font-mono uppercase tracking-widest text-accent-rust border-b border-zinc-800 pb-1 mb-3">
              Projects
            </h3>
            <div className="space-y-4 text-xs sm:text-sm">
              <div>
                <div className="flex flex-col sm:flex-row sm:justify-between font-semibold text-white">
                  <span>Autonomous Mobile Robot Prototype with Multi-Sensor Fusion &amp; SLAM <span className="font-normal italic text-zinc-400">| ROS2, Jetson, ESP32</span></span>
                  <span className="text-zinc-400 font-mono text-xs">2026 – Present</span>
                </div>
                <ul className="list-disc pl-5 mt-1.5 space-y-1 text-zinc-300">
                  <li>Integrated 2D LiDAR SLAM, TF2 transform trees, and waypoint navigation on <strong className="text-white">NVIDIA Jetson Nano</strong> for real-time localization and autonomous field testing.</li>
                  <li>Programmed real-time closed-loop PID velocity control firmware on an <strong className="text-white">ESP32 via high-frequency PWM</strong>, actively mitigating actuator deadbands and physical disturbances.</li>
                  <li>Designed a custom low-overhead <strong className="text-white">UART serial telemetry protocol</strong> streaming 6-DOF IMU and odometry data into <strong className="text-white">ROS2 robot_localization (EKF)</strong> for drift-resilient attitude and state estimation.</li>
                  <li>Validated system kinematics and dynamic recovery behaviors in <strong className="text-white">ROS2/Gazebo</strong> simulation prior to physical hardware integration and troubleshooting.</li>
                </ul>
              </div>

              <div>
                <div className="flex flex-col sm:flex-row sm:justify-between font-semibold text-white">
                  <span>Precision Low-Latency Embedded Peripheral &amp; Sensor Driver <span className="font-normal italic text-zinc-400">| ESP32, MPU6050</span></span>
                  <span className="text-zinc-400 font-mono text-xs">2025</span>
                </div>
                <ul className="list-disc pl-5 mt-1.5 space-y-1 text-zinc-300">
                  <li>Developed bare-metal <strong className="text-white">I2C register-level drivers</strong> for an MPU6050 6-DOF IMU on ESP32, bypassing high-overhead third-party libraries to achieve sub-10 ms sensor polling latency.</li>
                  <li>Implemented digital calibration routines, complementary filtering, and zero-motion bias cancellation to eliminate attitude drift; integrated debounced hardware inputs and rotary encoder decoding.</li>
                </ul>
              </div>

              <div>
                <div className="flex flex-col sm:flex-row sm:justify-between font-semibold text-white">
                  <span>8-Bit Modular Computer &amp; Physical Hardware Prototyping <span className="font-normal italic text-zinc-400">| Digital Electronics, UART, FPGA</span></span>
                  <span className="text-zinc-400 font-mono text-xs">2026 – Present</span>
                </div>
                <ul className="list-disc pl-5 mt-1.5 space-y-1 text-zinc-300">
                  <li>Assembled a multi-board hardware system from discrete logic ICs with a <strong className="text-white">UART serial interface</strong> for microcode loading, troubleshooting bus contention, clock timing, and power distribution across physical interconnects.</li>
                  <li>Designed and simulated the 8-bit control sequencer, ALU, and register logic in <strong className="text-white">Verilog</strong> on an <strong className="text-white">AMD Xilinx Artix-7 FPGA</strong> via Xilinx Vivado.</li>
                </ul>
              </div>

              <div>
                <div className="flex flex-col sm:flex-row sm:justify-between font-semibold text-white">
                  <span>Multimodal Manipulator Control Pipeline with Validation Layers <span className="font-normal italic text-zinc-400">| ROS2, MoveIt2</span></span>
                  <span className="text-zinc-400 font-mono text-xs">2026</span>
                </div>
                <ul className="list-disc pl-5 mt-1.5 space-y-1 text-zinc-300">
                  <li>Designed an end-to-end natural-language control pipeline for a simulated UR5e 6-DOF manipulator, translating task goals into collision-free joint trajectories via MoveIt2 action servers.</li>
                  <li>Engineered a <strong className="text-white">3-tier validation architecture</strong> (synonym dictionary, quantized LLM classifier, reachability/collision checker) to guarantee safe and deterministic waypoint execution in shared workcells.</li>
                  <li>Containerized the complete multi-node ROS2 stack using <strong className="text-white">Docker</strong> for reproducible, host-independent deployment.</li>
                </ul>
              </div>
            </div>
          </section>

          {/* Publications & Research */}
          <section>
            <h3 className="text-xs font-mono uppercase tracking-widest text-accent-rust border-b border-zinc-800 pb-1 mb-2.5">
              Publications &amp; Research
            </h3>
            <div className="text-xs sm:text-sm">
              <div className="flex flex-col sm:flex-row sm:justify-between font-semibold text-white">
                <span>Soybean Root Health Assessment via RNN Image Classification</span>
                <span className="text-zinc-400 font-mono text-xs">2024 – 2025</span>
              </div>
              <ul className="list-disc pl-5 mt-1.5 space-y-1 text-zinc-300">
                <li>Developed a Recurrent Neural Network (RNN)-based image classification model for soybean root health analysis, achieving 87% accuracy on 2,000 field images.</li>
                <li>Presented at AIHEITTLR 2024 and published in the <span className="italic">American Journal of Smart Technology and Solutions (AJSTS)</span>, Vol. 4 (2025).</li>
              </ul>
            </div>
          </section>

          {/* Certifications */}
          <section>
            <h3 className="text-xs font-mono uppercase tracking-widest text-accent-rust border-b border-zinc-800 pb-1 mb-2.5">
              Certifications
            </h3>
            <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm text-zinc-300">
              <li>Signal Classification with Deep Learning – MathWorks, 2026</li>
              <li>Signal Processing Onramp – MathWorks, 2026</li>
            </ul>
          </section>
        </article>
      </section>
    </div>
  )
}
