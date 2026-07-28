export type PrimitiveType =
  | 'rectangle'
  | 'rounded_rectangle'
  | 'circle'
  | 'ellipse'
  | 'line'
  | 'arrow'
  | 'text'
  | 'highlight'
  | 'brace'
  | 'underline'
  | 'cloud'
  | 'database'
  | 'stick_figure'
  | 'icon'
  | 'bullet_list'
  | 'numbered_list'
  | 'image_placeholder'
  | 'grid'
  | 'table'
  | 'connector'
  | 'callout';

export type ThemeStyle = 'sketch' | 'blueprint' | 'light' | 'dark';

export interface PrimitiveElement {
  id: string;
  type: PrimitiveType;
  x: number; // canvas center relative or absolute coords
  y: number;
  width?: number;
  height?: number;
  rotation?: number; // degrees
  scale?: number;
  color?: string; // stroke color
  fill?: string; // fill color
  strokeWidth?: number;
  roughness?: number; // wobble 0..3
  label?: string;
  labelColor?: string;
  
  // Specific primitive attributes
  startPos?: { x: number; y: number };
  endPos?: { x: number; y: number };
  items?: string[]; // for bullet_list or numbered_list
  text?: string; // for text, callout, highlight
  iconName?: string; // e.g. 'server', 'database', 'cpu', 'cloud', 'user', 'shield', 'box', 'lock', 'code'
  rows?: number; // for grid/table
  cols?: number; // for grid/table
  tableData?: string[][]; // for table
  
  // Animation props
  animation: {
    startTime: number; // relative to scene start in seconds
    duration: number; // seconds
    delay?: number;
    type?: 'draw' | 'write' | 'swipe' | 'pulse' | 'shake' | 'fade';
  };
}

export interface ScenePlan {
  id: string;
  title: string;
  narration: string;
  duration: number; // seconds
  camera?: {
    x: number;
    y: number;
    zoom: number; // 1 = normal, 1.2 = zoomed in
  };
  elements: PrimitiveElement[];
}

export interface WhiteboardPlan {
  id: string;
  title: string;
  description: string;
  narrationScript: string;
  totalDuration: number;
  theme: ThemeStyle;
  aspectRatio: '16:9' | '9:16' | '1:1';
  createdAt: string;
  scenes: ScenePlan[];
}

export interface AudioSyncPoint {
  id: string;
  sceneId: string;
  sceneTitle: string;
  timestamp: number; // in seconds from start of video
  duration: number; // scene duration in seconds
  textSegment: string; // narration text
}

export interface AudioTrack {
  id: string;
  name: string;
  type: 'voiceover' | 'music' | 'sfx';
  url: string; // ObjectURL or data URL for local MP3/WAV file
  duration: number; // audio duration in seconds
  volume: number; // 0..1
  syncPoints: AudioSyncPoint[];
}

export interface ApiConfig {
  baseUrl: string;
  apiKey: string;
  modelName: string;
}

export interface UserSettings {
  animationSpeed: 'slow' | 'normal' | 'fast';
  handwritingWobble: number; // 1 to 3
  cameraSmoothing: boolean;
  paperTexture: boolean;
  gridBackground: boolean;
  markerThickness: number;
  theme: ThemeStyle;
  colorPalette: 'classic' | 'pastel' | 'neon' | 'vibrant';
  enableVoiceover: boolean;
  enableBackgroundMusic: boolean;
}

export interface HistoryItem {
  id: string;
  prompt: string;
  plan: WhiteboardPlan;
  createdAt: string;
  previewThumbnail?: string;
}

export interface PresetPrompt {
  id: string;
  title: string;
  description: string;
  category: 'Cloud & DevOps' | 'System Architecture' | 'AI & Data' | 'Networking' | 'Software Engineering';
  prompt: string;
}
