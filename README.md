# Portfolio Showcase & Media Pipeline

A modern developer portfolio built with **Next.js 16**, **React 19**, **Tailwind CSS v4**, and **Framer Motion**, featuring an automated local video/poster optimization workflow (`scripts/optimize-videos.sh`) for fast startup and smooth carousel transitions.

## Features

- **Hero & Top-3 Showcase:** Dedicated `Hero`, `BestStuff`, and `VerticalCarousel` sections driven by structured project metadata (`src/data/projects.ts`)
- **Media Optimization Pipeline:** `npm run optimize:videos` (`scripts/optimize-videos.sh`) deduplicates and compresses project video clips and cover posters for instant loading
- **Smooth Animations:** Powered by **Framer Motion**

## Tech Stack

- **Next.js 16** + **React 19** + **TypeScript**
- **Tailwind CSS v4** + **Framer Motion**

## Local Setup

```bash
npm install
npm run dev
```
