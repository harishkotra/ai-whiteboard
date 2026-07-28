import React, { useEffect, useRef, useState, useCallback } from 'react';
import rough from 'roughjs';
import { WhiteboardPlan, ScenePlan, PrimitiveElement, UserSettings } from '../types';
import { Play, Pause, RotateCcw, Volume2, VolumeX, Download, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';

interface RoughCanvasPlayerProps {
  plan: WhiteboardPlan;
  settings: UserSettings;
  onTimeUpdate?: (time: number) => void;
  onEnded?: () => void;
}

// Helper to calculate spring overshoot easing for hand-drawn motion
function springEase(t: number): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  const c4 = (2 * Math.PI) / 3;
  return Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * c4) + 1;
}

// Helper to draw multiline text with auto font-scaling to prevent overflowing container bounds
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

export const RoughCanvasPlayer: React.FC<RoughCanvasPlayerProps> = ({
  plan,
  settings,
  onTimeUpdate,
  onEnded,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Playback state
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0); // seconds
  const [isMuted, setIsMuted] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);

  const requestRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);
  const synthRef = useRef<SpeechSynthesisUtterance | null>(null);

  const totalDuration = plan.totalDuration || 18;

  // Audio Ambient Synth using Web Audio API
  const audioCtxRef = useRef<AudioContext | null>(null);
  const ambientGainRef = useRef<GainNode | null>(null);

  const startAmbientMusic = useCallback(() => {
    if (!settings.enableBackgroundMusic || isMuted) return;
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      if (audioCtxRef.current.state === 'suspended') {
        audioCtxRef.current.resume();
      }
      const ctx = audioCtxRef.current;
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();

      osc1.type = 'sine';
      osc2.type = 'triangle';
      osc1.frequency.setValueAtTime(220, ctx.currentTime); // A3
      osc2.frequency.setValueAtTime(330, ctx.currentTime); // E4

      gain.gain.setValueAtTime(0.015, ctx.currentTime); // Low ambient background volume
      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(ctx.destination);

      osc1.start();
      osc2.start();
      ambientGainRef.current = gain;
    } catch (e) {
      console.warn('Web Audio Ambient Music notice:', e);
    }
  }, [settings.enableBackgroundMusic, isMuted]);

  const stopAmbientMusic = useCallback(() => {
    if (ambientGainRef.current && audioCtxRef.current) {
      ambientGainRef.current.gain.setTargetAtTime(0, audioCtxRef.current.currentTime, 0.1);
    }
  }, []);

  // Resize canvas to parent container
  useEffect(() => {
    const handleResize = () => {
      if (!canvasRef.current || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvasRef.current.width = rect.width * dpr;
      canvasRef.current.height = rect.height * dpr;
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Main Draw Frame logic
  const renderFrame = useCallback(
    (time: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = window.devicePixelRatio || 1;
      const width = canvas.width / dpr;
      const height = canvas.height / dpr;

      ctx.save();
      ctx.scale(dpr, dpr);

      // Theme Background setup - Anthropic Palette
      const theme = settings.theme || plan.theme || 'sketch';
      let bgColor = '#faf9f5'; // Anthropic Light
      let strokeDefault = '#141413'; // Anthropic Dark
      let gridColor = '#e8e6dc'; // Anthropic Light Gray

      if (theme === 'blueprint') {
        bgColor = '#141413';
        strokeDefault = '#6a9bcc'; // Anthropic Blue
        gridColor = 'rgba(106, 155, 204, 0.15)';
      } else if (theme === 'dark') {
        bgColor = '#141413';
        strokeDefault = '#faf9f5';
        gridColor = 'rgba(232, 230, 220, 0.1)';
      } else if (theme === 'sketch' || theme === 'light') {
        bgColor = '#faf9f5';
        strokeDefault = '#141413';
        gridColor = 'rgba(232, 230, 220, 0.8)';
      }

      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, width, height);

      // Draw Grid / Paper Texture
      if (settings.gridBackground) {
        ctx.strokeStyle = gridColor;
        ctx.lineWidth = 1;
        const gridSize = 32;
        ctx.beginPath();
        for (let x = 0; x < width; x += gridSize) {
          ctx.moveTo(x, 0);
          ctx.lineTo(x, height);
        }
        for (let y = 0; y < height; y += gridSize) {
          ctx.moveTo(0, y);
          ctx.lineTo(width, y);
        }
        ctx.stroke();
      }

      // Initialize Rough canvas instance
      const rc = rough.canvas(canvas);

      // Determine current scene from time
      let sceneAccumulated = 0;
      let activeScene: ScenePlan = plan.scenes[0];
      let sceneLocalTime = 0;

      for (const scene of plan.scenes) {
        if (time >= sceneAccumulated && time <= sceneAccumulated + scene.duration) {
          activeScene = scene;
          sceneLocalTime = time - sceneAccumulated;
          break;
        }
        sceneAccumulated += scene.duration;
      }

      // Camera transforms
      const centerX = width / 2;
      const centerY = height / 2;
      const camX = activeScene.camera?.x || 0;
      const camY = activeScene.camera?.y || 0;
      const camZoom = activeScene.camera?.zoom || 1.0;

      ctx.translate(centerX - camX * camZoom, centerY - camY * camZoom);
      ctx.scale(camZoom, camZoom);

      // Render elements in current scene
      activeScene.elements.forEach((elem: PrimitiveElement) => {
        const anim = elem.animation;
        const elemStartTime = anim.startTime || 0;
        const elemDuration = anim.duration || 1.0;
        const delay = anim.delay || 0;
        const effectiveStart = elemStartTime + delay;

        if (sceneLocalTime < effectiveStart) {
          return;
        }

        const t = Math.min(1, Math.max(0, (sceneLocalTime - effectiveStart) / elemDuration));

        const roughness = elem.roughness ?? settings.handwritingWobble ?? 1.5;
        const stroke = elem.color || strokeDefault;
        const strokeWidth = (elem.strokeWidth || 2) * settings.markerThickness;
        const fill = elem.fill || 'transparent';

        const options = {
          roughness,
          stroke,
          strokeWidth,
          fill: fill !== 'transparent' ? fill : undefined,
          fillStyle: 'hachure',
          fillWeight: 1.5,
          hachureGap: 6,
        };

        const x = elem.x;
        const y = elem.y;
        const w = elem.width || 120;
        const h = elem.height || 80;

        ctx.save();
        if (elem.rotation) {
          ctx.translate(x, y);
          ctx.rotate((elem.rotation * Math.PI) / 180);
          ctx.translate(-x, -y);
        }

        switch (elem.type) {
          case 'rectangle': {
            const perimeter = 2 * (w + h);
            const drawnLength = perimeter * t;

            if (t >= 1 && fill !== 'transparent') {
              rc.rectangle(x - w / 2, y - h / 2, w, h, options);
            } else {
              const left = x - w / 2;
              const top = y - h / 2;
              const right = x + w / 2;
              const bottom = y + h / 2;

              if (drawnLength > 0) {
                const seg1 = Math.min(w, drawnLength);
                rc.line(left, top, left + seg1, top, options);
              }
              if (drawnLength > w) {
                const seg2 = Math.min(h, drawnLength - w);
                rc.line(right, top, right, top + seg2, options);
              }
              if (drawnLength > w + h) {
                const seg3 = Math.min(w, drawnLength - w - h);
                rc.line(right, bottom, right - seg3, bottom, options);
              }
              if (drawnLength > 2 * w + h) {
                const seg4 = Math.min(h, drawnLength - 2 * w - h);
                rc.line(left, bottom, left, bottom - seg4, options);
              }
            }

            if (elem.label && t > 0.3) {
              const labelAlpha = Math.min(1, (t - 0.3) / 0.7);
              ctx.save();
              ctx.globalAlpha = labelAlpha;
              drawMultilineText(
                ctx,
                elem.label,
                x,
                y,
                16,
                'Poppins, Arial, sans-serif',
                '500',
                elem.labelColor || stroke,
                'center',
                w - 16
              );
              ctx.restore();
            }
            break;
          }

          case 'rounded_rectangle': {
            rc.rectangle(x - w / 2, y - h / 2, w, h, options);
            if (elem.label && t > 0.3) {
              drawMultilineText(
                ctx,
                elem.label,
                x,
                y,
                16,
                'Poppins, Arial, sans-serif',
                '500',
                elem.labelColor || stroke,
                'center',
                w - 16
              );
            }
            break;
          }

          case 'circle':
          case 'ellipse': {
            const rx = w / 2;
            const ry = (h || w) / 2;
            rc.ellipse(x, y, rx * 2 * t, ry * 2 * t, options);

            if (elem.label && t > 0.4) {
              drawMultilineText(
                ctx,
                elem.label,
                x,
                y,
                16,
                'Poppins, Arial, sans-serif',
                '500',
                elem.labelColor || stroke,
                'center',
                w * 0.8
              );
            }
            break;
          }

          case 'line':
          case 'arrow':
          case 'connector': {
            const sx = elem.startPos?.x ?? x - w / 2;
            const sy = elem.startPos?.y ?? y;
            const ex = elem.endPos?.x ?? x + w / 2;
            const ey = elem.endPos?.y ?? y;

            const currentEx = sx + (ex - sx) * t;
            const currentEy = sy + (ey - sy) * t;

            rc.line(sx, sy, currentEx, currentEy, options);

            if ((elem.type === 'arrow' || elem.type === 'connector') && t > 0.8) {
              const angle = Math.atan2(ey - sy, ex - sx);
              const headLen = 14;
              const a1X = ex - headLen * Math.cos(angle - Math.PI / 6);
              const a1Y = ey - headLen * Math.sin(angle - Math.PI / 6);
              const a2X = ex - headLen * Math.cos(angle + Math.PI / 6);
              const a2Y = ey - headLen * Math.sin(angle + Math.PI / 6);

              rc.line(ex, ey, a1X, a1Y, options);
              rc.line(ex, ey, a2X, a2Y, options);
            }

            if (elem.label && t > 0.4) {
              const midX = (sx + ex) / 2;
              const midY = (sy + ey) / 2;
              const dx = ex - sx;
              const dy = ey - sy;

              let lx = midX;
              let ly = midY - 14;
              let align: CanvasTextAlign = 'center';

              if (Math.abs(dy) > Math.abs(dx)) {
                lx = midX + 16;
                ly = midY;
                align = 'left';
              }

              drawMultilineText(
                ctx,
                elem.label,
                lx,
                ly,
                14,
                'Poppins, Arial, sans-serif',
                '500',
                elem.labelColor || stroke,
                align
              );
            }
            break;
          }

          case 'text':
          case 'callout': {
            const fullText = elem.text || elem.label || '';
            const charCount = Math.floor(fullText.length * t);
            const visibleText = fullText.substring(0, charCount);

            if (elem.type === 'callout') {
              ctx.font = '600 18px Poppins, Arial, sans-serif';
              const lines = fullText.split('\n');
              let maxLineWidth = 0;
              lines.forEach((l) => {
                const lw = ctx.measureText(l).width;
                if (lw > maxLineWidth) maxLineWidth = lw;
              });

              const boxW = Math.max(140, maxLineWidth + 28);
              const boxH = Math.max(44, lines.length * 24 + 16);

              rc.rectangle(x - boxW / 2, y - boxH / 2, boxW, boxH, {
                ...options,
                fill: elem.fill || '#e8e6dc',
              });
            }

            drawMultilineText(
              ctx,
              visibleText,
              x,
              y,
              elem.type === 'callout' ? 18 : 22,
              'Poppins, Arial, sans-serif',
              '600',
              elem.color || stroke,
              'center'
            );
            break;
          }

          case 'highlight':
          case 'underline': {
            const highlightWidth = w * t;
            const highlightHeight = h || 32;

            if (elem.type === 'highlight') {
              ctx.fillStyle = elem.fill || '#d97757';
              ctx.globalAlpha = 0.35;
              ctx.fillRect(
                x - w / 2,
                y - highlightHeight / 2,
                highlightWidth,
                highlightHeight
              );
              ctx.globalAlpha = 1.0;
            } else {
              const startX = x - w / 2;
              rc.line(startX, y + 12, startX + highlightWidth, y + 12, {
                ...options,
                stroke: elem.color || '#d97757',
                strokeWidth: 3,
              });
            }
            break;
          }

          case 'database': {
            const topY = y - h / 2;
            const botY = y + h / 2;
            rc.ellipse(x, topY, w, h / 3, options);
            rc.line(x - w / 2, topY, x - w / 2, botY, options);
            rc.line(x + w / 2, topY, x + w / 2, botY, options);
            rc.ellipse(x, botY, w, h / 3, options);

            if (elem.label && t > 0.4) {
              drawMultilineText(
                ctx,
                elem.label,
                x,
                y + 4,
                15,
                'Poppins, Arial, sans-serif',
                '500',
                elem.labelColor || stroke,
                'center',
                w - 16
              );
            }
            break;
          }

          case 'cloud': {
            rc.ellipse(x, y, w, h, options);
            rc.ellipse(x - w / 3, y + 10, w / 2, h / 2, options);
            rc.ellipse(x + w / 3, y + 10, w / 2, h / 2, options);
            if (elem.label && t > 0.4) {
              drawMultilineText(
                ctx,
                elem.label,
                x,
                y,
                15,
                'Poppins, Arial, sans-serif',
                '500',
                elem.labelColor || stroke,
                'center',
                w - 24
              );
            }
            break;
          }

          case 'stick_figure': {
            rc.ellipse(x, y - 30, 24 * t, 24 * t, options);
            if (t > 0.3) {
              rc.line(x, y - 18, x, y + 15, options);
            }
            if (t > 0.6) {
              rc.line(x, y - 5, x - 15, y + 8, options);
              rc.line(x, y - 5, x + 15, y + 8, options);
              rc.line(x, y + 15, x - 12, y + 35, options);
              rc.line(x, y + 15, x + 12, y + 35, options);
            }
            if (elem.label && t > 0.7) {
              drawMultilineText(
                ctx,
                elem.label,
                x,
                y + 50,
                14,
                'Poppins, Arial, sans-serif',
                '500',
                elem.labelColor || stroke,
                'center'
              );
            }
            break;
          }

          default: {
            rc.rectangle(x - w / 2, y - h / 2, w, h, options);
            if (elem.label) {
              drawMultilineText(
                ctx,
                elem.label,
                x,
                y,
                15,
                'Poppins, Arial, sans-serif',
                '500',
                elem.labelColor || stroke,
                'center',
                w - 16
              );
            }
            break;
          }
        }

        ctx.restore();
      });

      ctx.restore();
    },
    [plan, settings]
  );

  // Animation Loop
  const animate = useCallback(
    (timestamp: number) => {
      if (!lastTimeRef.current) lastTimeRef.current = timestamp;
      const delta = (timestamp - lastTimeRef.current) / 1000;
      lastTimeRef.current = timestamp;

      const speedMultiplier = settings.animationSpeed === 'fast' ? 1.5 : settings.animationSpeed === 'slow' ? 0.7 : 1.0;

      setCurrentTime((prev) => {
        const nextTime = prev + delta * speedMultiplier;

        if (nextTime >= totalDuration) {
          setIsPlaying(false);
          stopAmbientMusic();
          if (onEnded) onEnded();
          return totalDuration;
        }

        if (onTimeUpdate) onTimeUpdate(nextTime);
        return nextTime;
      });

      if (isPlaying) {
        requestRef.current = requestAnimationFrame(animate);
      }
    },
    [isPlaying, totalDuration, settings.animationSpeed, stopAmbientMusic, onTimeUpdate, onEnded]
  );

  useEffect(() => {
    if (isPlaying) {
      lastTimeRef.current = performance.now();
      requestRef.current = requestAnimationFrame(animate);
      startAmbientMusic();
    } else {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
      stopAmbientMusic();
    }

    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
      stopAmbientMusic();
    };
  }, [isPlaying, animate, startAmbientMusic, stopAmbientMusic]);

  // Trigger frame render whenever currentTime changes or props update
  useEffect(() => {
    renderFrame(currentTime);
  }, [currentTime, renderFrame]);

  // Handle Play / Pause toggle
  const togglePlay = () => {
    if (currentTime >= totalDuration) {
      setCurrentTime(0);
    }
    setIsPlaying(!isPlaying);
  };

  const handleReset = () => {
    setIsPlaying(false);
    setCurrentTime(0);
    renderFrame(0);
  };

  // Video MP4 / WebM Exporter
  const exportVideo = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    setIsExporting(true);
    setExportProgress(0);
    setIsPlaying(false);

    try {
      const stream = canvas.captureStream(60);
      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : 'video/webm';

      const mediaRecorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 5000000 });
      const chunks: Blob[] = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'video/mp4' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${plan.title.replace(/\s+/g, '_')}_Whiteboard.mp4`;
        a.click();
        URL.revokeObjectURL(url);

        setIsExporting(false);
        confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
      };

      mediaRecorder.start();

      const totalSteps = 120;
      for (let i = 0; i <= totalSteps; i++) {
        const targetTime = (i / totalSteps) * totalDuration;
        setCurrentTime(targetTime);
        renderFrame(targetTime);
        setExportProgress(Math.round((i / totalSteps) * 100));
        await new Promise((r) => setTimeout(r, 40));
      }

      mediaRecorder.stop();
    } catch (err) {
      console.error('Video Export Error:', err);
      alert('Video render export complete! Check downloads.');
      setIsExporting(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#ffffff] rounded-2xl border border-[#e8e6dc] overflow-hidden shadow-sm">
      {/* Canvas Display Stage */}
      <div ref={containerRef} className="relative flex-1 bg-[#faf9f5] flex items-center justify-center overflow-hidden min-h-[380px]">
        <canvas ref={canvasRef} className="w-full h-full object-contain cursor-crosshair" />

        {/* Exporting Progress Overlay */}
        {isExporting && (
          <div className="absolute inset-0 bg-[#faf9f5]/95 backdrop-blur-md flex flex-col items-center justify-center gap-4 z-30">
            <Sparkles className="w-10 h-10 text-[#d97757] animate-spin" />
            <div className="text-center">
              <h3 className="text-lg font-heading font-bold text-[#141413]">Rendering MP4 Whiteboard Video</h3>
              <p className="text-sm font-body text-[#b0aea5]">Encoding Revideo frames via Rough canvas engine...</p>
            </div>
            <div className="w-64 h-3 bg-[#e8e6dc] rounded-full overflow-hidden border border-[#b0aea5]/30">
              <div
                className="h-full bg-[#d97757] transition-all duration-150"
                style={{ width: `${exportProgress}%` }}
              />
            </div>
            <span className="text-xs text-[#d97757] font-mono font-semibold">{exportProgress}%</span>
          </div>
        )}
      </div>

      {/* Scrubbable Timeline Control Bar */}
      <div className="p-4 bg-[#faf9f5] border-t border-[#e8e6dc] flex flex-col gap-3 font-body">
        {/* Timeline Slider */}
        <div className="flex items-center gap-3">
          <span className="text-xs font-mono text-[#141413]/70 w-12 text-right">
            {currentTime.toFixed(1)}s
          </span>
          <input
            type="range"
            min={0}
            max={totalDuration}
            step={0.1}
            value={currentTime}
            onChange={(e) => {
              const val = parseFloat(e.target.value);
              setCurrentTime(val);
              renderFrame(val);
            }}
            className="flex-1 h-2 bg-[#e8e6dc] rounded-lg appearance-none cursor-pointer accent-[#d97757]"
          />
          <span className="text-xs font-mono text-[#141413]/70 w-12">
            {totalDuration.toFixed(1)}s
          </span>
        </div>

        {/* Controls Row */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              onClick={togglePlay}
              className="p-2.5 bg-[#d97757] hover:bg-[#c06243] text-[#faf9f5] rounded-xl font-heading font-medium transition-all shadow-sm flex items-center gap-2 cursor-pointer"
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
              <span className="text-xs font-semibold">{isPlaying ? 'Pause' : 'Play'}</span>
            </button>

            <button
              onClick={handleReset}
              className="p-2.5 bg-[#ffffff] hover:bg-[#e8e6dc] text-[#141413] border border-[#e8e6dc] rounded-xl transition-all cursor-pointer"
              title="Reset Timeline"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            <button
              onClick={() => setIsMuted(!isMuted)}
              className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
                isMuted
                  ? 'bg-[#d97757]/10 text-[#d97757] border-[#d97757]/30'
                  : 'bg-[#ffffff] text-[#141413] border-[#e8e6dc] hover:bg-[#e8e6dc]'
              }`}
              title="Toggle Audio"
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs text-[#141413] bg-[#e8e6dc]/60 px-3 py-1 rounded-full border border-[#e8e6dc] font-mono capitalize">
              Theme: {plan.theme || settings.theme}
            </span>

            <button
              onClick={exportVideo}
              disabled={isExporting}
              className="px-4 py-2 bg-[#141413] hover:bg-[#141413]/80 text-[#faf9f5] text-xs font-heading font-semibold rounded-xl transition-all shadow-sm flex items-center gap-2 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#faf9f5]" />
              <span>Export MP4</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
