import React from 'react';
import { UserSettings } from '../types';
import { Sliders, Volume2, Music, Eye, Paintbrush, Zap, X } from 'lucide-react';

interface CustomSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: UserSettings;
  onUpdateSettings: (newSettings: UserSettings) => void;
}

export const CustomSettingsModal: React.FC<CustomSettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
}) => {
  if (!isOpen) return null;

  const handleChange = <K extends keyof UserSettings>(key: K, value: UserSettings[K]) => {
    onUpdateSettings({ ...settings, [key]: value });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#141413]/40 backdrop-blur-sm p-4 font-body">
      <div className="bg-[#faf9f5] border border-[#e8e6dc] rounded-2xl max-w-md w-full p-6 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-[#b0aea5] hover:text-[#141413] p-1 rounded-lg hover:bg-[#e8e6dc] transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-5">
          <div className="p-2.5 bg-[#d97757]/10 text-[#d97757] border border-[#d97757]/20 rounded-xl">
            <Sliders className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-heading font-bold text-[#141413]">Whiteboard Fine-Tuning</h2>
            <p className="text-xs text-[#b0aea5]">Hand-drawn roughness, camera, and audio settings</p>
          </div>
        </div>

        <div className="space-y-4">
          {/* Animation Speed */}
          <div>
            <label className="text-xs font-heading font-semibold text-[#141413] mb-1.5 flex items-center gap-2">
              <Zap className="w-3.5 h-3.5 text-[#d97757]" />
              Animation Speed
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['slow', 'normal', 'fast'] as const).map((spd) => (
                <button
                  key={spd}
                  onClick={() => handleChange('animationSpeed', spd)}
                  className={`py-2 px-3 text-xs font-heading font-medium rounded-xl border capitalize transition-all cursor-pointer ${
                    settings.animationSpeed === spd
                      ? 'bg-[#d97757] text-[#faf9f5] border-[#d97757]'
                      : 'bg-[#ffffff] text-[#141413] border-[#e8e6dc] hover:bg-[#e8e6dc]/50'
                  }`}
                >
                  {spd}
                </button>
              ))}
            </div>
          </div>

          {/* Marker Thickness */}
          <div>
            <label className="text-xs font-heading font-semibold text-[#141413] mb-1.5 flex items-center gap-2">
              <Paintbrush className="w-3.5 h-3.5 text-[#d97757]" />
              Marker Thickness
            </label>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min={0.8}
                max={2.5}
                step={0.1}
                value={settings.markerThickness}
                onChange={(e) => handleChange('markerThickness', parseFloat(e.target.value))}
                className="flex-1 accent-[#d97757]"
              />
              <span className="text-xs font-mono text-[#141413] w-10 text-right">
                {settings.markerThickness.toFixed(1)}x
              </span>
            </div>
          </div>

          {/* Handwriting Wobble */}
          <div>
            <label className="text-xs font-heading font-semibold text-[#141413] mb-1.5 flex items-center gap-2">
              <Paintbrush className="w-3.5 h-3.5 text-[#d97757]" />
              Hand-Drawn Roughness (Wobble)
            </label>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min={0.5}
                max={3.0}
                step={0.5}
                value={settings.handwritingWobble}
                onChange={(e) => handleChange('handwritingWobble', parseFloat(e.target.value))}
                className="flex-1 accent-[#d97757]"
              />
              <span className="text-xs font-mono text-[#141413] w-10 text-right">
                {settings.handwritingWobble.toFixed(1)}
              </span>
            </div>
          </div>

          {/* Canvas Features Toggles */}
          <div className="pt-2 border-t border-[#e8e6dc] space-y-3">
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-xs font-heading font-medium text-[#141413] flex items-center gap-2">
                <Eye className="w-3.5 h-3.5 text-[#d97757]" />
                Grid / Paper Texture
              </span>
              <input
                type="checkbox"
                checked={settings.gridBackground}
                onChange={(e) => handleChange('gridBackground', e.target.checked)}
                className="w-4 h-4 rounded border-[#e8e6dc] bg-[#ffffff] text-[#d97757] focus:ring-[#d97757]"
              />
            </label>

            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-xs font-heading font-medium text-[#141413] flex items-center gap-2">
                <Volume2 className="w-3.5 h-3.5 text-[#d97757]" />
                Speech Synthesis Voiceover
              </span>
              <input
                type="checkbox"
                checked={settings.enableVoiceover}
                onChange={(e) => handleChange('enableVoiceover', e.target.checked)}
                className="w-4 h-4 rounded border-[#e8e6dc] bg-[#ffffff] text-[#d97757] focus:ring-[#d97757]"
              />
            </label>

            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-xs font-heading font-medium text-[#141413] flex items-center gap-2">
                <Music className="w-3.5 h-3.5 text-[#d97757]" />
                Ambient Chill Audio Track
              </span>
              <input
                type="checkbox"
                checked={settings.enableBackgroundMusic}
                onChange={(e) => handleChange('enableBackgroundMusic', e.target.checked)}
                className="w-4 h-4 rounded border-[#e8e6dc] bg-[#ffffff] text-[#d97757] focus:ring-[#d97757]"
              />
            </label>
          </div>

          <div className="pt-3 flex justify-end">
            <button
              onClick={onClose}
              className="px-5 py-2 bg-[#141413] hover:bg-[#141413]/80 text-[#faf9f5] text-xs font-heading font-semibold rounded-xl transition-all shadow-sm cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
