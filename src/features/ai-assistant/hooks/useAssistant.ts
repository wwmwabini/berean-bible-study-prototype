import { useEffect, useState } from 'react';
import { assistantService } from '../services/assistantService';
import { AIAgent } from '../types';

export function useAssistant() {
  const [agents, setAgents] = useState<AIAgent[]>(() =>
    assistantService.loadAgents()
  );

  useEffect(() => {
    assistantService.saveAgents(agents);
  }, [agents]);

  const saveAgent = (
    input: Omit<AIAgent, 'id' | 'updatedAt'> & { id?: string }
  ) => {
    const now = new Date().toISOString();
    setAgents((prev) => {
      if (input.id && prev.some((a) => a.id === input.id)) {
        return prev.map((a) =>
          a.id === input.id ? { ...a, ...input, id: a.id, updatedAt: now } : a
        );
      }
      const created: AIAgent = {
        ...input,
        id: `agent-${Date.now()}`,
        updatedAt: now,
      };
      return [created, ...prev];
    });
  };

  const updateAgent = (id: string, patch: Partial<AIAgent>) => {
    const now = new Date().toISOString();
    setAgents((prev) =>
      prev.map((a) => (a.id === id ? { ...a, ...patch, updatedAt: now } : a))
    );
  };

  const deleteAgent = (id: string) => {
    setAgents((prev) => prev.filter((a) => a.id !== id));
  };

  return {
    agents,
    saveAgent,
    updateAgent,
    deleteAgent,
  };
}
