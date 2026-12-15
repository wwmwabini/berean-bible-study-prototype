import React from 'react';
import { Edit3, KeyRound, Pause, Play, Trash2, Wrench } from 'lucide-react';
import { AIAgent, AgentStatus, AVAILABLE_AGENT_TOOLS } from '../types';

interface AgentCardProps {
  agent: AIAgent;
  onEdit: (agent: AIAgent) => void;
  onToggleStatus: (agent: AIAgent) => void;
  onDelete: (id: string) => void;
}

const STATUS_LABEL: Record<AgentStatus, string> = {
  active: 'Active',
  paused: 'Paused',
  draft: 'Draft',
};

export const AgentCard: React.FC<AgentCardProps> = ({
  agent,
  onEdit,
  onToggleStatus,
  onDelete,
}) => {
  const toolNames = agent.tools
    .map((id) => AVAILABLE_AGENT_TOOLS.find((t) => t.id === id)?.name)
    .filter(Boolean) as string[];

  const hasKey = agent.openrouterKey.trim().length > 0;

  return (
    <article className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between gap-4">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
          <span
            className={`font-medium ${
              agent.status === 'active'
                ? 'text-emerald-700 dark:text-emerald-400'
                : agent.status === 'paused'
                ? 'text-amber-700 dark:text-amber-400'
                : 'text-indigo-700 dark:text-indigo-400'
            }`}
          >
            {STATUS_LABEL[agent.status]}
          </span>
          <span aria-hidden="true">·</span>
          <span className="truncate max-w-[180px]">{agent.model}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-tabular">Temp {agent.temperature.toFixed(1)}</span>
        </div>

        <div>
          <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100 leading-snug">
            {agent.name}
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mt-1.5 line-clamp-3">
            {agent.whatItDoes}
          </p>
        </div>

        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1.5 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-start gap-2">
            <Wrench className="w-3.5 h-3.5 mt-0.5 shrink-0 text-slate-400" />
            <span className="line-clamp-2">
              {toolNames.length > 0
                ? `${toolNames.length} tools: ${toolNames.join(', ')}`
                : 'No tools assigned'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <KeyRound className="w-3.5 h-3.5 shrink-0 text-slate-400" />
            <span>
              {hasKey ? 'OpenRouter key configured' : 'OpenRouter key not set'} ·{' '}
              <span className="font-mono-tabular">{agent.maxTokens} max tokens</span>
            </span>
          </div>
        </div>
      </div>

      <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => onEdit(agent)}
          className="min-h-[38px] px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1.5"
        >
          <Edit3 className="w-3.5 h-3.5" />
          <span>Configure</span>
        </button>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onToggleStatus(agent)}
            aria-label={agent.status === 'active' ? `Pause ${agent.name}` : `Activate ${agent.name}`}
            title={agent.status === 'active' ? 'Pause agent' : 'Activate agent'}
            className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            {agent.status === 'active' ? (
              <Pause className="w-4 h-4" />
            ) : (
              <Play className="w-4 h-4" />
            )}
          </button>
          <button
            type="button"
            onClick={() => onDelete(agent.id)}
            aria-label={`Delete ${agent.name}`}
            className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </article>
  );
};
