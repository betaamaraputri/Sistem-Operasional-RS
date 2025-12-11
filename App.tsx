import React, { useState, useEffect, useRef } from 'react';
import { PaperAirplaneIcon } from '@heroicons/react/24/solid';
import { initializeChat, sendMessageToAgent, MessageResponse } from './services/geminiService';
import { ChatMessage, Role, AgentType, ProcessingState } from './types';
import AgentStatus from './components/AgentStatus';
import MessageBubble from './components/MessageBubble';
import { allTools } from './services/tools';

const App: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [processingState, setProcessingState] = useState<ProcessingState>('idle');
  const [activeAgent, setActiveAgent] = useState<AgentType | null>(AgentType.ORCHESTRATOR);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Initialize Chat on mount
  useEffect(() => {
    initializeChat();
    
    // Add initial welcome message
    setMessages([
      {
        id: 'welcome',
        role: Role.MODEL,
        text: "Halo, saya adalah Asisten Operasi Rumah Sakit Anda. Saya dapat membantu mengelola pasien, jadwal janji temu, rekam medis, atau penagihan. Apa yang bisa saya bantu hari ini?",
        timestamp: new Date(),
        relatedAgent: AgentType.ORCHESTRATOR
      }
    ]);
  }, []);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, processingState]);

  // Focus input on idle
  useEffect(() => {
    if (processingState === 'idle') {
      inputRef.current?.focus();
    }
  }, [processingState]);

  const handleSendMessage = async () => {
    if (!inputValue.trim() || processingState !== 'idle') return;

    const userText = inputValue;
    setInputValue('');
    setProcessingState('thinking');
    
    // Add User Message
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: Role.USER,
      text: userText,
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, userMsg]);

    try {
      // Simulate orchestration delay for visual effect
      setTimeout(() => setProcessingState('routing'), 500);

      const response: MessageResponse = await sendMessageToAgent(userText);

      // Determine active agent based on tool usage
      let currentAgent = AgentType.ORCHESTRATOR;
      if (response.toolUsed) {
        if (response.toolUsed === 'Patient_Management') currentAgent = AgentType.PATIENT;
        if (response.toolUsed === 'Appointment_Scheduling') currentAgent = AgentType.SCHEDULING;
        if (response.toolUsed === 'Medical_Records') currentAgent = AgentType.RECORDS;
        if (response.toolUsed === 'Billing_and_Insurance') currentAgent = AgentType.BILLING;
      }
      
      setActiveAgent(currentAgent);
      setProcessingState('executing');

      // Small artificial delay to show the agent switching in UI
      await new Promise(r => setTimeout(r, 800));

      setProcessingState('responding');

      const botMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: Role.MODEL,
        text: response.text,
        timestamp: new Date(),
        relatedAgent: currentAgent,
        isToolOutput: !!response.toolUsed
      };

      setMessages(prev => [...prev, botMsg]);
    } catch (error) {
      console.error("Error sending message:", error);
      // Error message
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: Role.SYSTEM,
        text: "Maaf, terjadi kesalahan koneksi. Silakan coba lagi.",
        timestamp: new Date(),
      }]);
    } finally {
      setProcessingState('idle');
      // Reset active agent to orchestrator after a delay if desired, 
      // but keeping it highlights the last context.
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="flex h-screen bg-slate-100 overflow-hidden font-sans">
      {/* Sidebar / Agent Visualization */}
      <div className="hidden md:flex h-full shadow-xl z-10">
        <AgentStatus activeAgent={activeAgent} processing={processingState !== 'idle'} />
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col h-full relative">
        {/* Header */}
        <header className="bg-white h-16 border-b border-slate-200 flex items-center px-6 justify-between flex-shrink-0">
          <div>
            <h1 className="text-lg font-bold text-slate-800">Hospital Operations Center</h1>
            <p className="text-xs text-slate-500 flex items-center gap-1">
              <span className="w-2 h-2 bg-green-500 rounded-full inline-block"></span>
              System Online
            </p>
          </div>
          {/* Mobile indicator for active agent could go here */}
          <div className="md:hidden text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-1 rounded">
             {activeAgent?.replace('_', ' ')}
          </div>
        </header>

        {/* Chat Scroll Area */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-2 bg-slate-100 scrollbar-hide">
          <div className="max-w-3xl mx-auto w-full">
            {messages.map((msg) => (
              <MessageBubble key={msg.id} message={msg} />
            ))}
            
            {/* Loading Indicator */}
            {processingState !== 'idle' && (
              <div className="flex justify-start mb-6 animate-pulse">
                <div className="bg-slate-200 text-slate-500 text-xs px-4 py-2 rounded-full flex items-center gap-2">
                  <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0s'}}></div>
                  <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s'}}></div>
                  <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s'}}></div>
                  <span className="ml-1 font-medium">
                    {processingState === 'routing' ? 'Routing Request...' : 
                     processingState === 'executing' ? 'Agent Working...' : 
                     'Thinking...'}
                  </span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input Area */}
        <div className="bg-white p-4 border-t border-slate-200 flex-shrink-0">
          <div className="max-w-3xl mx-auto w-full relative">
            <input
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Jadwalkan janji temu, cek rekam medis, atau tanya tagihan..."
              disabled={processingState !== 'idle'}
              className="w-full pl-6 pr-14 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all shadow-sm text-slate-800 placeholder-slate-400 disabled:opacity-50"
            />
            <button
              onClick={handleSendMessage}
              disabled={!inputValue.trim() || processingState !== 'idle'}
              className="absolute right-2 top-1/2 transform -translate-y-1/2 p-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors"
            >
              <PaperAirplaneIcon className="w-5 h-5" />
            </button>
          </div>
          <div className="text-center mt-2">
             <p className="text-[10px] text-slate-400">
               AI dapat membuat kesalahan. Harap verifikasi informasi medis penting.
             </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;