/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { RefreshCw, Compass, ShieldAlert, Zap, Cpu, Sparkles, CheckCircle2 } from 'lucide-react';
import { Agent, GeminiModel } from '../types';

interface HeaderProps {
  activeAgent: Agent;
  activeModel: GeminiModel;
  temperature: number;
  messageCount: number;
  onResetChat: () => void;
  isGenerating: boolean;
  apiKeyStatus: 'checking' | 'active' | 'missing';
}

export default function Header({
  activeAgent,
  activeModel,
  temperature,
  messageCount,
  onResetChat,
  isGenerating,
  apiKeyStatus,
}: HeaderProps) {
  return (
    <header className="h-16 border-b border-slate-800/80 bg-slate-900/95 flex items-center justify-between px-6 flex-shrink-0 z-10">
      
      {/* Agent details */}
      <div className="flex items-center gap-3.5 min-w-0">
        <div className={`w-9 h-9 rounded-xl bg-gradient-to-tr ${activeAgent.avatarColor} flex items-center justify-center text-white text-xs font-bold uppercase shadow-md flex-shrink-0`}>
          {activeAgent.name.slice(0, 2)}
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <h2 className="font-sans font-bold text-sm text-white truncate tracking-tight">{activeAgent.name}</h2>
            <span className="text-[10px] font-mono font-medium text-slate-500">•</span>
            <span className="font-sans text-[10px] text-emerald-400 font-semibold truncate uppercase tracking-wider">{activeAgent.role}</span>
          </div>
          <p className="font-sans text-[11px] text-slate-400 truncate mt-0.5 max-w-md hidden sm:block">{activeAgent.description}</p>
        </div>
      </div>

      {/* Settings indicators / Quick Actions */}
      <div className="flex items-center gap-4 flex-shrink-0">
        {/* API Key Status Tag */}
        <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-950 border border-slate-800 text-[10px] font-mono font-semibold">
          {apiKeyStatus === 'checking' && (
            <>
              <div className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
              <span className="text-amber-400">CHECKING KEY...</span>
            </>
          )}
          {apiKeyStatus === 'active' && (
            <>
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-emerald-400">GEMINI SECURE</span>
            </>
          )}
          {apiKeyStatus === 'missing' && (
            <>
              <div className="w-1.5 h-1.5 rounded-full bg-rose-500" />
              <span className="text-rose-400">API KEY MISSING</span>
            </>
          )}
        </div>

        {/* Configuration Overview Badges */}
        <div className="hidden lg:flex items-center gap-2">
          {/* Model Badge */}
          <div className="flex items-center gap-1 bg-slate-950 border border-slate-800 px-2.5 py-1 rounded-lg text-[10px] font-mono text-slate-300">
            <Cpu size={10} className="text-violet-400" />
            <span className="font-semibold">{activeModel === GeminiModel.FLASH ? 'FLASH' : 'PRO'}</span>
          </div>
          {/* Temperature Badge */}
          <div className="flex items-center gap-1 bg-slate-950 border border-slate-800 px-2.5 py-1 rounded-lg text-[10px] font-mono text-slate-300">
            <Zap size={10} className="text-amber-400" />
            <span>TEMP: <span className="font-semibold text-white">{temperature.toFixed(2)}</span></span>
          </div>
          {/* Message Count Badge */}
          <div className="flex items-center gap-1 bg-slate-950 border border-slate-800 px-2.5 py-1 rounded-lg text-[10px] font-mono text-slate-300">
            <Compass size={10} className="text-blue-400" />
            <span>TURNS: <span className="font-semibold text-white">{messageCount}</span></span>
          </div>
        </div>

        {/* Clear / Reset action */}
        {messageCount > 0 && (
          <button
            onClick={onResetChat}
            disabled={isGenerating}
            id="btn-reset-chat-header"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-800 bg-slate-950/40 hover:bg-slate-950 hover:border-slate-700/80 text-xs font-sans font-semibold text-slate-300 hover:text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shadow-sm"
            title="Reset active thread"
          >
            <RefreshCw size={12} className={isGenerating ? 'animate-spin' : ''} />
            <span className="hidden sm:inline">Reset Chat</span>
          </button>
        )}
      </div>

    </header>
  );
}
