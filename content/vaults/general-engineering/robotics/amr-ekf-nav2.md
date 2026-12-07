---
title: Autonomous Mobile Robot EKF & Nav2
date: 2026-11-28
tags:
  - robotics
  - ros2
  - slam
status: growing
summary: Fusing 6-DOF IMU and wheel odometry into ROS 2 robot_localization EKF on NVIDIA Jetson Nano.
---

# Autonomous Mobile Robot EKF & Nav2

The AMR stack splits hard real-time motor control on the ESP32 from SLAM and path planning on the [[Jetson Nano]].

> [!note] Sensor Fusion Pipeline
> Wheel encoders and MPU6050 IMU packets stream over [[Custom Binary UART]] at 50 Hz into `robot_localization` before feeding `slam_toolbox` and Nav2.

## Related Notes
- [[Jetson Nano]]
- [[Custom Binary UART]]
- [[UR5e LLM Pipeline]]
