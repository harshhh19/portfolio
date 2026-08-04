export interface Project {
  id: string
  title: string
  date: string
  summary: string
  tags: string[]
  github?: string
  demo?: string
  image?: string
}

export const PROJECTS: Project[] = [
  {
    id: 'natanz-simulation',
    title: 'Natanz Centrifuge Simulation',
    date: '2026-06',
    summary: 'A 3-tier cyber-physical testbed modeling a Stuxnet-class vulnerability in a uranium enrichment plant. Features a physics backend, stateless PLC relay, and a React/Three.js frontend dashboard.',
    tags: ['React', 'Three.js', 'Cybersecurity', 'Web'],
  },
  {
    id: 'smart-robotic-arm',
    title: 'Smart Robotic Arm (LLM/ROS2)',
    date: '2026-06',
    summary: 'A direct language-to-robot control pipeline integrating a local LLM (gemma2:4b via Ollama) with a simulated UR5e robotic arm using ROS2 Lyrical Luth and Gazebo Harmonic.',
    tags: ['ROS2', 'LLM', 'Gazebo', 'Python', 'Robotics'],
  },
  {
    id: 'air-mouse',
    title: 'ESP32 Air Mouse',
    date: '2025-12',
    summary: 'A wireless, wearable air mouse utilizing an ESP32 and MPU6050. Processes 6-axis IMU data with Kalman filtering and transmits cursor data via Bluetooth HID for hands-free navigation.',
    tags: ['ESP32', 'C++', 'BLE', 'IMU', 'Hardware'],
  },
  {
    id: 'autonomous-vehicle',
    title: 'Autonomous Vehicle with SLAM',
    date: 'Ongoing',
    summary: 'A GPS- and camera-based autonomous vehicle employing Simultaneous Localization and Mapping (SLAM) with real-time sensor fusion and computer vision decision-making.',
    tags: ['C++', 'Computer Vision', 'SLAM', 'Sensor Fusion'],
  },
  {
    id: 'riscv-computer',
    title: '16-bit RISC-V Computer',
    date: 'Ongoing',
    summary: 'A fully custom 16-bit RISC-V processor designed from logic gates with a custom ISA. Simulated in Proteus/Vivado and deployed to FPGA/PCB.',
    tags: ['Verilog', 'FPGA', 'PCB Design', 'Digital Electronics'],
  },
  {
    id: 'surveillance-system',
    title: 'Auto-Aiming Defense System',
    date: '2024',
    summary: 'Conceptualization and CAD design for an auto-aiming tear gas projectile machine integrated with a 24-hour camera surveillance system for security and defense applications.',
    tags: ['CAD', 'Hardware Design', 'Defense'],
  }
]
