/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import ChatWorkspace from './components/ChatWorkspace';
import PlaygroundPanel from './components/PlaygroundPanel';
import { Agent, ChatSession, GeminiModel, Message, StudioSettings } from './types';
import { CURATED_AGENTS } from './data';

const STORAGE_KEYS = {
  AGENTS: 'bilal_ai_studio_agents',
  SESSIONS: 'bilal_ai_studio_sessions',
  SETTINGS: 'bilal_ai_studio_settings',
};

export default function App() {
  // --- States ---
  const [agents, setAgents] = useState<Agent[]>(CURATED_AGENTS);
  const [activeAgentId, setActiveAgentId] = useState<string>('bilal-founder');
  
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);

  const [activeModel, setActiveModel] = useState<GeminiModel>(GeminiModel.FLASH);
  const [temperature, setTemperature] = useState<number>(0.85);
  const [topP, setTopP] = useState<number>(0.95);
  const [systemInstructionOverride, setSystemInstructionOverride] = useState<string>('');

  const [isGenerating, setIsGenerating] = useState(false);
  const [apiKeyStatus, setApiKeyStatus] = useState<'checking' | 'active' | 'missing'>('checking');

  const activeAgent = agents.find(a => a.id === activeAgentId) || agents[0];
  const activeSession = sessions.find(s => s.id === activeSessionId) || null;

  // --- Initial Mount & Health Check ---
  useEffect(() => {
    // 1. Fetch saved agents
    const savedAgents = localStorage.getItem(STORAGE_KEYS.AGENTS);
    if (savedAgents) {
      try {
        const parsed = JSON.parse(savedAgents);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setAgents(parsed);
        }
      } catch (e) {
        console.error('Failed to parse saved agents', e);
      }
    }

    // 2. Fetch saved sessions
    const savedSessions = localStorage.getItem(STORAGE_KEYS.SESSIONS);
    if (savedSessions) {
      try {
        const parsed = JSON.parse(savedSessions);
        if (Array.isArray(parsed)) {
          setSessions(parsed);
          if (parsed.length > 0) {
            setActiveSessionId(parsed[0].id);
            setActiveAgentId(parsed[0].agentId);
            setActiveModel(parsed[0].model);
            setTemperature(parsed[0].temperature);
            setTopP(parsed[0].topP);
          }
        }
      } catch (e) {
        console.error('Failed to parse saved sessions', e);
      }
    }

    // 3. Health Check to verify Gemini API key is available
    const checkApiHealth = async () => {
      try {
        const res = await fetch('/api/health');
        if (res.ok) {
          const data = await res.json();
          setApiKeyStatus(data.hasApiKey ? 'active' : 'missing');
        } else {
          setApiKeyStatus('missing');
        }
      } catch (err) {
        console.error('Server health check failed', err);
        setApiKeyStatus('missing');
      }
    };

    checkApiHealth();
  }, []);

  // Sync state parameters when active agent changes (only if no custom session settings or fresh session)
  useEffect(() => {
    if (!activeSession || activeSession.messages.length === 0) {
      setTemperature(activeAgent.temperature);
      setTopP(activeAgent.topP);
      setSystemInstructionOverride('');
    }
  }, [activeAgentId, activeSessionId]);

  // Save Sessions to LocalStorage
  const saveSessions = (updatedSessions: ChatSession[]) => {
    setSessions(updatedSessions);
    localStorage.setItem(STORAGE_KEYS.SESSIONS, JSON.stringify(updatedSessions));
  };

  // --- Handlers ---

  // Create a Custom Agent
  const handleCreateAgent = (newAgent: Agent) => {
    const updatedAgents = [...agents, newAgent];
    setAgents(updatedAgents);
    localStorage.setItem(STORAGE_KEYS.AGENTS, JSON.stringify(updatedAgents));
  };

  // Select Agent Tab
  const handleSelectAgent = (agentId: string) => {
    setActiveAgentId(agentId);
    
    // Check if there is an empty active session. If yes, we reuse it for the new agent.
    if (activeSession && activeSession.messages.length === 0) {
      const updated = sessions.map(s => s.id === activeSession.id ? { ...s, agentId } : s);
      saveSessions(updated);
    } else {
      // Create a fresh session for this agent
      handleNewSession(agentId);
    }
  };

  // Start Fresh Chat Session
  const handleNewSession = (agentId: string = activeAgentId) => {
    const targetAgent = agents.find(a => a.id === agentId) || activeAgent;
    const newSession: ChatSession = {
      id: `session-${Date.now()}`,
      agentId: agentId,
      title: `Prompt with ${targetAgent.name}`,
      messages: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      temperature: targetAgent.temperature,
      topP: targetAgent.topP,
      model: activeModel,
    };

    const updated = [newSession, ...sessions];
    saveSessions(updated);
    setActiveSessionId(newSession.id);
    setActiveAgentId(agentId);
    setTemperature(targetAgent.temperature);
    setTopP(targetAgent.topP);
    setSystemInstructionOverride('');
  };

  // Switch Active Session
  const handleSelectSession = (sessionId: string) => {
    const session = sessions.find(s => s.id === sessionId);
    if (session) {
      setActiveSessionId(sessionId);
      setActiveAgentId(session.agentId);
      setActiveModel(session.model);
      setTemperature(session.temperature);
      setTopP(session.topP);
    }
  };

  // Delete a Chat Session
  const handleDeleteSession = (sessionId: string) => {
    const updated = sessions.filter(s => s.id !== sessionId);
    saveSessions(updated);

    if (activeSessionId === sessionId) {
      if (updated.length > 0) {
        handleSelectSession(updated[0].id);
      } else {
        setActiveSessionId(null);
      }
    }
  };

  // Clear all Saved History
  const handleClearHistory = () => {
    if (window.confirm('Are you sure you want to permanently delete all chat history?')) {
      saveSessions([]);
      setActiveSessionId(null);
    }
  };

  // Reset/Clear active thread messages
  const handleResetChat = () => {
    if (activeSessionId) {
      const updated = sessions.map(s => {
        if (s.id === activeSessionId) {
          return {
            ...s,
            messages: [],
            updatedAt: new Date().toISOString(),
          };
        }
        return s;
      });
      saveSessions(updated);
    }
  };

  // Send Prompt Message Flow (SSE Stream Processing)
  const handleSendMessage = async (text: string) => {
    if (isGenerating) return;

    let currentSessionId = activeSessionId;
    let currentSessionList = [...sessions];
    let sessionToUpdate = activeSession;

    // 1. Create a session automatically if none is active or selected
    if (!currentSessionId || !sessionToUpdate) {
      const newSessionId = `session-${Date.now()}`;
      const newSession: ChatSession = {
        id: newSessionId,
        agentId: activeAgentId,
        title: text.length > 30 ? text.substring(0, 30) + '...' : text,
        messages: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        temperature: temperature,
        topP: topP,
        model: activeModel,
      };
      currentSessionList = [newSession, ...sessions];
      currentSessionId = newSessionId;
      sessionToUpdate = newSession;
      setActiveSessionId(newSessionId);
    }

    const userMessage: Message = {
      id: `msg-${Date.now()}-user`,
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const modelMessageId = `msg-${Date.now()}-model`;
    const modelMessagePlaceholder: Message = {
      id: modelMessageId,
      role: 'model',
      content: '',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      modelUsed: activeModel,
    };

    // Update session state with User Message and Empty Model message placeholder
    const updatedMessages = [...sessionToUpdate.messages, userMessage];
    
    // Auto-update session title if it was a default title
    const defaultTitlePrefix = 'Prompt with ';
    const currentTitle = sessionToUpdate.title;
    const isDefaultTitle = currentTitle.startsWith(defaultTitlePrefix) || currentTitle === 'New Chat Session';
    const newTitle = isDefaultTitle 
      ? (text.length > 35 ? text.substring(0, 35) + '...' : text)
      : currentTitle;

    const modifiedSession: ChatSession = {
      ...sessionToUpdate,
      title: newTitle,
      messages: [...updatedMessages, modelMessagePlaceholder],
      updatedAt: new Date().toISOString(),
      model: activeModel,
      temperature,
      topP,
    };

    const nextSessions = currentSessionList.map(s => s.id === currentSessionId ? modifiedSession : s);
    saveSessions(nextSessions);
    setIsGenerating(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: updatedMessages, // Send full conversational history
          model: activeModel,
          systemInstruction: systemInstructionOverride || activeAgent.systemInstruction,
          temperature,
          topP,
          stream: true,
        }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || `HTTP ${response.status}: Failed to generate`);
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let currentReply = '';
      let finalDurationMs = 0;

      if (reader) {
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value, { stream: true });
          const lines = chunk.split('\n');

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const jsonStr = line.slice(6).trim();
              if (!jsonStr) continue;

              try {
                const payload = JSON.parse(jsonStr);
                if (payload.text) {
                  currentReply += payload.text;
                  
                  // Update current streaming content in local state live!
                  setSessions(prev =>
                    prev.map(s => {
                      if (s.id === currentSessionId) {
                        return {
                          ...s,
                          messages: s.messages.map(m =>
                            m.id === modelMessageId ? { ...m, content: currentReply } : m
                          ),
                        };
                      }
                      return s;
                    })
                  );
                }

                if (payload.done) {
                  finalDurationMs = payload.durationMs || 0;
                }

                if (payload.error) {
                  throw new Error(payload.error);
                }
              } catch (e) {
                // Ignore parsing errors for intermediate partial packets
              }
            }
          }
        }
      }

      // Live Stream Completed successfully: Save final text and state details
      setSessions(prev => {
        const finalized = prev.map(s => {
          if (s.id === currentSessionId) {
            return {
              ...s,
              messages: s.messages.map(m =>
                m.id === modelMessageId ? { ...m, content: currentReply, durationMs: finalDurationMs } : m
              ),
              updatedAt: new Date().toISOString(),
            };
          }
          return s;
        });
        localStorage.setItem(STORAGE_KEYS.SESSIONS, JSON.stringify(finalized));
        return finalized;
      });

    } catch (err: any) {
      console.error('Chat error:', err);
      // Inject error block in the placeholder
      setSessions(prev => {
        const errorFinalized = prev.map(s => {
          if (s.id === currentSessionId) {
            return {
              ...s,
              messages: s.messages.map(m =>
                m.id === modelMessageId
                  ? { ...m, content: `⚠️ **Studio API Connection Error**\n\n${err.message || 'The server failed to respond.'}` }
                  : m
              ),
            };
          }
          return s;
        });
        localStorage.setItem(STORAGE_KEYS.SESSIONS, JSON.stringify(errorFinalized));
        return errorFinalized;
      });
    } finally {
      setIsGenerating(false);
    }
  };

  // --- Live Raw API Payload Reconstructor ---
  const activePromptHistory = activeSession ? activeSession.messages : [];
  const rawPayload = {
    model: activeModel,
    contents: activePromptHistory.map(m => ({
      role: m.role === 'user' ? 'user' : 'model',
      parts: [{ text: m.content }],
    })),
    config: {
      systemInstruction: systemInstructionOverride || activeAgent.systemInstruction,
      temperature,
      topP,
    },
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  };

  return (
    <div className="flex h-screen bg-slate-950 text-slate-100 overflow-hidden font-sans select-none antialiased">
      {/* 1. Left Navigation Sidebar */}
      <Sidebar
        agents={agents}
        activeAgentId={activeAgentId}
        onSelectAgent={handleSelectAgent}
        onCreateAgent={handleCreateAgent}
        sessions={sessions}
        activeSessionId={activeSessionId}
        onSelectSession={handleSelectSession}
        onNewSession={() => handleNewSession()}
        onDeleteSession={handleDeleteSession}
        onClearHistory={handleClearHistory}
      />

      {/* 2. Main Chat Area Frame */}
      <div className="flex-1 flex flex-col h-full overflow-hidden border-r border-slate-800/80">
        <Header
          activeAgent={activeAgent}
          activeModel={activeModel}
          temperature={temperature}
          messageCount={activeSession ? activeSession.messages.length : 0}
          onResetChat={handleResetChat}
          isGenerating={isGenerating}
          apiKeyStatus={apiKeyStatus}
        />
        <ChatWorkspace
          activeAgent={activeAgent}
          activeModel={activeModel}
          messages={activeSession ? activeSession.messages : []}
          isGenerating={isGenerating}
          onSendMessage={handleSendMessage}
          apiKeyStatus={apiKeyStatus}
        />
      </div>

      {/* 3. Right Advanced Controls Dashboard */}
      <PlaygroundPanel
        activeModel={activeModel}
        onModelChange={setActiveModel}
        temperature={temperature}
        onTemperatureChange={setTemperature}
        topP={topP}
        onTopPChange={setTopP}
        activeAgent={activeAgent}
        systemInstructionOverride={systemInstructionOverride}
        onSystemInstructionOverride={setSystemInstructionOverride}
        rawPayload={rawPayload}
      />
    </div>
  );
}
