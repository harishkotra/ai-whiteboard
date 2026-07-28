import { WhiteboardPlan, ScenePlan, PrimitiveElement, AudioTrack } from '../types';

/**
 * Converts a structured WhiteboardPlan JSON into modular Revideo TypeScript code (scene.tsx).
 * The generated code utilizes Revideo's makeScene2D and signals/refs/sequences.
 */
export function generateRevideoCode(
  plan: WhiteboardPlan,
  audioTracks: AudioTrack[] = []
): string {
  const safeTitle = plan.title.replace(/[^a-zA-Z0-9]/g, '_');

  const voiceoverTracks = audioTracks.filter((t) => t.type === 'voiceover');
  const musicTracks = audioTracks.filter((t) => t.type === 'music');

  return `import { makeScene2D, Circle, Rect, Line, Txt, Node, createRef, all, sequence, waitFor, easeInOutCubic, createSignal, easeOutBack } from '@revideo/2d';

/**
 * Revideo Whiteboard Scene: ${plan.title}
 * Description: ${plan.description}
 * Total Duration: ${plan.totalDuration}s
 * Theme: ${plan.theme}
 * Audio Tracks Attached: ${audioTracks.length} (${voiceoverTracks.length} Voiceover, ${musicTracks.length} Music)
 */

// --- Hand-Drawn Excalidraw Primitives & Spring Physics Helpers ---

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

/** Draws an animated box with hand-drawn stroke, organic jitter, and spring scale entrance */
function* drawBox(
  parent: Node,
  ref: ReturnType<typeof createRef<Rect>>,
  props: { x: number; y: number; width: number; height: number; color?: string; fill?: string; label?: string; labelColor?: string },
  duration = 1
) {
  // Apply Excalidraw-like subtle jitter offset
  const jX = jitter(props.x, 1.5);
  const jY = jitter(props.y, 1.5);

  const rect = (
    <Rect
      ref={ref}
      x={jX}
      y={jY}
      width={0}
      height={0}
      stroke={props.color || '#1e293b'}
      lineWidth={3}
      fill={props.fill || 'transparent'}
      radius={12}
    />
  ) as Rect;
  
  parent.add(rect);

  // Spring overshoot entrance animation
  yield* all(
    rect.width(props.width, duration, springEase),
    rect.height(props.height, duration, springEase)
  );

  if (props.label) {
    const textRef = createRef<Txt>();
    const labelTxt = (
      <Txt
        ref={textRef}
        text={props.label}
        fill={props.labelColor || props.color || '#0f172a'}
        fontSize={16}
        fontFamily={'Caveat, "Comic Sans MS", cursive'}
        textAlign={'center'}
        textWrap={true}
        opacity={0}
        scale={0.8}
      />
    ) as Txt;
    rect.add(labelTxt);
    yield* all(
      textRef().opacity(1, 0.4, springEase),
      textRef().scale(1, 0.4, easeOutBack)
    );
  }
}

/** Draws an animated arrow connector with spring spring physics and jitter */
function* drawArrow(
  parent: Node,
  lineRef: ReturnType<typeof createRef<Line>>,
  props: { start: [number, number]; end: [number, number]; color?: string; label?: string },
  duration = 0.8
) {
  // Jitter start and end coordinates
  const startJittered: [number, number] = [jitter(props.start[0], 2), jitter(props.start[1], 2)];
  const endJittered: [number, number] = [jitter(props.end[0], 2), jitter(props.end[1], 2)];

  const arrow = (
    <Line
      ref={lineRef}
      points={[startJittered, startJittered]}
      stroke={props.color || '#2563eb'}
      lineWidth={3}
      endArrow
      arrowSize={14}
    />
  ) as Line;

  parent.add(arrow);

  yield* arrow.points([startJittered, endJittered], duration, springEase);

  if (props.label) {
    const midX = (props.start[0] + props.end[0]) / 2;
    const midY = (props.start[1] + props.end[1]) / 2 - 16;
    const labelRef = createRef<Txt>();
    parent.add(
      <Txt
        ref={labelRef}
        x={jitter(midX, 2)}
        y={jitter(midY, 2)}
        text={props.label}
        fontSize={14}
        fill={props.color || '#2563eb'}
        fontFamily={'Caveat, "Comic Sans MS", cursive'}
        opacity={0}
        scale={0.8}
      />
    );
    yield* all(
      labelRef().opacity(1, 0.35, springEase),
      labelRef().scale(1, 0.35, easeOutBack)
    );
  }
}

/** Animates text writing with character bounce & spring jitter */
function* writeText(
  parent: Node,
  txtRef: ReturnType<typeof createRef<Txt>>,
  props: { x: number; y: number; text: string; color?: string; fontSize?: number },
  duration = 1
) {
  const fullText = props.text;
  const currentText = createSignal('');

  const txtNode = (
    <Txt
      ref={txtRef}
      x={jitter(props.x, 1)}
      y={jitter(props.y, 1)}
      text={() => currentText()}
      fill={props.color || '#0f172a'}
      fontSize={props.fontSize || 22}
      fontFamily={'Caveat, "Comic Sans MS", cursive'}
    />
  ) as Txt;

  parent.add(txtNode);

  const stepTime = duration / Math.max(fullText.length, 1);
  for (let i = 1; i <= fullText.length; i++) {
    currentText(fullText.slice(0, i));
    yield* waitFor(stepTime);
  }
}

/** Animates a marker highlight swipe with organic wobble */
function* drawHighlight(
  parent: Node,
  rectRef: ReturnType<typeof createRef<Rect>>,
  props: { x: number; y: number; width: number; height: number; color?: string },
  duration = 0.5
) {
  const highlight = (
    <Rect
      ref={rectRef}
      x={jitter(props.x, 1)}
      y={jitter(props.y, 1)}
      width={0}
      height={props.height}
      fill={props.color || '#d97757'}
      opacity={0.35}
    />
  ) as Rect;

  parent.add(highlight);
  yield* highlight.width(props.width, duration, springEase);
}

// --- Main Scene Definition ---

export default makeScene2D(function* (view) {
  // Set theme background color
  view.fill('${getThemeBgColor(plan.theme)}');

  const mainContainer = createRef<Node>();
  view.add(<Node ref={mainContainer} />);

  ${generateAudioPipelineComments(audioTracks)}

  ${generateSceneCodeBody(plan)}

  yield* waitFor(1);
});
`;
}

function getThemeBgColor(theme: string): string {
  switch (theme) {
    case 'blueprint':
      return '#0f172a';
    case 'dark':
      return '#18181b';
    case 'sketch':
      return '#fafaf9';
    case 'light':
    default:
      return '#ffffff';
  }
}

function generateAudioPipelineComments(tracks: AudioTrack[]): string {
  if (!tracks || tracks.length === 0) {
    return `// Note: No external audio tracks attached. Using standard timeline timing.`;
  }

  const lines: string[] = ['// --- Revideo Audio Track Synchronization Pipeline ---'];
  tracks.forEach((t, i) => {
    lines.push(`// Track ${i + 1} [${t.type.toUpperCase()}]: "${t.name}" (${t.duration}s, Vol: ${Math.round(t.volume * 100)}%)`);
    if (t.syncPoints && t.syncPoints.length > 0) {
      t.syncPoints.forEach((sp) => {
        lines.push(`//   • Sync Marker [${sp.sceneTitle}]: startAt = ${sp.timestamp}s -> Narration: "${sp.textSegment.replace(/\n/g, ' ')}"`);
      });
    }
  });
  return lines.join('\n  ');
}

function generateSceneCodeBody(plan: WhiteboardPlan): string {
  const codeLines: string[] = [];

  plan.scenes.forEach((scene: ScenePlan, sceneIdx: number) => {
    codeLines.push(`  // --- Scene ${sceneIdx + 1}: ${scene.title} ---`);
    codeLines.push(`  // Narration: "${scene.narration.replace(/"/g, '\\"')}"`);
    codeLines.push(`  const scene${sceneIdx}_Container = createRef<Node>();`);
    codeLines.push(`  mainContainer().add(<Node ref={scene${sceneIdx}_Container} />);`);

    if (scene.camera) {
      codeLines.push(`  // Camera position: x=${scene.camera.x}, y=${scene.camera.y}, zoom=${scene.camera.zoom}`);
      codeLines.push(`  yield* all(`);
      codeLines.push(`    mainContainer().x(${-scene.camera.x}, 0.8, springEase),`);
      codeLines.push(`    mainContainer().y(${-scene.camera.y}, 0.8, springEase),`);
      codeLines.push(`    mainContainer().scale(${scene.camera.zoom}, 0.8, springEase)`);
      codeLines.push(`  );`);
    }

    scene.elements.forEach((elem: PrimitiveElement, elemIdx: number) => {
      const refName = `elem_${sceneIdx}_${elemIdx}_Ref`;
      codeLines.push(`  const ${refName} = createRef<any>();`);

      switch (elem.type) {
        case 'rectangle':
        case 'rounded_rectangle':
        case 'database':
        case 'cloud':
          codeLines.push(`  yield* drawBox(`);
          codeLines.push(`    scene${sceneIdx}_Container(),`);
          codeLines.push(`    ${refName},`);
          codeLines.push(`    { x: ${elem.x}, y: ${elem.y}, width: ${elem.width || 150}, height: ${elem.height || 100}, color: '${elem.color || '#3b82f6'}', fill: '${elem.fill || 'transparent'}', label: '${(elem.label || '').replace(/'/g, "\\'")}', labelColor: '${elem.labelColor || '#1e293b'}' },`);
          codeLines.push(`    ${elem.animation.duration || 0.8}`);
          codeLines.push(`  );`);
          break;

        case 'arrow':
        case 'line':
        case 'connector':
          const startX = elem.startPos?.x ?? elem.x - 60;
          const startY = elem.startPos?.y ?? elem.y;
          const endX = elem.endPos?.x ?? elem.x + 60;
          const endY = elem.endPos?.y ?? elem.y;
          codeLines.push(`  yield* drawArrow(`);
          codeLines.push(`    scene${sceneIdx}_Container(),`);
          codeLines.push(`    ${refName},`);
          codeLines.push(`    { start: [${startX}, ${startY}], end: [${endX}, ${endY}], color: '${elem.color || '#2563eb'}', label: '${(elem.label || '').replace(/'/g, "\\'")}' },`);
          codeLines.push(`    ${elem.animation.duration || 0.6}`);
          codeLines.push(`  );`);
          break;

        case 'text':
        case 'callout':
        case 'bullet_list':
        case 'numbered_list':
          const labelText = elem.text || elem.label || 'Whiteboard Note';
          codeLines.push(`  yield* writeText(`);
          codeLines.push(`    scene${sceneIdx}_Container(),`);
          codeLines.push(`    ${refName},`);
          codeLines.push(`    { x: ${elem.x}, y: ${elem.y}, text: '${labelText.replace(/'/g, "\\'")}', color: '${elem.color || '#0f172a'}', fontSize: 22 },`);
          codeLines.push(`    ${elem.animation.duration || 0.9}`);
          codeLines.push(`  );`);
          break;

        case 'highlight':
        case 'underline':
          codeLines.push(`  yield* drawHighlight(`);
          codeLines.push(`    scene${sceneIdx}_Container(),`);
          codeLines.push(`    ${refName},`);
          codeLines.push(`    { x: ${elem.x}, y: ${elem.y}, width: ${elem.width || 120}, height: ${elem.height || 28}, color: '${elem.fill || '#d97757'}' },`);
          codeLines.push(`    ${elem.animation.duration || 0.5}`);
          codeLines.push(`  );`);
          break;

        default:
          codeLines.push(`  yield* drawBox(`);
          codeLines.push(`    scene${sceneIdx}_Container(),`);
          codeLines.push(`    ${refName},`);
          codeLines.push(`    { x: ${elem.x}, y: ${elem.y}, width: ${elem.width || 130}, height: ${elem.height || 90}, color: '${elem.color || '#64748b'}', label: '${(elem.label || elem.type).replace(/'/g, "\\'")}' },`);
          codeLines.push(`    ${elem.animation.duration || 0.7}`);
          codeLines.push(`  );`);
          break;
      }

      codeLines.push(`  yield* waitFor(${elem.animation.delay || 0.2});`);
    });

    codeLines.push(`  yield* waitFor(1.5); // Scene hold\n`);
  });

  return codeLines.join('\n');
}

