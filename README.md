# AI Whiteboard Video Generator

> Transform natural language prompts and technical explanations into **hand-drawn, Excalidraw-style whiteboard videos** and exportable **Revideo motion graphic code**.

---

## Overview

**AI Whiteboard Video Generator** is a full-stack web application designed for educators, technical communicators, and content creators. It converts complex topics (e.g., *Kubernetes Architecture*, *RAG Systems*, *Kafka Event Streaming*, *Transformer Models*) into animated, hand-drawn diagram videos.

It provides a dual rendering pipeline:
1. **Interactive HTML5 Rough Canvas Player**: Real-time browser canvas playback powered by `roughjs` with customizable sketch styles, spring-physics animations, camera zooms, and frame controls.
2. **Revideo Code Generator (`@revideo/2d`)**: Generates clean, programmatic motion graphics code compatible with Revideo, complete with organic jitter algorithms and spring overshoot easing.
3. **Audio & Voiceover Synchronization**: Allows uploading local MP3/WAV voiceovers and background music with per-scene timeline sync points.

---

## Key Features

- ** AI-Driven Scene Generation**: Powered by Google Gemini 2.5 / 1.5 Flash (or any OpenAI-compatible endpoint) to convert prompts into structured visual scene plans.
- ** Excalidraw Aesthetic**: Realistic hand-drawn stroke textures, hatched fills, organic wiggle jitter, and hand-written font styling (`Caveat`, `Poppins`).
- ** Revideo Motion Graphic Code Export**: Converts JSON scene graphs into executable Revideo TypeScript code using `@revideo/2d` primitives.
- ** Audio Track Management**: Upload local MP3/WAV files, adjust track volumes, and set exact time markers to align voiceover narration with visual drawing keyframes.
- ** Multiline Auto-Scaling Text**: Smart canvas rendering that dynamically scales font size to prevent label clipping inside containers and arrows.
- ** Preset Explanations**: Pre-loaded diagrams for *Kubernetes Architecture*, *RAG (Retrieval-Augmented Generation)*, and *Kafka Event Streaming*.
- ** Custom Canvas Themes**: Toggle between `Sketch` (notebook cream), `Blueprint` (cyan grid), `Light` (minimal mono), and `Dark` (twilight mode).

---

## Tech Stack

| Domain | Technology |
| :--- | :--- |
| **Frontend Framework** | React 18, Vite, TypeScript |
| **Styling & UI** | Tailwind CSS v4, Lucide React Icons |
| **2D Drawing Engine** | `roughjs` (Canvas API) |
| **Motion Graphics Engine** | Revideo (`@revideo/2d`) |
| **AI / Generation** | Google `@google/genai` (Gemini API) + OpenAI SDK compatible proxy |
| **Server Runtime** | Express.js + Node.js (Full-stack containerized on Cloud Run) |

---

## System Architecture

```
                                  ┌────────────────────────┐
                                  │      User Prompt       │
                                  └───────────┬────────────┘
                                              │
                                              ▼
                                  ┌────────────────────────┐
                                  │   Gemini 2.5 Flash /   │
                                  │   OpenAI API Service   │
                                  └───────────┬────────────┘
                                              │
                                              ▼
                                 ┌──────────────────────────┐
                                 │ Whiteboard Plan (JSON)   │
                                 │ (Scenes, Primitives,     │
                                 │ Coordinates, Animations) │
                                 └────────────┬─────────────┘
                                              │
                        ┌─────────────────────┴─────────────────────┐
                        │                                           │
                        ▼                                           ▼
          ┌───────────────────────────┐               ┌───────────────────────────┐
          │ RoughCanvasPlayer (HTML5) │               │ Revideo Generator Pipeline│
          │                           │               │                           │
          │ • Rough.js Canvas Render  │               │ • @revideo/2d Code Gen    │
          │ • Spring Physics Easing   │               │ • Hand-Drawn Jitter Algo  │
          │ • Auto-Scaling Multiline  │               │ • Audio Track Sync        │
          │ • Camera Pans & Zooms     │               │ • TypeScript Export       │
          └───────────────────────────┘               └───────────────────────────┘
```

---

## Code Snippets

### 1. Spring-Based Overshoot Easing & Organic Jitter (`revideoGenerator.ts`)

```typescript
/** Adds subtle positional variance to shapes, mimicking hand-drawn Excalidraw primitives */
function jitter(val: number, amount = 2.5): number {
  return val + (Math.random() - 0.5) * amount * 2;
}

/** Spring-based overshoot easing for smooth organic hand-drawn movement */
function springEase(t: number): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  const c4 = (2 * Math.PI) / 3;
  return Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * c4) + 1;
}
```

### 2. Auto-Scaling Canvas Multiline Text (`RoughCanvasPlayer.tsx`)

```typescript
function drawMultilineText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  fontSize: number = 16,
  fontFamily: string = 'Poppins, Arial, sans-serif',
  fontWeight: string = '500',
  color: string = '#141413',
  align: CanvasTextAlign = 'center',
  maxWidth?: number
) {
  if (!text) return;
  const lines = text.split('\n');

  let effectiveFontSize = fontSize;
  ctx.font = `${fontWeight} ${effectiveFontSize}px ${fontFamily}`;

  if (maxWidth && maxWidth > 20) {
    let maxLineLen = 0;
    lines.forEach((l) => {
      const w = ctx.measureText(l).width;
      if (w > maxLineLen) maxLineLen = w;
    });
    if (maxLineLen > maxWidth) {
      effectiveFontSize = Math.max(11, Math.floor(fontSize * (maxWidth / maxLineLen)));
      ctx.font = `${fontWeight} ${effectiveFontSize}px ${fontFamily}`;
    }
  }

  const lineHeight = effectiveFontSize * 1.25;
  const totalHeight = lines.length * lineHeight;

  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';

  const startY = y - totalHeight / 2 + lineHeight / 2;
  lines.forEach((line, index) => {
    ctx.fillText(line, x, startY + index * lineHeight);
  });
}
```

---

## Local Development Setup

### Prerequisites
- Node.js >= 18.x
- npm / pnpm

### Installation

```bash
# Clone the repository
git clone https://github.com/harishkotra/ai-whiteboard.git

# Navigate into directory
cd ai-whiteboard-video

# Install dependencies
npm install

# Start development server
npm run dev
```

Open `http://localhost:3000` in your browser.

---

## Forking & Contribution Ideas

We welcome community contributions! If you're interested in extending this project, here are some high-value feature ideas:

1. **Native ElevenLabs AI Voice Synthesis Integration**:
   Auto-generate audio narration MP3s directly from scene `narration` text strings and auto-bind them to the timeline.
2. **Direct MP4 / WebM In-Browser Video Rendering**:
   Integrate `@revideo/renderer` or `@ffmpeg/ffmpeg` WebAssembly to export rendered `.mp4` video files directly in the browser.
3. **Custom Rough.js Hatching Patterns**:
   Add user controls for `hachure`, `zigzag`, `cross-hatch`, and `dots` fill styles on diagram primitives.
4. **Live Manual Canvas Editing Mode**:
   Allow users to drag, resize, or add custom Excalidraw shapes directly on the canvas preview before exporting.

---

## License

MITNC-1.1: MIT-style terms plus a No Capture clause.

Use, copy, modify, merge, publish, distribute and sell this freely, commercial use included.

It is not OSI open source. A lab that trains on public knowledge and then restricts public
research, or VIP-gates frontier models to a hand-picked few, is excluded from the license
until that conduct has been cured publicly for 30 consecutive days.

See [LICENSE](LICENSE) for the full text.
