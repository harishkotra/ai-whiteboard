import React, { useState } from 'react';
import { PresetPrompt, HistoryItem, ThemeStyle } from '../types';
import { PRESET_PROMPTS } from '../constants/prompts';
import { Sparkles, History, Bookmark, Lightbulb, Play, Trash2, ArrowRight, Wand2 } from 'lucide-react';

interface LeftPanelProps {
  prompt: string;
  onPromptChange: (val: string) => void;
  onGenerate: () => void;
  isGenerating: boolean;
  history: HistoryItem[];
  onSelectHistory: (item: HistoryItem) => void;
  onClearHistory: () => void;
  theme: ThemeStyle;
  onThemeChange: (t: ThemeStyle) => void;
}

export const LeftPanel: React.FC<LeftPanelProps> = ({
  prompt,
  onPromptChange,
  onGenerate,
  isGenerating,
  history,
  onSelectHistory,
  onClearHistory,
  theme,
  onThemeChange,
}) => {
  const [activeTab, setActiveTab] = useState<'templates' | 'history'>('templates');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const categories = ['All', 'Cloud & DevOps', 'AI & Data', 'System Architecture', 'Networking', 'Software Engineering'];

  const filteredPrompts = selectedCategory === 'All'
    ? PRESET_PROMPTS
    : PRESET_PROMPTS.filter((p) => p.category === selectedCategory);

  const handleSelectPreset = (preset: PresetPrompt) => {
    onPromptChange(preset.prompt);
  };

  // Helper for tag accent colors based on category
  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'AI & Data':
        return 'bg-[#d97757]/10 text-[#d97757] border-[#d97757]/20';
      case 'Cloud & DevOps':
        return 'bg-[#6a9bcc]/10 text-[#6a9bcc] border-[#6a9bcc]/20';
      case 'System Architecture':
        return 'bg-[#788c5d]/10 text-[#788c5d] border-[#788c5d]/20';
      default:
        return 'bg-[#e8e6dc] text-[#141413] border-[#b0aea5]/30';
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#faf9f5] border-r border-[#e8e6dc] w-full lg:w-[420px] shrink-0 overflow-hidden font-body">
      {/* Prompt Input Section */}
      <div className="p-5 border-b border-[#e8e6dc] space-y-4 bg-[#ffffff]">
        <div>
          <label className="text-xs font-bold text-[#141413] uppercase tracking-wider block mb-2 flex items-center justify-between font-heading">
            <span className="flex items-center gap-1.5 text-[#141413]">
              <Wand2 className="w-3.5 h-3.5 text-[#d97757]" />
              Prompt Generator
            </span>
            <span className="text-[10px] text-[#b0aea5] font-normal font-mono">
              Animation Scene Plan
            </span>
          </label>
          <div className="relative">
            <textarea
              rows={4}
              value={prompt}
              onChange={(e) => onPromptChange(e.target.value)}
              placeholder='e.g., "Explain Kubernetes master nodes, pods, and services step by step"'
              className="w-full p-3.5 bg-[#faf9f5] border border-[#e8e6dc] rounded-2xl text-sm text-[#141413] placeholder-[#b0aea5] focus:outline-none focus:ring-2 focus:ring-[#d97757] focus:border-transparent resize-none font-body leading-relaxed transition-all"
            />
          </div>
        </div>

        {/* Generate Button - Anthropic Primary Orange */}
        <button
          onClick={onGenerate}
          disabled={isGenerating || !prompt.trim()}
          className="w-full py-3 px-4 bg-[#d97757] hover:bg-[#c06243] disabled:opacity-50 text-[#faf9f5] font-heading font-bold text-sm rounded-2xl transition-all shadow-sm flex items-center justify-center gap-2 group cursor-pointer"
        >
          {isGenerating ? (
            <>
              <Sparkles className="w-4 h-4 animate-spin text-[#faf9f5]" />
              <span>Generating Revideo Whiteboard...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 text-[#faf9f5] group-hover:rotate-12 transition-transform" />
              <span>Generate Whiteboard Video</span>
              <ArrowRight className="w-4 h-4 text-[#faf9f5] group-hover:translate-x-1 transition-transform" />
            </>
          )}
        </button>
      </div>

      {/* Tabs Header */}
      <div className="flex border-b border-[#e8e6dc] bg-[#e8e6dc]/40 p-1">
        <button
          onClick={() => setActiveTab('templates')}
          className={`flex-1 py-2 text-xs font-heading font-semibold rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer ${
            activeTab === 'templates'
              ? 'bg-[#ffffff] text-[#d97757] shadow-sm'
              : 'text-[#141413]/70 hover:text-[#141413]'
          }`}
        >
          <Lightbulb className="w-3.5 h-3.5" />
          Prompt Library ({PRESET_PROMPTS.length})
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={`flex-1 py-2 text-xs font-heading font-semibold rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer ${
            activeTab === 'history'
              ? 'bg-[#ffffff] text-[#d97757] shadow-sm'
              : 'text-[#141413]/70 hover:text-[#141413]'
          }`}
        >
          <History className="w-3.5 h-3.5" />
          History ({history.length})
        </button>
      </div>

      {/* Tab Content Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {activeTab === 'templates' && (
          <div className="space-y-4">
            {/* Category Filter Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-2.5 py-1 text-[11px] font-heading font-medium rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-[#141413] text-[#faf9f5]'
                      : 'bg-[#e8e6dc]/60 text-[#141413]/80 hover:bg-[#e8e6dc] hover:text-[#141413]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Prompt Cards Grid */}
            <div className="grid grid-cols-1 gap-2.5">
              {filteredPrompts.map((preset) => (
                <div
                  key={preset.id}
                  onClick={() => handleSelectPreset(preset)}
                  className="p-3.5 bg-[#ffffff] hover:bg-[#faf9f5] border border-[#e8e6dc] hover:border-[#d97757] rounded-xl cursor-pointer transition-all group relative"
                >
                  <div className="flex items-start justify-between gap-2 mb-1.5">
                    <h3 className="text-xs font-heading font-bold text-[#141413] group-hover:text-[#d97757] transition-colors">
                      {preset.title}
                    </h3>
                    <span
                      className={`text-[10px] px-1.5 py-0.5 border rounded font-mono shrink-0 ${getCategoryColor(
                        preset.category
                      )}`}
                    >
                      {preset.category}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#141413]/70 leading-snug line-clamp-2 font-body">
                    {preset.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'history' && (
          <div className="space-y-3">
            {history.length === 0 ? (
              <div className="text-center py-10 text-[#b0aea5] text-xs">
                <Bookmark className="w-8 h-8 mx-auto mb-2 opacity-40 text-[#b0aea5]" />
                No saved history yet. Generated whiteboards will appear here.
              </div>
            ) : (
              <>
                <div className="flex justify-between items-center px-1">
                  <span className="text-xs font-heading font-semibold text-[#141413]/70">
                    Recent Generations
                  </span>
                  <button
                    onClick={onClearHistory}
                    className="text-[11px] text-[#d97757] hover:underline flex items-center gap-1 font-heading cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                    Clear
                  </button>
                </div>

                {history.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => onSelectHistory(item)}
                    className="p-3 bg-[#ffffff] hover:bg-[#faf9f5] border border-[#e8e6dc] hover:border-[#d97757] rounded-xl cursor-pointer transition-all flex items-center justify-between gap-2"
                  >
                    <div>
                      <h4 className="text-xs font-heading font-bold text-[#141413] line-clamp-1">
                        {item.plan.title}
                      </h4>
                      <p className="text-[10px] text-[#b0aea5] font-mono mt-0.5">
                        {new Date(item.createdAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}{' '}
                        • {item.plan.scenes.length} Scenes
                      </p>
                    </div>
                    <Play className="w-4 h-4 text-[#d97757] shrink-0" />
                  </div>
                ))}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
