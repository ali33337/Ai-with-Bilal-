/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Plus, MessageSquare, Trash2, Shield, Settings, Sparkles, User, Code, FileText, ChevronDown, Check, UserPlus } from 'lucide-react';
import { Agent, ChatSession } from '../types';

interface SidebarProps {
  agents: Agent[];
  activeAgentId: string;
  onSelectAgent: (id: string) => void;
  onCreateAgent: (agent: Agent) => void;
  sessions: ChatSession[];
  activeSessionId: string | null;
  onSelectSession: (id: string) => void;
  onNewSession: () => void;
  onDeleteSession: (id: string) => void;
  onClearHistory: () => void;
  userEmail?: string;
}

const GRADIENT_OPTIONS = [
  { name: 'Emerald', value: 'from-emerald-400 to-teal-500' },
  { name: 'Indigo Violet', value: 'from-violet-500 to-indigo-600' },
  { name: 'Sunset Gold', value: 'from-amber-400 to-orange-500' },
  { name: 'Ruby Rose', value: 'from-pink-500 to-rose-500' },
  { name: 'Ocean Cyan', value: 'from-blue-400 to-indigo-500' },
  { name: 'Hyper Purple', value: 'from-purple-500 to-fuchsia-600' },
];

export default function Sidebar({
  agents,
  activeAgentId,
  onSelectAgent,
  onCreateAgent,
  sessions,
  activeSessionId,
  onSelectSession,
  onNewSession,
  onDeleteSession,
  onClearHistory,
  userEmail = 'bilalmalik03263198429@gmail.com',
}: SidebarProps) {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newAgentName, setNewAgentName] = useState('');
  const [newAgentRole, setNewAgentRole] = useState('');
  const [newAgentDesc, setNewAgentDesc] = useState('');
  const [newAgentInstruction, setNewAgentInstruction] = useState('');
  const [newAgentTemp, setNewAgentTemp] = useState(0.7);
  const [newAgentColor, setNewAgentColor] = useState('from-purple-500 to-fuchsia-600');

  const handleCreateAgent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAgentName || !newAgentRole || !newAgentInstruction) return;

    const newAgent: Agent = {
      id: `custom-${Date.now()}`,
      name: newAgentName,
      role: newAgentRole,
      description: newAgentDesc || `${newAgentRole} Assistant`,
      systemInstruction: newAgentInstruction,
      temperature: newAgentTemp,
      topP: 0.95,
      avatarColor: newAgentColor,
      initialMessage: `Hello, I'm ${newAgentName}, your custom-designed ${newAgentRole}. How can I assist you in Bilal AI Studio today?`,
      isCustom: true,
    };

    onCreateAgent(newAgent);
    onSelectAgent(newAgent.id);

    // Reset Form
    setNewAgentName('');
    setNewAgentRole('');
    setNewAgentDesc('');
    setNewAgentInstruction('');
    setNewAgentTemp(0.7);
    setShowCreateForm(false);
  };

  return (
    <aside className="w-80 flex flex-col h-full bg-slate-900 border-r border-slate-800/80 text-slate-100 flex-shrink-0">
      {/* Brand Header */}
      <div className="p-5 border-b border-slate-800/80 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-violet-500 to-emerald-400 flex items-center justify-center shadow-lg shadow-violet-500/10">
            <Sparkles size={18} className="text-white animate-pulse" />
          </div>
          <div>
            <h1 className="font-sans font-bold text-base tracking-tight bg-gradient-to-r from-white to-slate-200 bg-clip-text text-transparent flex items-center gap-1">
              Bilal AI Studio
            </h1>
            <p className="font-mono text-[10px] text-slate-400 font-medium">GEMINI WORKSPACE v1.5</p>
          </div>
        </div>
      </div>

      {/* Main Navigation Scroll Area */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-6">
        
        {/* Quick Launch Actions */}
        <div>
          <button
            onClick={onNewSession}
            id="btn-new-chat"
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-sans font-semibold text-sm shadow-md shadow-indigo-600/15 transition-all duration-300 hover:scale-[1.01]"
          >
            <Plus size={16} />
            <span>New Chat Session</span>
          </button>
        </div>

        {/* AI Agents Catalog */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <span className="font-sans text-[11px] font-bold tracking-wider text-slate-400 uppercase">AI Experts</span>
            <button
              onClick={() => setShowCreateForm(!showCreateForm)}
              id="btn-toggle-create-agent"
              className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-emerald-400 transition-colors duration-200"
              title="Design custom agent"
            >
              <UserPlus size={14} />
            </button>
          </div>

          {/* Create Custom Agent Form */}
          {showCreateForm && (
            <form onSubmit={handleCreateAgent} className="p-4 bg-slate-950/70 border border-slate-800 rounded-xl space-y-3.5 shadow-inner">
              <h3 className="font-sans text-xs font-bold text-emerald-400">Design Custom Agent</h3>
              
              <div className="space-y-1">
                <label className="font-mono text-[9px] uppercase tracking-wider text-slate-400 block">Agent Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Copywriting Sensei"
                  value={newAgentName}
                  onChange={(e) => setNewAgentName(e.target.value)}
                  className="w-full px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white focus:outline-none focus:border-violet-500 transition-colors"
                />
              </div>

              <div className="space-y-1">
                <label className="font-mono text-[9px] uppercase tracking-wider text-slate-400 block">Role / Specialty *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Email Strategist"
                  value={newAgentRole}
                  onChange={(e) => setNewAgentRole(e.target.value)}
                  className="w-full px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white focus:outline-none focus:border-violet-500 transition-colors"
                />
              </div>

              <div className="space-y-1">
                <label className="font-mono text-[9px] uppercase tracking-wider text-slate-400 block">Short Description</label>
                <input
                  type="text"
                  placeholder="What does this expert do?"
                  value={newAgentDesc}
                  onChange={(e) => setNewAgentDesc(e.target.value)}
                  className="w-full px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white focus:outline-none focus:border-violet-500 transition-colors"
                />
              </div>

              <div className="space-y-1">
                <label className="font-mono text-[9px] uppercase tracking-wider text-slate-400 block">System Instructions *</label>
                <textarea
                  required
                  rows={3}
                  placeholder="Direct how this AI behaves, its tone, knowledge, constraints..."
                  value={newAgentInstruction}
                  onChange={(e) => setNewAgentInstruction(e.target.value)}
                  className="w-full px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white focus:outline-none focus:border-violet-500 transition-colors resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="font-mono text-[9px] uppercase tracking-wider text-slate-400 block">Temperature: {newAgentTemp}</label>
                  <input
                    type="range"
                    min="0"
                    max="1.5"
                    step="0.05"
                    value={newAgentTemp}
                    onChange={(e) => setNewAgentTemp(parseFloat(e.target.value))}
                    className="w-full accent-violet-500 cursor-pointer"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-mono text-[9px] uppercase tracking-wider text-slate-400 block">Avatar Theme</label>
                  <select
                    value={newAgentColor}
                    onChange={(e) => setNewAgentColor(e.target.value)}
                    className="w-full px-2 py-1 bg-slate-900 border border-slate-800 rounded text-[10px] text-slate-300 focus:outline-none"
                  >
                    {GRADIENT_OPTIONS.map((grad) => (
                      <option key={grad.value} value={grad.value}>
                        {grad.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex gap-2 pt-1">
                <button
                  type="submit"
                  id="btn-submit-agent"
                  className="flex-1 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-sans font-bold text-xs transition-colors"
                >
                  Create
                </button>
                <button
                  type="button"
                  id="btn-cancel-agent"
                  onClick={() => setShowCreateForm(false)}
                  className="flex-1 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-sans font-semibold text-xs transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {/* List of Agents */}
          <div className="space-y-1.5 max-h-56 overflow-y-auto custom-scrollbar">
            {agents.map((agent) => {
              const isActive = activeAgentId === agent.id;
              return (
                <button
                  key={agent.id}
                  onClick={() => onSelectAgent(agent.id)}
                  id={`agent-tab-${agent.id}`}
                  className={`w-full flex items-start gap-3 p-2.5 rounded-xl text-left border transition-all duration-200 ${
                    isActive
                      ? 'bg-slate-800/80 border-violet-500/40 shadow-inner'
                      : 'bg-transparent border-transparent hover:bg-slate-800/30 hover:border-slate-800'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-lg bg-gradient-to-tr ${agent.avatarColor} flex-shrink-0 flex items-center justify-center text-white text-xs font-extrabold uppercase shadow-sm`}>
                    {agent.name.slice(0, 2)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1">
                      <span className="font-sans font-bold text-xs text-white truncate">{agent.name}</span>
                      {agent.isCustom && (
                        <span className="bg-emerald-950/40 border border-emerald-800/60 text-[8px] font-mono font-semibold px-1 rounded text-emerald-400">
                          CUSTOM
                        </span>
                      )}
                    </div>
                    <p className="font-sans text-[10px] text-slate-400 truncate mt-0.5">{agent.role}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Saved Conversations / Sessions */}
        <div className="space-y-2.5 flex flex-col">
          <div className="flex items-center justify-between px-1">
            <span className="font-sans text-[11px] font-bold tracking-wider text-slate-400 uppercase">Chat History</span>
            {sessions.length > 0 && (
              <button
                onClick={onClearHistory}
                id="btn-clear-all"
                className="text-[9px] font-mono text-slate-500 hover:text-rose-400 hover:underline transition-colors cursor-pointer"
                title="Clear all sessions"
              >
                Clear All
              </button>
            )}
          </div>

          {sessions.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-6 border border-dashed border-slate-800/60 rounded-xl bg-slate-950/20 text-center px-4">
              <MessageSquare size={16} className="text-slate-600 mb-1.5" />
              <p className="font-sans text-[10px] text-slate-500">No chat history found.</p>
              <p className="font-sans text-[9px] text-slate-600 mt-0.5">Your prompts save here locally.</p>
            </div>
          ) : (
            <div className="space-y-1 max-h-48 overflow-y-auto custom-scrollbar">
              {sessions.map((session) => {
                const isActive = activeSessionId === session.id;
                const sessionAgent = agents.find((a) => a.id === session.agentId) || agents[0];
                return (
                  <div
                    key={session.id}
                    className={`group flex items-center justify-between p-2 rounded-lg border transition-all duration-200 ${
                      isActive
                        ? 'bg-slate-800/40 border-slate-700/60 text-white'
                        : 'bg-transparent border-transparent text-slate-400 hover:bg-slate-850 hover:text-slate-200'
                    }`}
                  >
                    <button
                      onClick={() => onSelectSession(session.id)}
                      id={`session-tab-${session.id}`}
                      className="flex-1 text-left min-w-0 flex items-center gap-2 py-0.5"
                    >
                      <MessageSquare size={13} className={isActive ? 'text-violet-400' : 'text-slate-500'} />
                      <div className="truncate">
                        <p className="font-sans font-semibold text-xs truncate leading-snug">{session.title}</p>
                        <p className="font-sans text-[9px] text-slate-500 truncate">{sessionAgent.name} • {new Date(session.updatedAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                      </div>
                    </button>
                    <button
                      onClick={() => onDeleteSession(session.id)}
                      id={`btn-delete-${session.id}`}
                      className="opacity-0 group-hover:opacity-100 p-1 hover:bg-slate-800 text-slate-500 hover:text-rose-400 rounded transition-all duration-200"
                      title="Delete chat session"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>

      {/* User / Profile Footer */}
      <div className="p-4 border-t border-slate-800/80 bg-slate-950/40 flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-violet-600 to-indigo-600 flex items-center justify-center text-white border border-violet-500/20 shadow-sm shadow-violet-500/10">
          <User size={16} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-sans font-bold text-xs text-white truncate">Bilal's Workspace</p>
          <p className="font-mono text-[9px] text-slate-400 truncate mt-0.5" title={userEmail}>
            {userEmail}
          </p>
        </div>
        <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse border border-slate-900" title="Secure local sync online" />
      </div>
    </aside>
  );
}
