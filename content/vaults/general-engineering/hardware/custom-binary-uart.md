---
title: Custom Binary UART
date: 2026-11-15
tags:
  - embedded
  - esp32
  - uart
status: evergreen
summary: Low-overhead 921600 bps binary telemetry framing with CRC-8 between ESP32 and Jetson Nano.
---

# Custom Binary UART

Text-based serial protocols introduce unnecessary parsing overhead at 50 Hz. Our binary frame uses a 2-byte sync header, payload, and CRC-8 checksum.

Used in [[Autonomous Mobile Robot EKF & Nav2]] and [[Jetson Nano]].
