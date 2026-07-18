/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { ArrowUp, Sparkles, Copy, Check, Info, ShieldAlert, Cpu, Zap, BrainCircuit } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Message, Agent, GeminiModel } from '../types';
import MarkdownRenderer from './MarkdownRenderer';
import { INITIAL_PROMPTS_BY_AGENT } from '../data';

interface ChatWorkspaceProps {
  activeAgent: Agent;
  activeModel: GeminiModel;
  messages: Message[];
  isGenerating: boolean;
  onSendMessage: (text: string) => void;
  apiKeyStatus: 'checking' | 'active' | 'missing';
}

export default function ChatWorkspace({
  activeAgent,
  activeModel,
  messages,
  isGenerating,
  onSendMessage,
  apiKeyStatus,
}: ChatWorkspaceProps) {
  const [inputText, setInputText] = useState('');
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-scroll to bottom of conversation
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isGenerating]);

  // Handle textarea auto-resizing
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 180)}px`;
    }
  }, [inputText]);

  const handleSend = () => {
    if (!inputText.trim() || isGenerating) return;
    onSendMessage(inputText.trim());
    setInputText('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleCopyMessage = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedMessageId(id);
    setTimeout(() => setCopiedMessageId(null), 2000);
  };

  // Get sample prompts for the active agent
  const samplePrompts = INITIAL_PROMPTS_BY_AGENT[activeAgent.id] || INITIAL_PROMPTS_BY_AGENT['bilal-founder'];

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-950/45 relative select-none">
      
      {/* Alert if API Key is missing */}
      {apiKeyStatus === 'missing' && (
        <div id="missing-api-key-alert" className="mx-6 mt-4 p-4 rounded-xl border border-rose-500/30 bg-rose-950/20 flex items-start gap-3 text-slate-200">
          <ShieldAlert className="text-rose-400 flex-shrink-0 mt-0.5" size={18} />
          <div className="text-xs">
            <p className="font-sans font-bold text-rose-300">GEMINI_API_KEY Missing</p>
            <p className="font-sans text-slate-400 mt-1 leading-relaxed">
              No Gemini API key is configured. To enable full-stack AI responses, please click on the 
              <strong className="text-slate-200 font-semibold mx-1">Settings</strong> menu (or the Secrets panel in the UI) and add your 
              <code className="bg-slate-900 border border-slate-800 text-rose-300 px-1 py-0.5 rounded font-mono ml-1">GEMINI_API_KEY</code>.
            </p>
          </div>
        </div>
      )}

      {/* Messages Scroll Thread */}
      <div className="flex-1 overflow-y-auto custom-scrollbar px-6 py-6 space-y-6">
        
        {messages.length === 0 ? (
          /* Landing Empty Workspace */
          <div className="max-w-2xl mx-auto py-12 flex flex-col items-center">
            
            {/* Curated Agent Hero Card */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="text-center space-y-4 mb-10 w-full"
            >
              <div className="relative inline-block">
                <div className={`w-16 h-16 rounded-3xl bg-gradient-to-tr ${activeAgent.avatarColor} flex items-center justify-center text-white text-2xl font-black uppercase shadow-xl ring-4 ring-slate-900 mx-auto`}>
                  {activeAgent.name.slice(0, 2)}
                </div>
                <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-slate-900 border-2 border-slate-950 flex items-center justify-center text-violet-400 shadow shadow-violet-500/20">
                  <Sparkles size={11} />
                </div>
              </div>

              <div>
                <h3 className="font-sans font-extrabold text-xl text-white tracking-tight">
                  Interact with {activeAgent.name}
                </h3>
                <p className="font-sans text-xs text-emerald-400 font-bold uppercase tracking-wider mt-1">{activeAgent.role}</p>
                <p className="font-sans text-sm text-slate-400 mt-2 max-w-md mx-auto leading-relaxed">{activeAgent.description}</p>
              </div>

              {/* Curated Initial message bubble */}
              <div className="p-4 bg-slate-900/60 border border-slate-800/80 rounded-2xl max-w-lg mx-auto text-left relative mt-4 shadow-sm">
                <div className="absolute -top-1.5 left-1/2 transform -translate-x-1/2 w-3 h-3 bg-slate-900 border-t border-l border-slate-800/80 rotate-45" />
                <p className="font-sans text-xs text-slate-300 leading-relaxed text-center italic">
                  "{activeAgent.initialMessage}"
                </p>
              </div>
            </motion.div>

            {/* Curated Sample Prompts Grid */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.15 }}
              className="w-full space-y-3.5"
            >
              <div className="flex items-center gap-2 px-1">
                <BrainCircuit size={14} className="text-violet-400" />
                <span className="font-sans text-[11px] font-bold tracking-wider text-slate-400 uppercase">Suggested Prompts</span>
              </div>
              <div className="grid grid-cols-1 gap-2.5">
                {samplePrompts.map((prompt, idx) => (
                  <button
                    key={idx}
                    onClick={() => onSendMessage(prompt)}
                    id={`btn-sample-prompt-${idx}`}
                    className="w-full text-left p-3.5 rounded-xl border border-slate-800/80 bg-slate-900/30 hover:bg-slate-900 hover:border-slate-700/80 transition-all duration-300 text-xs text-slate-300 hover:text-white flex items-center justify-between group cursor-pointer"
                  >
                    <span className="font-sans font-medium line-clamp-1">{prompt}</span>
                    <ArrowUp size={12} className="text-slate-500 group-hover:text-violet-400 group-hover:translate-x-0.5 transition-all flex-shrink-0 ml-3" />
                  </button>
                ))}
              </div>
            </motion.div>

          </div>
        ) : (
          /* Active Chat thread */
          <div className="max-w-3xl mx-auto space-y-6 select-text">
            <AnimatePresence initial={false}>
              {messages.map((msg, idx) => {
                const isUser = msg.role === 'user';
                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25 }}
                    className={`flex gap-4 ${isUser ? 'justify-end' : 'justify-start'}`}
                  >
                    {/* Model Avatar */}
                    {!isUser && (
                      <div className={`w-8 h-8 rounded-lg bg-gradient-to-tr ${activeAgent.avatarColor} flex items-center justify-center text-white text-xs font-black uppercase shadow shadow-violet-500/5 flex-shrink-0`}>
                        {activeAgent.name.slice(0, 2)}
                      </div>
                    )}

                    {/* Message Bubble */}
                    <div className="max-w-[85%] space-y-1.5 min-w-[140px]">
                      
                      {/* Name header */}
                      <div className="flex items-center gap-2 px-1 text-[10px] font-sans text-slate-500 font-semibold uppercase">
                        <span>{isUser ? 'You' : activeAgent.name}</span>
                        <span>•</span>
                        <span>{msg.timestamp}</span>
                      </div>

                      {/* Bubble Body */}
                      <div className={`p-4 rounded-2xl relative ${
                        isUser
                          ? 'bg-slate-800/80 border border-slate-700/40 text-slate-100 shadow-sm'
                          : 'bg-slate-900/60 border border-slate-800/80 text-slate-200'
                      }`}>
                        {isUser ? (
                          <p className="whitespace-pre-wrap text-sm leading-relaxed font-sans">{msg.content}</p>
                        ) : (
                          <MarkdownRenderer content={msg.content} />
                        )}
                      </div>

                      {/* Model Message Metadata Footer */}
                      {!isUser && (
                        <div className="flex items-center justify-between px-1 text-[10px] font-mono text-slate-500 font-medium">
                          <div className="flex items-center gap-2">
                            {msg.modelUsed && (
                              <span className="flex items-center gap-0.5 bg-slate-900 border border-slate-800 px-1.5 py-0.5 rounded uppercase font-semibold text-slate-400">
                                <Cpu size={9} />
                                {msg.modelUsed === GeminiModel.FLASH ? 'flash-3.5' : 'pro-3.1'}
                              </span>
                            )}
                            {msg.durationMs && (
                              <span className="flex items-center gap-0.5 text-slate-500">
                                <Zap size={9} />
                                {(msg.durationMs / 1000).toFixed(2)}s
                              </span>
                            )}
                          </div>
                          
                          {/* Copy bubble action */}
                          <button
                            onClick={() => handleCopyMessage(msg.id, msg.content)}
                            id={`btn-copy-bubble-${msg.id}`}
                            className="flex items-center gap-1 hover:text-slate-300 transition-colors"
                            title="Copy response text"
                          >
                            {copiedMessageId === msg.id ? (
                              <>
                                <Check size={10} className="text-emerald-400" />
                                <span className="text-emerald-400 font-bold uppercase">Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy size={10} />
                                <span className="font-semibold uppercase">Copy</span>
                              </>
                            )}
                          </button>
                        </div>
                      )}

                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>

            {/* Stream Loading Indicator */}
            {isGenerating && (
              <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex gap-4 justify-start"
              >
                <div className={`w-8 h-8 rounded-lg bg-gradient-to-tr ${activeAgent.avatarColor} flex items-center justify-center text-white text-xs font-black uppercase shadow animate-pulse flex-shrink-0`}>
                  {activeAgent.name.slice(0, 2)}
                </div>
                <div className="space-y-1.5 max-w-[85%]">
                  <div className="flex items-center gap-2 px-1 text-[10px] font-sans text-slate-500 font-bold uppercase">
                    <span>{activeAgent.name}</span>
                    <span>•</span>
                    <span className="text-emerald-400 animate-pulse">STREAMING...</span>
                  </div>
                  <div className="p-4 rounded-2xl bg-slate-900/30 border border-slate-800/40 text-slate-200">
                    <div className="flex items-center gap-2 py-0.5">
                      <div className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-bounce [animation-delay:-0.3s]" />
                      <div className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-bounce [animation-delay:-0.15s]" />
                      <div className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-bounce" />
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            <div ref={messagesEndRef} className="h-4" />
          </div>
        )}

      </div>

      {/* Prompt Input Area at Bottom */}
      <div className="p-5 border-t border-slate-800/60 bg-slate-900/80 backdrop-blur-md z-10">
        <div className="max-w-3xl mx-auto relative flex items-end bg-slate-950/80 border border-slate-800/80 focus-within:border-violet-500/60 focus-within:ring-2 focus-within:ring-violet-500/10 rounded-2xl px-4 py-2.5 transition-all">
          <textarea
            ref={textareaRef}
            rows={1}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
            id="prompt-textarea"
            placeholder={`Instruct ${activeAgent.name}...`}
            className="flex-1 max-h-44 bg-transparent outline-none border-none resize-none font-sans text-sm text-slate-200 placeholder-slate-500 py-1.5 pr-14 leading-relaxed focus:outline-none"
            disabled={isGenerating}
          />

          {/* Action indicator */}
          <div className="absolute right-3.5 bottom-3 flex items-center gap-2">
            <span className="hidden sm:inline font-mono text-[9px] text-slate-600 font-semibold tracking-wider">ENTER TO SEND</span>
            <button
              onClick={handleSend}
              disabled={!inputText.trim() || isGenerating}
              id="btn-send-prompt"
              className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all duration-300 shadow-md ${
                inputText.trim() && !isGenerating
                  ? 'bg-gradient-to-tr from-violet-500 to-indigo-600 hover:scale-105 hover:shadow-indigo-500/20 text-white cursor-pointer'
                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
              }`}
            >
              <ArrowUp size={16} />
            </button>
          </div>
        </div>

        <p className="text-[10px] font-sans text-center text-slate-600 mt-2">
          Bilal AI Studio secure client-server pipeline. Powered by the Gemini 3 series developer models.
        </p>
      </div>

    </div>
  );
}
