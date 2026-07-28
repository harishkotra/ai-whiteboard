import React, { useState, useEffect, useCallback } from 'react';
import { WhiteboardPlan, ApiConfig, UserSettings, HistoryItem, ThemeStyle, AudioTrack } from './types';
import { DEFAULT_API_CONFIG, generateWhiteboardPlan } from './services/aiService';
import { DEMO_PLANS } from './constants/prompts';
import { Header } from './components/Header';
import { LeftPanel } from './components/LeftPanel';
import { RightPanel } from './components/RightPanel';
import { ApiSettingsModal } from './components/ApiSettingsModal';
import { CustomSettingsModal } from './components/CustomSettingsModal';

const DEFAULT_SETTINGS: UserSettings = {
  animationSpeed: 'normal',
  handwritingWobble: 1.5,
  cameraSmoothing: true,
  paperTexture: true,
  gridBackground: true,
  markerThickness: 1.0,
  theme: 'sketch',
  colorPalette: 'classic',
  enableVoiceover: false,
  enableBackgroundMusic: false,
};

export default function App() {
  // State initialization from localStorage
  const [apiConfig, setApiConfig] = useState<ApiConfig>(() => {
    try {
      const saved = localStorage.getItem('ai_whiteboard_api_config');
      return saved ? JSON.parse(saved) : DEFAULT_API_CONFIG;
    } catch {
      return DEFAULT_API_CONFIG;
    }
  });

  const [userSettings, setUserSettings] = useState<UserSettings>(() => {
    try {
      const saved = localStorage.getItem('ai_whiteboard_settings');
      return saved ? JSON.parse(saved) : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  const [history, setHistory] = useState<HistoryItem[]>(() => {
    try {
      const saved = localStorage.getItem('ai_whiteboard_history');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Generator state
  const [prompt, setPrompt] = useState('Explain Kubernetes master nodes, pods, and services step by step');
  const [currentPlan, setCurrentPlan] = useState<WhiteboardPlan | null>(DEMO_PLANS.k8s);
  const [revideoCode, setRevideoCode] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [statusMessage, setStatusMessage] = useState('Ready to generate Excalidraw-style Revideo whiteboard');
  const [audioTracks, setAudioTracks] = useState<AudioTrack[]>([]);

  // Modals state
  const [isApiModalOpen, setIsApiModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);

  // Initial and reactive code generation when plan or audio tracks change
  useEffect(() => {
    if (currentPlan) {
      import('./utils/revideoGenerator').then(({ generateRevideoCode }) => {
        setRevideoCode(generateRevideoCode(currentPlan, audioTracks));
      });
    }
  }, [currentPlan, audioTracks]);

  // Audio Handlers
  const handleAddAudioTrack = (track: AudioTrack) => {
    setAudioTracks((prev) => [...prev, track]);
  };

  const handleRemoveAudioTrack = (trackId: string) => {
    setAudioTracks((prev) => prev.filter((t) => t.id !== trackId));
  };

  const handleUpdateAudioTrack = (track: AudioTrack) => {
    setAudioTracks((prev) => prev.map((t) => (t.id === track.id ? track : t)));
  };

  // Persistence handlers
  const handleSaveApiConfig = (newConfig: ApiConfig) => {
    setApiConfig(newConfig);
    localStorage.setItem('ai_whiteboard_api_config', JSON.stringify(newConfig));
  };

  const handleUpdateSettings = (newSettings: UserSettings) => {
    setUserSettings(newSettings);
    localStorage.setItem('ai_whiteboard_settings', JSON.stringify(newSettings));
  };

  const handleUpdateTheme = (theme: ThemeStyle) => {
    const updated = { ...userSettings, theme };
    setUserSettings(updated);
    localStorage.setItem('ai_whiteboard_settings', JSON.stringify(updated));
    if (currentPlan) {
      setCurrentPlan({ ...currentPlan, theme });
    }
  };

  // Main Generation Execution Handler
  const handleGenerate = useCallback(async () => {
    if (!prompt.trim() || isGenerating) return;

    setIsGenerating(true);
    setStatusMessage('Step 1/3: Calling LLM for structured animation plan JSON...');

    try {
      await new Promise((r) => setTimeout(r, 200));
      setStatusMessage('Step 2/3: Validating primitives and transforming into Revideo TS code...');

      const { plan, revideoCode: generatedCode } = await generateWhiteboardPlan(
        prompt,
        apiConfig,
        userSettings.theme
      );

      setStatusMessage('Step 3/3: Initializing Revideo canvas engine...');
      setCurrentPlan(plan);
      setRevideoCode(generatedCode);

      // Save to history
      const newItem: HistoryItem = {
        id: plan.id || `hist-${Date.now()}`,
        prompt,
        plan,
        createdAt: new Date().toISOString(),
      };

      setHistory((prev) => {
        const next = [newItem, ...prev.filter((h) => h.id !== newItem.id)].slice(0, 20);
        localStorage.setItem('ai_whiteboard_history', JSON.stringify(next));
        return next;
      });

      setStatusMessage('Whiteboard scene generated successfully!');
    } catch (err: any) {
      console.error('Generation Error:', err);
      setStatusMessage(`Error: ${err.message || 'Generation failed'}`);
    } finally {
      setIsGenerating(false);
    }
  }, [prompt, isGenerating, apiConfig, userSettings.theme]);

  // Project Export & Import
  const handleExportProject = () => {
    if (!currentPlan) return;
    const projectData = {
      plan: currentPlan,
      revideoCode,
      settings: userSettings,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(projectData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${currentPlan.title.replace(/\s+/g, '_')}_project.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportProject = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const imported = JSON.parse(event.target?.result as string);
        if (imported.plan) {
          setCurrentPlan(imported.plan);
          setRevideoCode(imported.revideoCode || '');
          setStatusMessage('Project imported successfully!');
        }
      } catch (err) {
        alert('Invalid project JSON file.');
      }
    };
    reader.readAsText(file);
  };

  const handleSelectHistoryItem = (item: HistoryItem) => {
    setPrompt(item.prompt);
    setCurrentPlan(item.plan);
    import('./utils/revideoGenerator').then(({ generateRevideoCode }) => {
      setRevideoCode(generateRevideoCode(item.plan));
    });
  };

  const handleClearHistory = () => {
    setHistory([]);
    localStorage.removeItem('ai_whiteboard_history');
  };

  return (
    <div className="flex flex-col h-screen bg-[#faf9f5] text-[#141413] font-body overflow-hidden">
      {/* Top Application Header */}
      <Header
        apiConfig={apiConfig}
        userSettings={userSettings}
        onOpenApiSettings={() => setIsApiModalOpen(true)}
        onOpenCustomSettings={() => setIsSettingsModalOpen(true)}
        onUpdateTheme={handleUpdateTheme}
        onExportProject={handleExportProject}
        onImportProject={handleImportProject}
      />

      {/* Main App Workspace */}
      <main className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Left Control Panel */}
        <LeftPanel
          prompt={prompt}
          onPromptChange={setPrompt}
          onGenerate={handleGenerate}
          isGenerating={isGenerating}
          history={history}
          onSelectHistory={handleSelectHistoryItem}
          onClearHistory={handleClearHistory}
          theme={userSettings.theme}
          onThemeChange={handleUpdateTheme}
        />

        {/* Right Live Whiteboard Stage & Revideo Code View */}
        <RightPanel
          plan={currentPlan}
          revideoCode={revideoCode}
          settings={userSettings}
          isGenerating={isGenerating}
          statusMessage={statusMessage}
          audioTracks={audioTracks}
          onAddAudioTrack={handleAddAudioTrack}
          onRemoveAudioTrack={handleRemoveAudioTrack}
          onUpdateAudioTrack={handleUpdateAudioTrack}
        />
      </main>

      {/* Modals */}
      <ApiSettingsModal
        isOpen={isApiModalOpen}
        onClose={() => setIsApiModalOpen(false)}
        config={apiConfig}
        onSave={handleSaveApiConfig}
      />

      <CustomSettingsModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
        settings={userSettings}
        onUpdateSettings={handleUpdateSettings}
      />
    </div>
  );
}
