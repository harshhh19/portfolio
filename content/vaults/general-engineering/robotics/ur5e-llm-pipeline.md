---
title: UR5e LLM Pipeline
date: 2026-11-20
tags:
  - robotics
  - ros2
  - llm
status: evergreen
summary: 3-tier trajectory validation for natural-language UR5e control in ROS 2 Jazzy & Gazebo Harmonic.
---

# UR5e LLM Pipeline

Translating natural language into safe 6-DOF joint trajectories requires deterministic validation between the LLM and MoveIt2.

> [!tip] 3-Tier Validation
> 1. Synonym dictionary normalization
> 2. Quantized `gemma2:4b` JSON schema classification
> 3. MoveIt2 reachability and self-collision check

See also: [[Autonomous Mobile Robot EKF & Nav2]].
