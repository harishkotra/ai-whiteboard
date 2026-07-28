import React, { useState } from 'react';
import { Copy, Check, Download, Code2, Sparkles } from 'lucide-react';

interface RevideoCodeViewProps {
  code: string;
  title: string;
}

export const RevideoCodeView: React.FC<RevideoCodeViewProps> = ({ code, title }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([code], { type: 'text/typescript' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `scene_${title.toLowerCase().replace(/[^a-z0-9]/g, '_')}.tsx`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col h-full bg-[#ffffff] border border-[#e8e6dc] rounded-2xl overflow-hidden shadow-sm font-body">
      {/* Code Header Bar */}
      <div className="px-4 py-3 bg-[#faf9f5] border-b border-[#e8e6dc] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Code2 className="w-4 h-4 text-[#d97757]" />
          <span className="text-xs font-mono font-semibold text-[#141413]">
            scene.tsx (Revideo TypeScript)
          </span>
          <span className="px-2 py-0.5 bg-[#d97757]/10 text-[#d97757] text-[10px] font-mono border border-[#d97757]/20 rounded-full flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-[#d97757]" />
            makeScene2D
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleCopy}
            className="px-3 py-1.5 bg-[#ffffff] hover:bg-[#e8e6dc]/60 text-[#141413] border border-[#e8e6dc] text-xs font-heading font-medium rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#788c5d]" />
                Copied
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Copy TS Code
              </>
            )}
          </button>

          <button
            onClick={handleDownload}
            className="px-3 py-1.5 bg-[#d97757] hover:bg-[#c06243] text-[#faf9f5] text-xs font-heading font-medium rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Download TS
          </button>
        </div>
      </div>

      {/* Code Editor Body */}
      <div className="flex-1 overflow-auto p-4 bg-[#141413] font-mono text-xs leading-relaxed text-[#faf9f5]/90 selection:bg-[#d97757]/40">
        <pre className="whitespace-pre">
          <code>{code}</code>
        </pre>
      </div>
    </div>
  );
};
