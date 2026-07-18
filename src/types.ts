/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum GeminiModel {
  FLASH = 'gemini-3.5-flash',
  PRO = 'gemini-3.1-pro-preview',
}

export interface Agent {
  id: string;
  name: string;
  role: string;
  description: string;
  systemInstruction: string;
  temperature: number;
  topP: number;
  avatarColor: string; // Tailwind color class like bg-emerald-500
  initialMessage: string;
  isCustom?: boolean;
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: string;
  modelUsed?: string;
  durationMs?: number;
}

export interface ChatSession {
  id: string;
  agentId: string;
  title: string;
  messages: Message[];
  createdAt: string;
  updatedAt: string;
  temperature: number;
  topP: number;
  model: GeminiModel;
}

export interface StudioSettings {
  defaultModel: GeminiModel;
  temperature: number;
  topP: number;
  showRawPayload: boolean;
  activeTheme: 'dark' | 'light';
}
