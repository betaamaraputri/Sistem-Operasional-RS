import React from 'react';
import { AgentType } from '../types';
import { 
  BuildingOfficeIcon, 
  UserGroupIcon, 
  CalendarDaysIcon, 
  ClipboardDocumentListIcon, 
  CurrencyDollarIcon 
} from '@heroicons/react/24/outline';

interface AgentStatusProps {
  activeAgent: AgentType | null;
  processing: boolean;
}

const agents = [
  { id: AgentType.PATIENT, name: 'Patient Management', icon: UserGroupIcon, desc: 'Admissions & Info' },
  { id: AgentType.SCHEDULING, name: 'Appointment Scheduling', icon: CalendarDaysIcon, desc: 'Bookings & Cancel' },
  { id: AgentType.RECORDS, name: 'Medical Records', icon: ClipboardDocumentListIcon, desc: 'History & Results' },
  { id: AgentType.BILLING, name: 'Billing & Insurance', icon: CurrencyDollarIcon, desc: 'Claims & Invoices' },
];

const AgentStatus: React.FC<AgentStatusProps> = ({ activeAgent, processing }) => {
  return (
    <div className="bg-white border-r border-slate-200 w-full md:w-80 flex-shrink-0 flex flex-col h-full">
      <div className="p-6 border-b border-slate-100 bg-slate-50">
        <div className="flex items-center space-x-3 mb-2">
          <div className="p-2 bg-blue-600 rounded-lg shadow-lg shadow-blue-200">
            <BuildingOfficeIcon className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="font-bold text-slate-800 text-sm tracking-wide uppercase">Orchestrator</h2>
            <p className="text-xs text-slate-500">Manage_Hospital_Operations</p>
          </div>
        </div>
        <p className="text-xs text-slate-500 mt-2 leading-relaxed">
          Sistem utama yang menganalisis permintaan Anda dan mendelegasikan tugas ke sub-agen spesialis.
        </p>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4 pl-2">Available Sub-Agents</h3>
        
        {agents.map((agent) => {
          const isActive = activeAgent === agent.id;
          const Icon = agent.icon;
          
          return (
            <div 
              key={agent.id}
              className={`
                relative p-4 rounded-xl border transition-all duration-300
                ${isActive 
                  ? 'bg-blue-50 border-blue-200 shadow-md translate-x-1' 
                  : 'bg-white border-slate-100 text-slate-400 hover:border-slate-200'
                }
              `}
            >
              {isActive && processing && (
                <div className="absolute right-3 top-3">
                  <span className="relative flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-blue-500"></span>
                  </span>
                </div>
              )}
              
              <div className="flex items-start space-x-3">
                <Icon className={`w-6 h-6 ${isActive ? 'text-blue-600' : 'text-slate-400'}`} />
                <div>
                  <h4 className={`text-sm font-semibold ${isActive ? 'text-blue-900' : 'text-slate-500'}`}>
                    {agent.name}
                  </h4>
                  <p className="text-xs mt-1 opacity-80">
                    {agent.desc}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      
      <div className="p-4 border-t border-slate-100 bg-slate-50 text-center">
        <p className="text-[10px] text-slate-400">Powered by Gemini 2.5 Flash</p>
      </div>
    </div>
  );
};

export default AgentStatus;