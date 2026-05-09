import React, { createContext, useContext, useState, ReactNode } from 'react';

interface CopilotContextType {
  agentStatus: 'idle' | 'analyzing' | 'deciding' | 'rendering';
  agentInsights: string[];
  setAgentStatus: (status: 'idle' | 'analyzing' | 'deciding' | 'rendering') => void;
  addInsight: (insight: string) => void;
  clearInsights: () => void;
}

const CopilotContext = createContext<CopilotContextType | undefined>(undefined);

export function CopilotProvider({ children }: { children: ReactNode }) {
  const [agentStatus, setAgentStatus] = useState<'idle' | 'analyzing' | 'deciding' | 'rendering'>('idle');
  const [agentInsights, setAgentInsights] = useState<string[]>([]);

  const addInsight = (insight: string) => {
    setAgentInsights((prev) => [...prev, insight]);
  };

  const clearInsights = () => setAgentInsights([]);

  return (
    <CopilotContext.Provider value={{ agentStatus, agentInsights, setAgentStatus, addInsight, clearInsights }}>
      {children}
    </CopilotContext.Provider>
  );
}

export function useCopilot() {
  const context = useContext(CopilotContext);
  if (context === undefined) {
    throw new Error('useCopilot must be used within a CopilotProvider');
  }
  return context;
}
