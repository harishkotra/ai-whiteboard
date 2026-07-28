import React, { useState } from 'react';
import { WhiteboardPlan, UserSettings, AudioTrack } from '../types';
import { RoughCanvasPlayer } from './RoughCanvasPlayer';
import { RevideoCodeView } from './RevideoCodeView';
import { AudioPanel } from './AudioPanel';
import { Play, Code2, FileJson, Music, Sparkles, Terminal, Layers } from 'lucide-react';

interface RightPanelProps {
  plan: WhiteboardPlan | null;
  revideoCode: string;
  settings: UserSettings;
  isGenerating: boolean;
  statusMessage: string;
  audioTracks: AudioTrack[];
  onAddAudioTrack: (track: AudioTrack) => void;
  onRemoveAudioTrack: (trackId: string) => void;
  onUpdateAudioTrack: (track: AudioTrack) => void;
}

export const RightPanel: React.FC<RightPanelProps> = ({
  plan,
  revideoCode,
  settings,
  isGenerating,
  statusMessage,
  audioTracks,
  onAddAudioTrack,
  onRemoveAudioTrack,
  onUpdateAudioTrack,
}) => {
  const [viewMode, setViewMode] = useState<'canvas' | 'code' | 'audio' | 'json'>('canvas');

  return (
    <div className="flex-1 flex flex-col h-full bg-[#faf9f5] overflow-hidden">
      {/* Top View Bar */}
      <div className="px-5 py-3 bg-[#faf9f5] border-b border-[#e8e6dc] flex items-center justify-between shrink-0">
        <div className="flex items-center gap-1.5 bg-[#e8e6dc]/50 p-1 rounded-xl border border-[#e8e6dc]">
          <button
            onClick={() => setViewMode('canvas')}
            className={`px-3 py-1.5 text-xs font-heading font-semibold rounded-lg flex items-center gap-1.5 transition-all cursor-pointer ${
              viewMode === 'canvas'
                ? 'bg-[#141413] text-[#faf9f5] shadow-sm'
                : 'text-[#141413]/70 hover:text-[#141413]'
            }`}
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            Whiteboard Video
          </button>

          <button
            onClick={() => setViewMode('code')}
            className={`px-3 py-1.5 text-xs font-heading font-semibold rounded-lg flex items-center gap-1.5 transition-all cursor-pointer ${
              viewMode === 'code'
                ? 'bg-[#141413] text-[#faf9f5] shadow-sm'
                : 'text-[#141413]/70 hover:text-[#141413]'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            Revideo TS Code
          </button>

          <button
            onClick={() => setViewMode('audio')}
            className={`px-3 py-1.5 text-xs font-heading font-semibold rounded-lg flex items-center gap-1.5 transition-all cursor-pointer relative ${
              viewMode === 'audio'
                ? 'bg-[#141413] text-[#faf9f5] shadow-sm'
                : 'text-[#141413]/70 hover:text-[#141413]'
            }`}
          >
            <Music className="w-3.5 h-3.5" />
            Audio Tracks
            {audioTracks.length > 0 && (
              <span className="w-2 h-2 rounded-full bg-[#d97757]" />
            )}
          </button>

          <button
            onClick={() => setViewMode('json')}
            className={`px-3 py-1.5 text-xs font-heading font-semibold rounded-lg flex items-center gap-1.5 transition-all cursor-pointer ${
              viewMode === 'json'
                ? 'bg-[#141413] text-[#faf9f5] shadow-sm'
                : 'text-[#141413]/70 hover:text-[#141413]'
            }`}
          >
            <FileJson className="w-3.5 h-3.5" />
            Planner JSON
          </button>
        </div>

        {plan && (
          <div className="hidden sm:flex items-center gap-3 text-xs font-mono text-[#b0aea5]">
            <span className="flex items-center gap-1 text-[#141413]">
              <Layers className="w-3.5 h-3.5 text-[#d97757]" />
              {plan.scenes.length} Scenes
            </span>
            <span>•</span>
            <span className="text-[#141413]">{plan.totalDuration}s Total</span>
          </div>
        )}
      </div>

      {/* Main Display Area */}
      <div className="flex-1 p-4 overflow-hidden relative">
        {viewMode === 'audio' ? (
          <div className="h-full">
            <AudioPanel
              tracks={audioTracks}
              onAddTrack={onAddAudioTrack}
              onRemoveTrack={onRemoveAudioTrack}
              onUpdateTrack={onUpdateAudioTrack}
              plan={plan}
            />
          </div>
        ) : isGenerating ? (
          <div className="absolute inset-0 bg-[#faf9f5]/95 backdrop-blur-md flex flex-col items-center justify-center gap-4 z-20 p-6 text-center">
            <div className="relative">
              <div className="w-16 h-16 rounded-2xl bg-[#d97757]/10 border border-[#d97757]/30 flex items-center justify-center animate-pulse">
                <Sparkles className="w-8 h-8 text-[#d97757]" />
              </div>
            </div>
            <div>
              <h3 className="text-lg font-heading font-bold text-[#141413] mb-1">
                Synthesizing Whiteboard Scene
              </h3>
              <p className="text-xs font-mono text-[#d97757] bg-[#ffffff] px-3 py-1.5 rounded-xl border border-[#e8e6dc] shadow-sm">
                {statusMessage || 'Parsing prompt & constructing Revideo TypeScript DSL...'}
              </p>
            </div>
          </div>
        ) : !plan ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-8 border-2 border-dashed border-[#e8e6dc] rounded-2xl bg-[#ffffff]/60">
            <Sparkles className="w-12 h-12 text-[#b0aea5] mb-3" />
            <h3 className="text-base font-heading font-bold text-[#141413]">
              No Whiteboard Generated Yet
            </h3>
            <p className="text-xs font-body text-[#b0aea5] max-w-sm mt-1 mb-4">
              Type an explanation prompt on the left or select an example from the library to generate an animated whiteboard explainer.
            </p>
          </div>
        ) : (
          <div className="h-full">
            {viewMode === 'canvas' && (
              <RoughCanvasPlayer plan={plan} settings={settings} />
            )}

            {viewMode === 'code' && (
              <RevideoCodeView code={revideoCode} title={plan.title} />
            )}

            {viewMode === 'json' && (
              <div className="h-full bg-[#141413] border border-[#e8e6dc] rounded-2xl p-4 font-mono text-xs text-[#788c5d] overflow-auto">
                <pre>{JSON.stringify(plan, null, 2)}</pre>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer Render Logs Status */}
      <div className="px-5 py-2.5 bg-[#faf9f5] border-t border-[#e8e6dc] flex items-center justify-between text-[11px] font-mono text-[#b0aea5] shrink-0">
        <div className="flex items-center gap-2">
          <Terminal className="w-3.5 h-3.5 text-[#d97757]" />
          <span className="text-[#141413]">Status: {statusMessage || 'Engine Ready'}</span>
        </div>
        <span className="text-[#b0aea5] hidden md:inline">
          Revideo 2D • Anthropic Visual Language • RoughJS Canvas Engine
        </span>
      </div>
    </div>
  );
};
