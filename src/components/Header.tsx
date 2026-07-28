import React from 'react';
import { ApiConfig, UserSettings, ThemeStyle } from '../types';
import { Pencil, Settings, Sliders, Upload, Download, Sparkles } from 'lucide-react';

interface HeaderProps {
  apiConfig: ApiConfig;
  userSettings: UserSettings;
  onOpenApiSettings: () => void;
  onOpenCustomSettings: () => void;
  onUpdateTheme: (theme: ThemeStyle) => void;
  onExportProject: () => void;
  onImportProject: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export const Header: React.FC<HeaderProps> = ({
  apiConfig,
  userSettings,
  onOpenApiSettings,
  onOpenCustomSettings,
  onUpdateTheme,
  onExportProject,
  onImportProject,
}) => {
  const providerLabel = apiConfig.apiKey
    ? `${apiConfig.modelName}`
    : 'Default LLM Engine';

  return (
    <header className="px-5 py-3.5 bg-[#faf9f5] border-b border-[#e8e6dc] flex items-center justify-between sticky top-0 z-40">
      {/* Brand & Logo */}
      <div className="flex items-center gap-3">
        <div className="p-2.5 bg-[#d97757] rounded-xl text-[#faf9f5] flex items-center justify-center shadow-sm">
          <Pencil className="w-5 h-5 stroke-[2.5]" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-base font-bold text-[#141413] tracking-tight font-heading">
              AI Whiteboard
            </h1>
            <span className="px-2 py-0.5 bg-[#d97757]/10 text-[#d97757] border border-[#d97757]/20 rounded-full text-[10px] font-mono font-semibold flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-[#d97757]" />
              Revideo Engine
            </span>
          </div>
          <p className="text-xs text-[#b0aea5] font-body hidden sm:flex items-center gap-1">
            <span>Excalidraw-Style Hand-Drawn Video Generator</span>
            <span className="text-[#e8e6dc]">|</span>
            <span>Built by</span>
            <a
              href="https://harishkotra.me"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[#141413] hover:text-[#d97757] underline underline-offset-2 transition-colors"
            >
              Harish Kotra
            </a>
            <span className="text-[#e8e6dc]">|</span>
            <a
              href="https://dailybuild.xyz"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#d97757] font-medium hover:underline transition-all flex items-center gap-0.5"
            >
              Checkout my other builds →
            </a>
          </p>
        </div>
      </div>

      {/* Controls & Badges */}
      <div className="flex items-center gap-2.5">
        {/* Provider Badge */}
        <button
          onClick={onOpenApiSettings}
          className="px-3 py-1.5 bg-[#ffffff] hover:bg-[#e8e6dc]/50 text-[#141413] border border-[#e8e6dc] rounded-xl text-xs font-mono font-medium transition-all flex items-center gap-2"
          title="Configure OpenAI-compatible API"
        >
          <span className="w-2 h-2 rounded-full bg-[#788c5d] animate-pulse" />
          <span className="max-w-[120px] truncate">{providerLabel}</span>
          <Settings className="w-3.5 h-3.5 text-[#b0aea5]" />
        </button>

        {/* Quick Theme Switcher */}
        <div className="hidden md:flex items-center gap-1 bg-[#e8e6dc]/60 p-1 rounded-xl border border-[#e8e6dc]">
          {(['sketch', 'blueprint', 'light', 'dark'] as ThemeStyle[]).map((t) => (
            <button
              key={t}
              onClick={() => onUpdateTheme(t)}
              className={`px-2.5 py-1 rounded-lg text-xs font-heading font-medium capitalize transition-all ${
                userSettings.theme === t
                  ? 'bg-[#141413] text-[#faf9f5] shadow-sm'
                  : 'text-[#141413]/70 hover:text-[#141413]'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Fine-Tuning Settings Button */}
        <button
          onClick={onOpenCustomSettings}
          className="p-2 bg-[#ffffff] hover:bg-[#e8e6dc]/50 text-[#141413] rounded-xl transition-colors border border-[#e8e6dc]"
          title="Animation & Canvas Controls"
        >
          <Sliders className="w-4 h-4 text-[#141413]" />
        </button>

        {/* Project Export/Import */}
        <div className="flex items-center gap-1 bg-[#ffffff] p-1 rounded-xl border border-[#e8e6dc]">
          <button
            onClick={onExportProject}
            className="p-1.5 hover:bg-[#e8e6dc]/50 text-[#141413] rounded-lg transition-colors"
            title="Export Project JSON"
          >
            <Download className="w-3.5 h-3.5" />
          </button>
          <label
            className="p-1.5 hover:bg-[#e8e6dc]/50 text-[#141413] rounded-lg transition-colors cursor-pointer"
            title="Import Project JSON"
          >
            <Upload className="w-3.5 h-3.5" />
            <input type="file" accept=".json" onChange={onImportProject} className="hidden" />
          </label>
        </div>
      </div>
    </header>
  );
};
