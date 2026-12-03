import React from 'react'

interface BannerNode {
  title: string
  sub: string
  accent?: 'rust' | 'blue' | 'red' | 'neutral'
}

interface BannerConfig {
  headerLeft: string
  headerRight: string
  accent: 'rust' | 'blue'
  nodes: [BannerNode, BannerNode, BannerNode]
}

const BANNERS: Record<string, BannerConfig> = {
  'natanz-simulation': {
    headerLeft: 'ICS // 3-TIER TESTBED',
    headerRight: '1410 Hz NOMINAL',
    accent: 'rust',
    nodes: [
      { title: 'PHYSICS ENGINE', sub: '60Hz Rotor ODEs', accent: 'neutral' },
      { title: 'PLC RELAY', sub: 'Stateless / Faults', accent: 'rust' },
      { title: '3D WEBGL HMI', sub: 'React + Three.js', accent: 'blue' },
    ],
  },
  'smart-robotic-arm': {
    headerLeft: 'ROS 2 JAZZY // GAZEBO',
    headerRight: 'UR5e 6-DOF',
    accent: 'blue',
    nodes: [
      { title: 'OLLAMA LLM', sub: 'gemma2:4b JSON', accent: 'blue' },
      { title: 'IK / VALIDATOR', sub: 'Reach + Collision', accent: 'neutral' },
      { title: 'MOVEIT2 + SIM', sub: 'Gazebo Harmonic', accent: 'rust' },
    ],
  },
  'air-mouse': {
    headerLeft: 'ESP32 // BARE-METAL I2C',
    headerRight: '< 10ms LATENCY',
    accent: 'rust',
    nodes: [
      { title: 'MPU6050 IMU', sub: '6-DOF Register I2C', accent: 'rust' },
      { title: 'SENSOR FUSION', sub: 'Complementary + Bias', accent: 'neutral' },
      { title: 'BLE HID', sub: 'Wireless Cursor', accent: 'blue' },
    ],
  },
  'autonomous-vehicle': {
    headerLeft: 'JETSON NANO // ROS 2',
    headerRight: '2D LIDAR SLAM',
    accent: 'blue',
    nodes: [
      { title: 'LIDAR + IMU', sub: 'UART Telemetry', accent: 'blue' },
      { title: 'EKF + NAV2', sub: 'TF2 + SLAM', accent: 'neutral' },
      { title: 'ESP32 PID', sub: 'High-Freq PWM', accent: 'rust' },
    ],
  },
  'riscv-computer': {
    headerLeft: '8-BIT CPU // ARTIX-7 FPGA',
    headerRight: 'DISCRETE + VERILOG',
    accent: 'rust',
    nodes: [
      { title: 'UART LOADER', sub: 'Microcode Ingest', accent: 'neutral' },
      { title: 'CONTROL + ALU', sub: '8-Bit Sequencer', accent: 'rust' },
      { title: 'BUS / REGISTERS', sub: 'Vivado + Logic ICs', accent: 'blue' },
    ],
  },
  'surveillance-system': {
    headerLeft: 'EDGE CV // TRACKING',
    headerRight: 'REAL-TIME SERVO',
    accent: 'blue',
    nodes: [
      { title: 'CAMERA FEED', sub: 'OpenCV Detection', accent: 'blue' },
      { title: 'TARGET LOCK', sub: 'Centroid + PID', accent: 'neutral' },
      { title: 'PAN-TILT RIG', sub: '2-Axis Actuation', accent: 'rust' },
    ],
  },
}

const NODE_STYLES: Record<NonNullable<BannerNode['accent']>, string> = {
  rust: 'border-accent-rust/60 bg-accent-rust/[0.08] text-accent-rust',
  blue: 'border-accent-blue/60 bg-accent-blue/[0.08] text-accent-blue',
  red: 'border-accent-red/60 bg-accent-red/[0.08] text-accent-red',
  neutral: 'border-zinc-700 bg-zinc-900/80 text-zinc-200',
}

export function ProjectBanner({ projectId }: { projectId: string }) {
  const config = BANNERS[projectId]
  if (!config) return null

  return (
    <div className="mb-5 border border-foreground/15 bg-[#0b0b0b] p-3.5 sm:p-4 font-mono">
      {/* Top telemetry bar */}
      <div className="flex items-center justify-between text-[11px] pb-2.5 mb-3 border-b border-zinc-800/90">
        <span className={config.accent === 'rust' ? 'text-accent-rust font-semibold' : 'text-accent-blue font-semibold'}>
          {config.headerLeft}
        </span>
        <span className="text-zinc-400">{config.headerRight}</span>
      </div>

      {/* 3-Stage Architecture Pipeline */}
      <div className="flex flex-col gap-1">
        {config.nodes.map((node, idx) => (
          <React.Fragment key={node.title}>
            <div className={`border px-2.5 py-1.5 flex items-center justify-between gap-2 ${NODE_STYLES[node.accent || 'neutral']}`}>
              <span className="text-[11px] font-semibold tracking-wide truncate">
                {node.title}
              </span>
              <span className="text-[10px] text-zinc-400 shrink-0">
                {node.sub}
              </span>
            </div>
            {idx < 2 && (
              <div className="flex justify-center text-zinc-600 text-[10px] leading-none select-none">
                ↓
              </div>
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  )
}
