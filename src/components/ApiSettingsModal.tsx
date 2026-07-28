import React, { useState } from 'react';
import { ApiConfig } from '../types';
import { Key, Server, Cpu, Check, ShieldCheck, X, Zap } from 'lucide-react';

interface ApiSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: ApiConfig;
  onSave: (config: ApiConfig) => void;
}

export const ApiSettingsModal: React.FC<ApiSettingsModalProps> = ({
  isOpen,
  onClose,
  config,
  onSave,
}) => {
  const [baseUrl, setBaseUrl] = useState(config.baseUrl || 'https://api.openai.com/v1');
  const [apiKey, setApiKey] = useState(config.apiKey || '');
  const [modelName, setModelName] = useState(config.modelName || 'gpt-4o');
  const [saved, setSaved] = useState(false);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ baseUrl, apiKey, modelName });
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      onClose();
    }, 600);
  };

  const applyPreset = (presetBaseUrl: string, presetModel: string) => {
    setBaseUrl(presetBaseUrl);
    setModelName(presetModel);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#141413]/40 backdrop-blur-sm p-4 font-body">
      <div className="bg-[#faf9f5] border border-[#e8e6dc] rounded-2xl max-w-lg w-full p-6 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-[#b0aea5] hover:text-[#141413] p-1 rounded-lg hover:bg-[#e8e6dc] transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-5">
          <div className="p-2.5 bg-[#d97757]/10 text-[#d97757] border border-[#d97757]/20 rounded-xl">
            <Key className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-heading font-bold text-[#141413]">AI Provider Settings</h2>
            <p className="text-xs text-[#b0aea5]">Connect ANY OpenAI-compatible LLM endpoint</p>
          </div>
        </div>

        {/* Quick Preset Buttons */}
        <div className="mb-5">
          <label className="text-xs font-heading font-bold text-[#141413] uppercase tracking-wider block mb-2">
            Quick Provider Presets
          </label>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => applyPreset('https://api.openai.com/v1', 'gpt-4o')}
              className="px-3 py-1.5 bg-[#ffffff] hover:bg-[#e8e6dc]/60 text-xs text-[#141413] font-heading font-medium rounded-xl border border-[#e8e6dc] transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5 text-[#788c5d]" />
              OpenAI
            </button>
            <button
              type="button"
              onClick={() => applyPreset('https://openrouter.ai/api/v1', 'anthropic/claude-3.5-sonnet')}
              className="px-3 py-1.5 bg-[#ffffff] hover:bg-[#e8e6dc]/60 text-xs text-[#141413] font-heading font-medium rounded-xl border border-[#e8e6dc] transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5 text-[#d97757]" />
              OpenRouter
            </button>
            <button
              type="button"
              onClick={() => applyPreset('http://localhost:11434/v1', 'llama3')}
              className="px-3 py-1.5 bg-[#ffffff] hover:bg-[#e8e6dc]/60 text-xs text-[#141413] font-heading font-medium rounded-xl border border-[#e8e6dc] transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5 text-[#6a9bcc]" />
              Ollama
            </button>
            <button
              type="button"
              onClick={() => applyPreset('http://localhost:1234/v1', 'local-model')}
              className="px-3 py-1.5 bg-[#ffffff] hover:bg-[#e8e6dc]/60 text-xs text-[#141413] font-heading font-medium rounded-xl border border-[#e8e6dc] transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5 text-[#6a9bcc]" />
              LM Studio
            </button>
            <button
              type="button"
              onClick={() => applyPreset('https://api.groq.com/openai/v1', 'llama-3.3-70b-versatile')}
              className="px-3 py-1.5 bg-[#ffffff] hover:bg-[#e8e6dc]/60 text-xs text-[#141413] font-heading font-medium rounded-xl border border-[#e8e6dc] transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5 text-[#d97757]" />
              Groq
            </button>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="text-xs font-heading font-semibold text-[#141413] mb-1.5 flex items-center gap-2">
              <Server className="w-3.5 h-3.5 text-[#d97757]" />
              Base URL
            </label>
            <input
              type="text"
              required
              value={baseUrl}
              onChange={(e) => setBaseUrl(e.target.value)}
              placeholder="e.g. https://api.openai.com/v1 or http://localhost:11434/v1"
              className="w-full px-3.5 py-2.5 bg-[#ffffff] border border-[#e8e6dc] rounded-xl text-sm text-[#141413] placeholder-[#b0aea5] focus:outline-none focus:ring-2 focus:ring-[#d97757] font-mono"
            />
          </div>

          <div>
            <label className="text-xs font-heading font-semibold text-[#141413] mb-1.5 flex items-center gap-2">
              <Key className="w-3.5 h-3.5 text-[#d97757]" />
              API Key
            </label>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="sk-... (Leave empty if local Ollama/LM Studio)"
              className="w-full px-3.5 py-2.5 bg-[#ffffff] border border-[#e8e6dc] rounded-xl text-sm text-[#141413] placeholder-[#b0aea5] focus:outline-none focus:ring-2 focus:ring-[#d97757] font-mono"
            />
          </div>

          <div>
            <label className="text-xs font-heading font-semibold text-[#141413] mb-1.5 flex items-center gap-2">
              <Cpu className="w-3.5 h-3.5 text-[#d97757]" />
              Model Name
            </label>
            <input
              type="text"
              required
              value={modelName}
              onChange={(e) => setModelName(e.target.value)}
              placeholder="e.g. gpt-4o, llama3, deepseek-r1"
              className="w-full px-3.5 py-2.5 bg-[#ffffff] border border-[#e8e6dc] rounded-xl text-sm text-[#141413] placeholder-[#b0aea5] focus:outline-none focus:ring-2 focus:ring-[#d97757] font-mono"
            />
          </div>

          <div className="p-3 bg-[#e8e6dc]/40 border border-[#e8e6dc] rounded-xl flex items-start gap-2.5 text-xs text-[#141413]/80">
            <ShieldCheck className="w-4 h-4 text-[#788c5d] shrink-0 mt-0.5" />
            <span>
              Credentials are stored locally in your browser&apos;s localStorage and never sent anywhere else.
            </span>
          </div>

          <div className="pt-2 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-[#e8e6dc] hover:bg-[#b0aea5]/30 text-[#141413] text-xs font-heading font-medium rounded-xl transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-[#d97757] hover:bg-[#c06243] text-[#faf9f5] text-xs font-heading font-semibold rounded-xl transition-all shadow-sm flex items-center gap-2 cursor-pointer"
            >
              {saved ? (
                <>
                  <Check className="w-4 h-4 text-[#faf9f5]" />
                  Saved!
                </>
              ) : (
                'Save Credentials'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
