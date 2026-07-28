import { ApiConfig, WhiteboardPlan, ThemeStyle } from '../types';
import { generateRevideoCode } from '../utils/revideoGenerator';
import { DEMO_PLANS } from '../constants/prompts';

export const DEFAULT_API_CONFIG: ApiConfig = {
  baseUrl: 'https://api.openai.com/v1',
  apiKey: '',
  modelName: 'gpt-4o',
};

/**
 * System prompt instructing the LLM to output a clean JSON WhiteboardPlan
 */
export const WHITEBOARD_SYSTEM_PROMPT = `You are an expert instructional illustrator and whiteboard animator.
Your task is to take an explanation request and generate a structured JSON Whiteboard Plan.

STRICT LAYOUT & DESIGN RULES:
1. Break down the concept into 2 to 4 clear sequential scenes.
2. Canvas coordinate space: (0,0) is screen center. x spans -300 to +300, y spans -150 to +150.
3. Box & Container Sizing: Make rectangles, rounded_rectangles, databases, and clouds at least 150-180px wide and 100-130px tall so labels fit without clipping.
4. Multiline Labels: Always break long text or titles into 2-3 short lines using '\\n' (e.g. "Control Plane\\n(API Server)" or "Vector DB\\n[Embeddings]").
5. Non-overlapping Spacing: Keep at least 90-120px distance between centers of adjacent shapes.
6. Arrows & Connectors: Connect from outer edge of source element to outer edge of target element. Do NOT overlap shapes or text labels.
7. Maximum 5-7 objects per scene. Do NOT overcrowd.
8. Output ONLY raw JSON matching this TypeScript schema, with no markdown codeblocks or extra text:

{
  "id": "unique-id",
  "title": "Title of the explanation",
  "description": "Short overview",
  "narrationScript": "Full voiceover script for the video",
  "totalDuration": 18,
  "theme": "sketch",
  "aspectRatio": "16:9",
  "createdAt": "${new Date().toISOString()}",
  "scenes": [
    {
      "id": "scene-1",
      "title": "Scene 1 Title",
      "narration": "Voiceover for scene 1",
      "duration": 6,
      "camera": { "x": 0, "y": 0, "zoom": 1 },
      "elements": [
        {
          "id": "elem-1",
          "type": "rectangle",
          "x": -180,
          "y": 0,
          "width": 160,
          "height": 110,
          "color": "#3b82f6",
          "fill": "#eff6ff",
          "label": "Client App\\n(User Interface)",
          "animation": { "startTime": 0, "duration": 0.8, "delay": 0.2, "type": "draw" }
        },
        {
          "id": "elem-2",
          "type": "arrow",
          "x": -10,
          "y": 0,
          "startPos": { "x": -100, "y": 0 },
          "endPos": { "x": 80, "y": 0 },
          "color": "#6366f1",
          "label": "Data Flow",
          "animation": { "startTime": 0.8, "duration": 0.6, "delay": 0.2, "type": "draw" }
        }
      ]
    }
  ]
}

Supported Primitive Types:
"rectangle", "rounded_rectangle", "circle", "ellipse", "line", "arrow", "text", "highlight", "brace", "underline", "cloud", "database", "stick_figure", "icon", "bullet_list", "numbered_list", "image_placeholder", "grid", "table", "connector", "callout".
`;

export async function generateWhiteboardPlan(
  prompt: string,
  config: ApiConfig,
  theme: ThemeStyle = 'sketch'
): Promise<{ plan: WhiteboardPlan; revideoCode: string }> {
  // Check for pre-built matching key for instant zero-latency demo
  const lowerPrompt = prompt.toLowerCase();
  if (lowerPrompt.includes('kubernetes') || lowerPrompt.includes('k8s')) {
    const demoPlan = DEMO_PLANS.k8s;
    demoPlan.theme = theme;
    return {
      plan: demoPlan,
      revideoCode: generateRevideoCode(demoPlan),
    };
  }
  if (lowerPrompt.includes('rag') || lowerPrompt.includes('retrieval')) {
    const demoPlan = DEMO_PLANS.rag;
    demoPlan.theme = theme;
    return {
      plan: demoPlan,
      revideoCode: generateRevideoCode(demoPlan),
    };
  }

  // Make request to backend API route
  try {
    const res = await fetch('/api/generate-plan', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        prompt,
        config,
        theme,
      }),
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || `Server responded with status ${res.status}`);
    }

    const data = await res.json();
    const plan: WhiteboardPlan = data.plan;
    const revideoCode = generateRevideoCode(plan);

    return { plan, revideoCode };
  } catch (err: any) {
    console.warn('AI plan generation warning, creating synthetic fallback scene:', err);
    
    // Fallback dynamic plan generator if custom LLM endpoint is unreachable
    const fallbackPlan: WhiteboardPlan = createDynamicFallbackPlan(prompt, theme);
    const revideoCode = generateRevideoCode(fallbackPlan);
    return { plan: fallbackPlan, revideoCode };
  }
}

function createDynamicFallbackPlan(prompt: string, theme: ThemeStyle): WhiteboardPlan {
  const cleanTitle = prompt.length > 30 ? prompt.substring(0, 30) + '...' : prompt;
  return {
    id: `plan-${Date.now()}`,
    title: `Explanation: ${cleanTitle}`,
    description: `Hand-drawn animation breaking down "${prompt}"`,
    narrationScript: `Let's explore ${prompt}. First, we understand the core components. Next, we look at how data flows between them. Finally, we see the output results.`,
    totalDuration: 18,
    theme: theme,
    aspectRatio: '16:9',
    createdAt: new Date().toISOString(),
    scenes: [
      {
        id: 'scene-1',
        title: 'Core Concept & Input',
        narration: `Understanding the initial setup for ${prompt}`,
        duration: 6,
        camera: { x: 0, y: 0, zoom: 1 },
        elements: [
          {
            id: 'hdr-1',
            type: 'text',
            x: 0,
            y: -180,
            text: cleanTitle,
            color: '#0f172a',
            animation: { startTime: 0, duration: 0.6, type: 'write' },
          },
          {
            id: 'hl-1',
            type: 'highlight',
            x: -100,
            y: -170,
            width: 200,
            height: 36,
            fill: '#fef08a',
            animation: { startTime: 0.4, duration: 0.4, type: 'swipe' },
          },
          {
            id: 'input-box',
            type: 'rounded_rectangle',
            x: -200,
            y: 0,
            width: 160,
            height: 110,
            color: '#2563eb',
            fill: '#eff6ff',
            label: 'Client / User Input',
            labelColor: '#1e40af',
            animation: { startTime: 0.8, duration: 0.8, type: 'draw' },
          },
          {
            id: 'arrow-1',
            type: 'arrow',
            x: 0,
            y: 0,
            startPos: { x: -110, y: 0 },
            endPos: { x: 110, y: 0 },
            color: '#6366f1',
            label: 'Sends Request',
            animation: { startTime: 1.6, duration: 0.6, type: 'draw' },
          },
          {
            id: 'core-proc',
            type: 'rectangle',
            x: 200,
            y: 0,
            width: 170,
            height: 110,
            color: '#10b981',
            fill: '#ecfdf5',
            label: 'Processing Engine',
            labelColor: '#065f46',
            animation: { startTime: 2.2, duration: 0.8, type: 'draw' },
          },
        ],
      },
      {
        id: 'scene-2',
        title: 'Database & Storage Integration',
        narration: 'Interacting with persistent database storage.',
        duration: 6,
        camera: { x: 100, y: 0, zoom: 1.1 },
        elements: [
          {
            id: 'db-cyl',
            type: 'database',
            x: 200,
            y: 120,
            width: 140,
            height: 100,
            color: '#8b5cf6',
            fill: '#f3e8ff',
            label: 'Data Store',
            labelColor: '#5b21b6',
            animation: { startTime: 0.3, duration: 0.8, type: 'draw' },
          },
          {
            id: 'db-arrow',
            type: 'arrow',
            x: 200,
            y: 60,
            startPos: { x: 200, y: 55 },
            endPos: { x: 200, y: 70 },
            color: '#8b5cf6',
            label: 'Read / Write',
            animation: { startTime: 1.1, duration: 0.5, type: 'draw' },
          },
          {
            id: 'callout-note',
            type: 'callout',
            x: -120,
            y: 100,
            text: '⚡ Instant low-latency sync',
            color: '#0f172a',
            fill: '#f1f5f9',
            animation: { startTime: 1.6, duration: 0.7, type: 'write' },
          },
        ],
      },
      {
        id: 'scene-3',
        title: 'Final Output & Scaling',
        narration: 'Delivering structured response back to the client.',
        duration: 6,
        camera: { x: 0, y: 0, zoom: 1 },
        elements: [
          {
            id: 'out-txt',
            type: 'text',
            x: 0,
            y: -100,
            text: '✅ Task Completed Successfully',
            color: '#16a34a',
            animation: { startTime: 0.3, duration: 0.8, type: 'write' },
          },
          {
            id: 'hl-out',
            type: 'highlight',
            x: 0,
            y: -90,
            width: 280,
            height: 32,
            fill: '#bbf7d0',
            animation: { startTime: 1.1, duration: 0.5, type: 'swipe' },
          },
        ],
      },
    ],
  };
}
