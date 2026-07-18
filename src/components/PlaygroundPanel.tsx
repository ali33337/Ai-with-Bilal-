/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Settings, Sliders, Code, Eye, EyeOff, Copy, Check, Terminal, ExternalLink, HelpCircle } from 'lucide-react';
import { GeminiModel, Agent } from '../types';

interface PlaygroundPanelProps {
  activeModel: GeminiModel;
  onModelChange: (model: GeminiModel) => void;
  temperature: number;
  onTemperatureChange: (temp: number) => void;
  topP: number;
  onTopPChange: (topP: number) => void;
  activeAgent: Agent;
  systemInstructionOverride: string;
  onSystemInstructionOverride: (instruction: string) => void;
  rawPayload: any;
}

type CodeTab = 'curl' | 'node' | 'python';

export default function PlaygroundPanel({
  activeModel,
  onModelChange,
  temperature,
  onTemperatureChange,
  topP,
  onTopPChange,
  activeAgent,
  systemInstructionOverride,
  onSystemInstructionOverride,
  rawPayload,
}: PlaygroundPanelProps) {
  const [showPayload, setShowPayload] = useState(false);
  const [activeCodeTab, setActiveCodeTab] = useState<CodeTab>('node');
  const [copiedCode, setCopiedCode] = useState(false);

  const handleCopyCode = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  // Generate code integration snippets dynamically based on active choices
  const getCodeSnippet = () => {
    const safeInstruction = (systemInstructionOverride || activeAgent.systemInstruction)
      .replace(/"/g, '\\"')
      .replace(/\n/g, '\\n');

    switch (activeCodeTab) {
      case 'curl':
        return `curl https://api.google.com/v1/models/${activeModel}:generateContent \\
  -H "Content-Type: application/json" \\
  -H "x-goog-api-key: YOUR_GEMINI_API_KEY" \\
  -d '{
    "contents": [{"parts": [{"text": "Hello, how do I configure..."}]}],
    "generationConfig": {
      "temperature": ${temperature},
      "topP": ${topP}
    },
    "systemInstruction": {
      "parts": [{"text": "${safeInstruction.substring(0, 80)}..."}]
    }
  }'`;

      case 'python':
        return `from google import genai
from google.genai import types

client = genai.Client(api_key="YOUR_GEMINI_API_KEY")

response = client.models.generate_content(
    model='${activeModel}',
    contents='Hello, how do I configure...',
    config=types.GenerateContentConfig(
        system_instruction="${safeInstruction.substring(0, 80)}...",
        temperature=${temperature},
        top_p=${topP}
    )
)

print(response.text)`;

      case 'node':
      default:
        return `import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ 
  apiKey: "YOUR_GEMINI_API_KEY",
  httpOptions: { headers: { "User-Agent": "aistudio-build" } }
});

const response = await ai.models.generateContent({
  model: "${activeModel}",
  contents: "Hello, how do I configure...",
  config: {
    systemInstruction: "${safeInstruction.substring(0, 80)}...",
    temperature: ${temperature},
    topP: ${topP}
  }
});

console.log(response.text);`;
    }
  };

  const activeSnippet = getCodeSnippet();

  return (
    <aside className="w-80 flex flex-col h-full bg-slate-900 border-l border-slate-800/80 text-slate-100 flex-shrink-0">
      {/* Panel Header */}
      <div className="p-5 border-b border-slate-800/80 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sliders size={16} className="text-violet-400" />
          <h2 className="font-sans font-bold text-sm tracking-tight text-white">Playground Controls</h2>
        </div>
        <div className="w-2 h-2 rounded-full bg-violet-400 animate-pulse" />
      </div>

      {/* Settings Scroll Area */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-5 space-y-6">
        
        {/* Model Selector */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="font-sans text-[11px] font-bold tracking-wider text-slate-400 uppercase">Model Selection</span>
            <span className="text-[10px] font-mono font-medium text-violet-400">GenAI SDK v2</span>
          </div>
          <div className="grid grid-cols-1 gap-2">
            <button
              onClick={() => onModelChange(GeminiModel.FLASH)}
              id="model-select-flash"
              className={`flex flex-col items-start p-3 rounded-xl border text-left transition-all duration-200 ${
                activeModel === GeminiModel.FLASH
                  ? 'bg-slate-800/80 border-violet-500/50 shadow-inner ring-1 ring-violet-500/20'
                  : 'bg-transparent border-slate-800/60 hover:bg-slate-800/30'
              }`}
            >
              <div className="flex items-center justify-between w-full">
                <span className="font-sans font-bold text-xs text-white">Gemini 3.5 Flash</span>
                {activeModel === GeminiModel.FLASH && (
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                )}
              </div>
              <p className="font-sans text-[10px] text-slate-400 mt-1">Recommended. Balanced speed, latency, and high accuracy.</p>
            </button>

            <button
              onClick={() => onModelChange(GeminiModel.PRO)}
              id="model-select-pro"
              className={`flex flex-col items-start p-3 rounded-xl border text-left transition-all duration-200 ${
                activeModel === GeminiModel.PRO
                  ? 'bg-slate-800/80 border-violet-500/50 shadow-inner ring-1 ring-violet-500/20'
                  : 'bg-transparent border-slate-800/60 hover:bg-slate-800/30'
              }`}
            >
              <div className="flex items-center justify-between w-full">
                <span className="font-sans font-bold text-xs text-white">Gemini 3.1 Pro Preview</span>
                {activeModel === GeminiModel.PRO && (
                  <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-pulse" />
                )}
              </div>
              <p className="font-sans text-[10px] text-slate-400 mt-1">Complex reasoning, expert-level coding, and deeper semantic reasoning.</p>
            </button>
          </div>
        </div>

        {/* Sliders parameters */}
        <div className="space-y-4">
          <span className="font-sans text-[11px] font-bold tracking-wider text-slate-400 uppercase">Generation Parameters</span>
          
          {/* Temperature */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="font-sans font-semibold text-slate-300 flex items-center gap-1">
                Temperature
                <HelpCircle size={11} className="text-slate-500 hover:text-slate-300 cursor-pointer" title="Controls randomness: lower is more deterministic, higher is more creative." />
              </span>
              <span className="font-mono text-[11px] bg-slate-800/80 border border-slate-700/40 px-1.5 py-0.5 rounded text-violet-300 font-bold">{temperature.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min="0"
              max="1.5"
              step="0.05"
              value={temperature}
              onChange={(e) => onTemperatureChange(parseFloat(e.target.value))}
              id="param-temp-slider"
              className="w-full accent-violet-500 h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer"
            />
            <div className="flex justify-between text-[9px] text-slate-500 font-mono">
              <span>Precise / Strict</span>
              <span>Balanced</span>
              <span>Creative / Loose</span>
            </div>
          </div>

          {/* TopP */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="font-sans font-semibold text-slate-300 flex items-center gap-1">
                Top P
                <HelpCircle size={11} className="text-slate-500 hover:text-slate-300 cursor-pointer" title="Nucleus sampling: filters pool of next-word candidates by their cumulative probability." />
              </span>
              <span className="font-mono text-[11px] bg-slate-800/80 border border-slate-700/40 px-1.5 py-0.5 rounded text-violet-300 font-bold">{topP.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min="0"
              max="1.0"
              step="0.05"
              value={topP}
              onChange={(e) => onTopPChange(parseFloat(e.target.value))}
              id="param-topp-slider"
              className="w-full accent-violet-500 h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer"
            />
          </div>
        </div>

        {/* System Instruction Override */}
        <div className="space-y-2">
          <span className="font-sans text-[11px] font-bold tracking-wider text-slate-400 uppercase">System Instruction Override</span>
          <textarea
            rows={4}
            value={systemInstructionOverride}
            onChange={(e) => onSystemInstructionOverride(e.target.value)}
            id="system-instruction-textarea"
            className="w-full p-3 bg-slate-950/80 border border-slate-800 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-violet-500 transition-all font-sans leading-relaxed resize-none focus:ring-1 focus:ring-violet-500/20"
            placeholder={`Override system instruction for ${activeAgent.name}...`}
          />
          <div className="flex justify-between items-center text-[9px] font-mono text-slate-500">
            <span>Character Count: {systemInstructionOverride.length}</span>
            {systemInstructionOverride && (
              <button
                onClick={() => onSystemInstructionOverride('')}
                id="btn-reset-instruction"
                className="text-violet-400 hover:underline cursor-pointer"
              >
                Reset to Default
              </button>
            )}
          </div>
        </div>

        {/* Live Code Exporter */}
        <div className="space-y-2.5">
          <span className="font-sans text-[11px] font-bold tracking-wider text-slate-400 uppercase">Developer Integration</span>
          <div className="bg-slate-950/90 border border-slate-800/80 rounded-xl overflow-hidden shadow-inner">
            <div className="flex border-b border-slate-800 bg-slate-950/40 text-[10px] font-mono text-slate-400">
              <button
                onClick={() => setActiveCodeTab('node')}
                id="btn-tab-node"
                className={`flex-1 py-2 text-center border-b transition-colors ${
                  activeCodeTab === 'node'
                    ? 'border-violet-500 text-white font-bold bg-slate-900/40'
                    : 'border-transparent hover:text-slate-200'
                }`}
              >
                Node.js
              </button>
              <button
                onClick={() => setActiveCodeTab('python')}
                id="btn-tab-python"
                className={`flex-1 py-2 text-center border-b transition-colors ${
                  activeCodeTab === 'python'
                    ? 'border-violet-500 text-white font-bold bg-slate-900/40'
                    : 'border-transparent hover:text-slate-200'
                }`}
              >
                Python
              </button>
              <button
                onClick={() => setActiveCodeTab('curl')}
                id="btn-tab-curl"
                className={`flex-1 py-2 text-center border-b transition-colors ${
                  activeCodeTab === 'curl'
                    ? 'border-violet-500 text-white font-bold bg-slate-900/40'
                    : 'border-transparent hover:text-slate-200'
                }`}
              >
                cURL
              </button>
            </div>
            <div className="p-3.5 relative group">
              <pre className="font-mono text-[9px] text-slate-300 leading-normal overflow-x-auto whitespace-pre max-h-36 custom-scrollbar">
                {activeSnippet}
              </pre>
              <button
                onClick={() => handleCopyCode(activeSnippet)}
                id="btn-copy-integration-snippet"
                className="absolute top-2.5 right-2.5 p-1 rounded bg-slate-900/80 hover:bg-slate-800 border border-slate-700/40 text-slate-400 hover:text-white transition-all opacity-0 group-hover:opacity-100 shadow-md"
                title="Copy code"
              >
                {copiedCode ? <Check size={11} className="text-emerald-400" /> : <Copy size={11} />}
              </button>
            </div>
          </div>
        </div>

        {/* Raw Payload Debugger Toggle */}
        <div className="space-y-2">
          <button
            onClick={() => setShowPayload(!showPayload)}
            id="btn-toggle-payload-viewer"
            className="w-full flex items-center justify-between py-2 px-3.5 bg-slate-950/40 hover:bg-slate-950/85 border border-slate-800/80 hover:border-slate-700 rounded-xl transition-all text-xs font-sans text-slate-300 group cursor-pointer"
          >
            <div className="flex items-center gap-1.5 font-medium text-slate-200 group-hover:text-white transition-colors">
              <Terminal size={12} className="text-emerald-400" />
              <span>Inspect API Payload</span>
            </div>
            {showPayload ? <EyeOff size={12} className="text-slate-500" /> : <Eye size={12} className="text-slate-500" />}
          </button>

          {showPayload && (
            <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-[10px] font-mono leading-tight max-h-48 overflow-y-auto custom-scrollbar select-text shadow-inner">
              <pre className="text-emerald-400">{JSON.stringify(rawPayload, null, 2)}</pre>
            </div>
          )}
        </div>

      </div>
    </aside>
  );
}
