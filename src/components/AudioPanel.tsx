import React, { useRef, useState } from 'react';
import { AudioTrack, AudioSyncPoint, WhiteboardPlan } from '../types';
import {
  Upload,
  Music,
  Volume2,
  VolumeX,
  Play,
  Pause,
  Trash2,
  Clock,
  Mic,
  Sliders,
  CheckCircle2,
  FileAudio,
  Radio,
  Sparkles,
  Layers,
  RefreshCw
} from 'lucide-react';

interface AudioPanelProps {
  tracks: AudioTrack[];
  onAddTrack: (track: AudioTrack) => void;
  onRemoveTrack: (trackId: string) => void;
  onUpdateTrack: (track: AudioTrack) => void;
  plan: WhiteboardPlan | null;
}

export const AudioPanel: React.FC<AudioPanelProps> = ({
  tracks,
  onAddTrack,
  onRemoveTrack,
  onUpdateTrack,
  plan,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [playingTrackId, setPlayingTrackId] = useState<string | null>(null);
  const audioRefs = useRef<{ [key: string]: HTMLAudioElement }>({});
  const [isDragOver, setIsDragOver] = useState(false);

  // Calculate default sync points from current plan scenes
  const generateSyncPointsForPlan = (audioDuration: number): AudioSyncPoint[] => {
    if (!plan || plan.scenes.length === 0) return [];

    let currentTimestamp = 0;
    return plan.scenes.map((scene, idx) => {
      const syncPoint: AudioSyncPoint = {
        id: `sync-${scene.id || idx}`,
        sceneId: scene.id || `scene-${idx}`,
        sceneTitle: scene.title || `Scene ${idx + 1}`,
        timestamp: Math.round(currentTimestamp * 10) / 10,
        duration: scene.duration || 5,
        textSegment: scene.narration || '',
      };
      currentTimestamp += scene.duration || 5;
      return syncPoint;
    });
  };

  const handleFileUpload = (files: FileList | null) => {
    if (!files || files.length === 0) return;

    Array.from(files).forEach((file) => {
      if (!file.type.startsWith('audio/') && !file.name.match(/\.(mp3|wav|m4a|ogg)$/i)) {
        alert('Please upload a valid audio file (MP3, WAV, M4A, OGG).');
        return;
      }

      const objectUrl = URL.createObjectURL(file);
      const audio = new Audio(objectUrl);

      audio.onloadedmetadata = () => {
        const duration = audio.duration || 10;
        const syncPoints = generateSyncPointsForPlan(duration);

        const newTrack: AudioTrack = {
          id: `track-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
          name: file.name.replace(/\.[^/.]+$/, ''),
          type: file.name.toLowerCase().includes('music') ? 'music' : 'voiceover',
          url: objectUrl,
          duration: Math.round(duration * 10) / 10,
          volume: 0.8,
          syncPoints,
        };

        onAddTrack(newTrack);
      };
    });

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const togglePlayTrack = (track: AudioTrack) => {
    if (playingTrackId === track.id) {
      if (audioRefs.current[track.id]) {
        audioRefs.current[track.id].pause();
      }
      setPlayingTrackId(null);
    } else {
      // Pause any running audio
      if (playingTrackId && audioRefs.current[playingTrackId]) {
        audioRefs.current[playingTrackId].pause();
      }

      if (!audioRefs.current[track.id]) {
        audioRefs.current[track.id] = new Audio(track.url);
        audioRefs.current[track.id].onended = () => setPlayingTrackId(null);
      }

      const el = audioRefs.current[track.id];
      el.volume = track.volume;
      el.currentTime = 0;
      el.play().then(() => setPlayingTrackId(track.id)).catch(console.error);
    }
  };

  const handleVolumeChange = (track: AudioTrack, newVolume: number) => {
    const updated = { ...track, volume: newVolume };
    onUpdateTrack(updated);
    if (audioRefs.current[track.id]) {
      audioRefs.current[track.id].volume = newVolume;
    }
  };

  const handleAutoReSync = (track: AudioTrack) => {
    if (!plan) return;
    const syncPoints = generateSyncPointsForPlan(track.duration);
    onUpdateTrack({ ...track, syncPoints });
  };

  return (
    <div className="h-full flex flex-col bg-[#ffffff] border border-[#e8e6dc] rounded-2xl overflow-hidden text-[#141413]">
      {/* Header Banner */}
      <div className="px-5 py-4 bg-[#faf9f5] border-b border-[#e8e6dc] flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#d97757]/10 border border-[#d97757]/30 flex items-center justify-center text-[#d97757]">
            <Radio className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-heading font-bold text-[#141413]">
              Audio & Voiceover Tracks
            </h3>
            <p className="text-xs text-[#b0aea5]">
              Upload local MP3/WAV audio & sync narration timeline with Revideo scenes
            </p>
          </div>
        </div>

        <button
          onClick={() => fileInputRef.current?.click()}
          className="px-3.5 py-2 bg-[#d97757] hover:bg-[#c26243] text-[#ffffff] text-xs font-heading font-bold rounded-xl shadow-sm transition-all flex items-center gap-2 cursor-pointer"
        >
          <Upload className="w-3.5 h-3.5" />
          Upload Audio
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="audio/mp3,audio/wav,audio/m4a,audio/ogg"
          multiple
          className="hidden"
          onChange={(e) => handleFileUpload(e.target.files)}
        />
      </div>

      {/* Main Content Scrollable Area */}
      <div className="flex-1 p-5 overflow-y-auto space-y-6">
        {/* Upload Drop Zone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragOver(true);
          }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragOver(false);
            handleFileUpload(e.dataTransfer.files);
          }}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-2xl p-6 text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-2 ${
            isDragOver
              ? 'border-[#d97757] bg-[#d97757]/10'
              : 'border-[#e8e6dc] hover:border-[#d97757]/60 bg-[#faf9f5]/50'
          }`}
        >
          <div className="w-12 h-12 rounded-2xl bg-[#e8e6dc]/60 flex items-center justify-center text-[#d97757]">
            <FileAudio className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-heading font-bold text-[#141413]">
              Drag & Drop Local MP3 or WAV Audio Files
            </p>
            <p className="text-[11px] text-[#b0aea5] mt-0.5">
              Supports MP3, WAV, M4A, OGG • Voiceover Narration & Background Music
            </p>
          </div>
        </div>

        {/* Uploaded Tracks List */}
        {tracks.length === 0 ? (
          <div className="text-center py-6 px-4 bg-[#faf9f5] border border-[#e8e6dc] rounded-2xl">
            <Mic className="w-8 h-8 text-[#b0aea5] mx-auto mb-2 opacity-60" />
            <p className="text-xs font-heading font-semibold text-[#141413]">
              No Audio Tracks Uploaded Yet
            </p>
            <p className="text-xs text-[#b0aea5] max-w-sm mx-auto mt-1">
              Upload your voiceover recording or ambient music to synchronize speech with Revideo animation keyframes.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <h4 className="text-xs font-heading font-bold text-[#141413] uppercase tracking-wider flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-[#d97757]" />
              Track Management & Sync Pipeline ({tracks.length})
            </h4>

            {tracks.map((track) => (
              <div
                key={track.id}
                className="bg-[#faf9f5] border border-[#e8e6dc] rounded-2xl p-4 transition-all hover:border-[#d97757]/40 space-y-4"
              >
                {/* Track Bar Info */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => togglePlayTrack(track)}
                      className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
                        playingTrackId === track.id
                          ? 'bg-[#d97757] text-[#ffffff] shadow-sm'
                          : 'bg-[#e8e6dc] hover:bg-[#d97757] hover:text-[#ffffff] text-[#141413]'
                      }`}
                    >
                      {playingTrackId === track.id ? (
                        <Pause className="w-4 h-4 fill-current" />
                      ) : (
                        <Play className="w-4 h-4 fill-current ml-0.5" />
                      )}
                    </button>

                    <div>
                      <h5 className="text-xs font-heading font-bold text-[#141413] flex items-center gap-2">
                        {track.name}
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#e8e6dc] font-mono text-[#788c5d] uppercase">
                          {track.type}
                        </span>
                      </h5>
                      <p className="text-[11px] font-mono text-[#b0aea5] flex items-center gap-2 mt-0.5">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-[#d97757]" />
                          {track.duration.toFixed(1)}s
                        </span>
                        <span>•</span>
                        <span>{track.syncPoints.length} Sync Markers</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    {/* Track Type Selector */}
                    <select
                      value={track.type}
                      onChange={(e) =>
                        onUpdateTrack({
                          ...track,
                          type: e.target.value as 'voiceover' | 'music' | 'sfx',
                        })
                      }
                      className="text-xs font-heading bg-[#ffffff] border border-[#e8e6dc] rounded-xl px-2.5 py-1.5 focus:outline-none focus:border-[#d97757] cursor-pointer"
                    >
                      <option value="voiceover">Voiceover</option>
                      <option value="music">Background Music</option>
                      <option value="sfx">Sound FX</option>
                    </select>

                    {/* Volume Slider */}
                    <div className="flex items-center gap-2 bg-[#ffffff] border border-[#e8e6dc] px-2.5 py-1 rounded-xl">
                      {track.volume === 0 ? (
                        <VolumeX className="w-3.5 h-3.5 text-[#b0aea5]" />
                      ) : (
                        <Volume2 className="w-3.5 h-3.5 text-[#d97757]" />
                      )}
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.05"
                        value={track.volume}
                        onChange={(e) => handleVolumeChange(track, parseFloat(e.target.value))}
                        className="w-16 h-1 accent-[#d97757] cursor-pointer"
                      />
                      <span className="text-[10px] font-mono text-[#b0aea5] w-6">
                        {Math.round(track.volume * 100)}%
                      </span>
                    </div>

                    {/* Sync Trigger */}
                    {plan && (
                      <button
                        onClick={() => handleAutoReSync(track)}
                        title="Re-align sync points to current scene narration"
                        className="p-2 hover:bg-[#e8e6dc] rounded-xl text-[#788c5d] hover:text-[#141413] transition-colors cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                      </button>
                    )}

                    {/* Delete */}
                    <button
                      onClick={() => onRemoveTrack(track.id)}
                      className="p-2 hover:bg-red-50 text-red-500 rounded-xl transition-colors cursor-pointer"
                      title="Remove audio track"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Scene Narration Sync Timeline */}
                {track.syncPoints.length > 0 && (
                  <div className="bg-[#ffffff] border border-[#e8e6dc] rounded-xl p-3 space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-mono text-[#b0aea5] pb-1 border-b border-[#e8e6dc]">
                      <span className="flex items-center gap-1.5 font-bold text-[#141413]">
                        <Layers className="w-3 h-3 text-[#d97757]" />
                        Narration Scene Synchronization
                      </span>
                      <span>Revideo Signal Timing</span>
                    </div>

                    <div className="space-y-1.5">
                      {track.syncPoints.map((sp, sIdx) => (
                        <div
                          key={sp.id}
                          className="flex items-start justify-between text-xs p-2 rounded-lg bg-[#faf9f5] border border-[#e8e6dc]/80 hover:border-[#d97757]/30 transition-all gap-3"
                        >
                          <div className="flex items-start gap-2 min-w-0">
                            <span className="w-5 h-5 rounded-full bg-[#d97757]/10 text-[#d97757] text-[10px] font-mono font-bold flex items-center justify-center shrink-0 mt-0.5">
                              {sIdx + 1}
                            </span>
                            <div className="min-w-0">
                              <p className="font-heading font-semibold text-[#141413] text-xs truncate">
                                {sp.sceneTitle}
                              </p>
                              {sp.textSegment && (
                                <p className="text-[11px] text-[#b0aea5] italic truncate max-w-md">
                                  "{sp.textSegment}"
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-2 font-mono text-[11px] text-[#788c5d] shrink-0">
                            <span className="bg-[#e8e6dc] px-2 py-0.5 rounded-md text-[#141413]">
                              t = {sp.timestamp}s
                            </span>
                            <span className="text-[#b0aea5]">({sp.duration}s)</span>
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
