import React, { useState } from 'react';
import {
  Bot,
  ChevronRight,
  Eye,
  EyeOff,
  LayoutGrid,
  List,
  Plus,
  Search,
  X,
} from 'lucide-react';
import { ApplicationLayout } from '../../../layouts/ApplicationLayout';
import { ViewLayoutMode } from '../../../types';
import { AgentCard } from '../components/AgentCard';
import { useAssistant } from '../hooks/useAssistant';
import {
  AIAgent,
  AgentStatus,
  AVAILABLE_AGENT_TOOLS,
  OPENROUTER_MODEL_SUGGESTIONS,
} from '../types';

type AgentFilter = 'all' | AgentStatus;

const STATUS_LABEL: Record<AgentStatus, string> = {
  active: 'Active',
  paused: 'Paused',
  draft: 'Draft',
};

export const AiAssistantPage: React.FC = () => {
  const { agents, saveAgent, updateAgent, deleteAgent } = useAssistant();
  const [filter, setFilter] = useState<AgentFilter>('all');
  const [viewMode, setViewMode] = useState<ViewLayoutMode>('grid');
  const [searchQuery, setSearchQuery] = useState('');

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editing, setEditing] = useState<AIAgent | null>(null);
  const [name, setName] = useState('');
  const [whatItDoes, setWhatItDoes] = useState('');
  const [systemPrompt, setSystemPrompt] = useState('');
  const [model, setModel] = useState(OPENROUTER_MODEL_SUGGESTIONS[0]);
  const [openrouterKey, setOpenrouterKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [temperature, setTemperature] = useState(0.4);
  const [maxTokens, setMaxTokens] = useState(2048);
  const [tools, setTools] = useState<string[]>([]);
  const [status, setStatus] = useState<AgentStatus>('active');

  const openNew = () => {
    setEditing(null);
    setName('');
    setWhatItDoes('');
    setSystemPrompt('');
    setModel(OPENROUTER_MODEL_SUGGESTIONS[0]);
    setOpenrouterKey('');
    setShowKey(false);
    setTemperature(0.4);
    setMaxTokens(2048);
    setTools(['bible_study_logs', 'research_questions']);
    setStatus('active');
    setIsModalOpen(true);
  };

  const openEdit = (agent: AIAgent) => {
    setEditing(agent);
    setName(agent.name);
    setWhatItDoes(agent.whatItDoes);
    setSystemPrompt(agent.systemPrompt);
    setModel(agent.model);
    setOpenrouterKey(agent.openrouterKey);
    setShowKey(false);
    setTemperature(agent.temperature);
    setMaxTokens(agent.maxTokens);
    setTools(agent.tools);
    setStatus(agent.status);
    setIsModalOpen(true);
  };

  const toggleTool = (toolId: string) => {
    setTools((prev) =>
      prev.includes(toolId) ? prev.filter((id) => id !== toolId) : [...prev, toolId]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !whatItDoes.trim()) return;

    saveAgent({
      id: editing?.id,
      name: name.trim(),
      whatItDoes: whatItDoes.trim(),
      systemPrompt: systemPrompt.trim(),
      model: model.trim() || OPENROUTER_MODEL_SUGGESTIONS[0],
      openrouterKey: openrouterKey.trim(),
      temperature,
      maxTokens: Number(maxTokens) || 2048,
      tools,
      status,
    });
    setIsModalOpen(false);
  };

  const handleToggleStatus = (agent: AIAgent) => {
    updateAgent(agent.id, {
      status: agent.status === 'active' ? 'paused' : 'active',
    });
  };

  const counts = {
    all: agents.length,
    active: agents.filter((a) => a.status === 'active').length,
    paused: agents.filter((a) => a.status === 'paused').length,
    draft: agents.filter((a) => a.status === 'draft').length,
  };

  const filtered = agents.filter((a) => {
    if (filter !== 'all' && a.status !== filter) return false;
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      a.name.toLowerCase().includes(q) ||
      a.whatItDoes.toLowerCase().includes(q) ||
      a.model.toLowerCase().includes(q) ||
      a.tools.some((t) => t.toLowerCase().includes(q))
    );
  });

  return (
    <ApplicationLayout
      title="AI Agents"
      subtitle="Create and configure custom agents with their role, allowed workspace tools, OpenRouter model/key, and temperature."
      action={
        <button
          type="button"
          onClick={openNew}
          className="min-h-[44px] px-4 py-2.5 rounded-xl bg-indigo-700 hover:bg-indigo-800 dark:bg-indigo-600 text-white text-sm font-medium inline-flex items-center gap-2 whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>Create Agent</span>
        </button>
      }
    >
      {/* Filters, Search & Grid/List Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-800/80 overflow-x-auto max-w-full">
          {(
            [
              { id: 'all', label: `All (${counts.all})` },
              { id: 'active', label: `Active (${counts.active})` },
              { id: 'paused', label: `Paused (${counts.paused})` },
              { id: 'draft', label: `Drafts (${counts.draft})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                filter === tab.id
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2.5">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search agents or tools..."
              className="w-full min-h-[44px] pl-10 pr-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-600"
            />
          </div>

          <div
            className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-800/80 shrink-0"
            role="group"
            aria-label="View layout"
          >
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-pressed={viewMode === 'grid'}
              aria-label="Grid view"
              className={`min-h-[36px] px-2.5 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors ${
                viewMode === 'grid'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Grid</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-pressed={viewMode === 'list'}
              aria-label="List view"
              className={`min-h-[36px] px-2.5 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors ${
                viewMode === 'list'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">List</span>
            </button>
          </div>
        </div>
      </div>

      {/* Agents Grid or List */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 text-center space-y-3">
          <Bot className="w-7 h-7 text-slate-400 mx-auto" />
          <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
            No agents match this filter
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            Create an agent to define its role, allowed workspace tools, OpenRouter model/key, and temperature.
          </p>
          <button
            type="button"
            onClick={openNew}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-indigo-700 text-white text-sm font-medium inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Create Agent</span>
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((agent) => (
            <AgentCard
              key={agent.id}
              agent={agent}
              onEdit={openEdit}
              onToggleStatus={handleToggleStatus}
              onDelete={deleteAgent}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
          {filtered.map((agent) => (
            <button
              key={agent.id}
              type="button"
              onClick={() => openEdit(agent)}
              className="w-full text-left px-4 sm:px-5 py-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors flex items-center justify-between gap-4 min-h-[68px]"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-500 dark:text-slate-400">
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
                  <span>{agent.model}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular">Temp {agent.temperature.toFixed(1)}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular">{agent.tools.length} tools</span>
                </div>
                <div className="font-display text-base font-semibold text-slate-900 dark:text-slate-100 truncate">
                  {agent.name}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  {agent.whatItDoes}
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0 text-xs font-medium text-indigo-700 dark:text-indigo-400">
                <span className="hidden sm:inline">Configure</span>
                <ChevronRight className="w-4 h-4" />
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Agent Builder / Configuration Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-slate-950/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="agent-builder-title"
        >
          <div className="w-full md:max-w-3xl bg-white dark:bg-slate-900 border-t md:border border-slate-200 dark:border-slate-800 rounded-t-3xl md:rounded-2xl shadow-2xl h-[92vh] md:h-auto md:max-h-[90vh] flex flex-col">
            <div className="md:hidden pt-3 pb-1 flex justify-center">
              <div className="w-10 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700" />
            </div>

            <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
              <div>
                <h2
                  id="agent-builder-title"
                  className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100"
                >
                  {editing ? `Configure ${editing.name}` : 'Create AI Agent'}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Define identity, allowed tools, OpenRouter credentials, and sampling parameters.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Close agent editor"
                className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-6">
              {/* Identity */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                    Agent name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Berean Study Research Agent"
                    className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                    Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as AgentStatus)}
                    className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  >
                    <option value="active">Active</option>
                    <option value="paused">Paused</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                  What this agent does
                </label>
                <textarea
                  rows={2}
                  required
                  value={whatItDoes}
                  onChange={(e) => setWhatItDoes(e.target.value)}
                  placeholder="Describe the agent's primary job and responsibilities..."
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                />
              </div>

              {/* OpenRouter Model, Key, Temperature, Max Tokens */}
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-4">
                <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  OpenRouter & Model Parameters
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                      OpenRouter model
                    </label>
                    <input
                      type="text"
                      list="openrouter-models"
                      value={model}
                      onChange={(e) => setModel(e.target.value)}
                      placeholder="e.g., anthropic/claude-3.7-sonnet"
                      className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    />
                    <datalist id="openrouter-models">
                      {OPENROUTER_MODEL_SUGGESTIONS.map((m) => (
                        <option key={m} value={m} />
                      ))}
                    </datalist>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                      OpenRouter API key (stored server-side in Django)
                    </label>
                    <div className="relative">
                      <input
                        type={showKey ? 'text' : 'password'}
                        value={openrouterKey}
                        onChange={(e) => setOpenrouterKey(e.target.value)}
                        placeholder="sk-or-v1-... or env key name"
                        className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 pl-3.5 pr-11 py-2 text-sm font-mono-tabular text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                      />
                      <button
                        type="button"
                        onClick={() => setShowKey((prev) => !prev)}
                        aria-label={showKey ? 'Hide key' : 'Show key'}
                        className="absolute right-1 top-1/2 -translate-y-1/2 min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                      >
                        {showKey ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                  <div>
                    <div className="flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-300 mb-2">
                      <label htmlFor="agent-temp">Temperature</label>
                      <span className="font-mono-tabular text-indigo-700 dark:text-indigo-400 font-semibold">
                        {temperature.toFixed(1)}
                      </span>
                    </div>
                    <input
                      id="agent-temp"
                      type="range"
                      min={0}
                      max={2}
                      step={0.1}
                      value={temperature}
                      onChange={(e) => setTemperature(parseFloat(e.target.value))}
                      className="w-full accent-indigo-700 dark:accent-indigo-500 cursor-pointer"
                    />
                    <div className="flex justify-between text-[11px] text-slate-400 mt-1">
                      <span>0.0 Precise</span>
                      <span>1.0 Balanced</span>
                      <span>2.0 Creative</span>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="agent-max-tokens"
                      className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
                    >
                      Max tokens
                    </label>
                    <input
                      id="agent-max-tokens"
                      type="number"
                      min={256}
                      max={32768}
                      step={128}
                      value={maxTokens}
                      onChange={(e) => setMaxTokens(parseInt(e.target.value, 10) || 2048)}
                      className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2 text-sm font-mono-tabular text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    />
                  </div>
                </div>
              </div>

              {/* Checklist of Tools */}
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Tool Access Checklist ({tools.length} selected)
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Select which app data and utilities this agent can access.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setTools(AVAILABLE_AGENT_TOOLS.map((t) => t.id))}
                      className="text-xs font-medium text-indigo-700 dark:text-indigo-400 hover:underline px-2 py-1"
                    >
                      Select all
                    </button>
                    <button
                      type="button"
                      onClick={() => setTools([])}
                      className="text-xs font-medium text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 px-2 py-1"
                    >
                      Clear
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {AVAILABLE_AGENT_TOOLS.map((tool) => {
                    const checked = tools.includes(tool.id);
                    return (
                      <label
                        key={tool.id}
                        className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-colors min-h-[56px] ${
                          checked
                            ? 'border-indigo-500 bg-indigo-50/60 dark:bg-indigo-950/30'
                            : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 hover:border-slate-300 dark:hover:border-slate-700'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleTool(tool.id)}
                          className="mt-0.5 w-4 h-4 rounded border-slate-300 text-indigo-700 focus:ring-indigo-600 shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                            {tool.name}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug mt-0.5">
                            {tool.description}
                          </div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* System Prompt */}
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                  System instructions
                </label>
                <textarea
                  rows={3}
                  value={systemPrompt}
                  onChange={(e) => setSystemPrompt(e.target.value)}
                  placeholder="Optional behavior rules, tone, and output structure..."
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm leading-relaxed text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                />
              </div>

              <div className="pt-2 pb-safe flex justify-end gap-3 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="min-h-[44px] px-4 py-2 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] px-5 py-2 rounded-xl bg-indigo-700 hover:bg-indigo-800 text-white text-sm font-medium"
                >
                  {editing ? 'Update Agent' : 'Create Agent'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </ApplicationLayout>
  );
};
