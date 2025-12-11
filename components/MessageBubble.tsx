import React from 'react';
import { ChatMessage, Role, AgentType } from '../types';
import { UserIcon, CpuChipIcon } from '@heroicons/react/24/solid';

interface MessageBubbleProps {
  message: ChatMessage;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isUser = message.role === Role.USER;

  // Function to format timestamp
  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const getAgentLabel = (agentType?: AgentType) => {
    switch (agentType) {
      case AgentType.PATIENT: return "Patient Mgmt";
      case AgentType.SCHEDULING: return "Scheduling";
      case AgentType.RECORDS: return "Medical Records";
      case AgentType.BILLING: return "Billing";
      default: return "Orchestrator";
    }
  };

  return (
    <div className={`flex w-full mb-6 ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`flex max-w-[85%] md:max-w-[75%] ${isUser ? 'flex-row-reverse' : 'flex-row'} items-start gap-3`}>
        
        {/* Avatar */}
        <div className={`
          flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center shadow-sm
          ${isUser ? 'bg-indigo-600' : 'bg-emerald-600'}
        `}>
          {isUser ? (
            <UserIcon className="w-5 h-5 text-white" />
          ) : (
            <CpuChipIcon className="w-5 h-5 text-white" />
          )}
        </div>

        {/* Bubble */}
        <div className="flex flex-col">
          {/* Metadata for AI messages */}
          {!isUser && (
             <div className="flex items-center space-x-2 mb-1 ml-1">
               <span className="text-xs font-semibold text-slate-500">
                 {getAgentLabel(message.relatedAgent)}
               </span>
               {message.relatedAgent && message.relatedAgent !== AgentType.ORCHESTRATOR && (
                 <span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-100 text-blue-700 font-medium">
                   Sub-Agent Active
                 </span>
               )}
             </div>
          )}

          <div className={`
            px-5 py-3.5 rounded-2xl text-sm leading-relaxed shadow-sm whitespace-pre-wrap
            ${isUser 
              ? 'bg-indigo-600 text-white rounded-tr-none' 
              : 'bg-white border border-slate-200 text-slate-700 rounded-tl-none'
            }
          `}>
            {message.text}
          </div>
          
          <div className={`mt-1 text-[10px] text-slate-400 ${isUser ? 'text-right mr-1' : 'ml-1'}`}>
            {formatTime(message.timestamp)}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;