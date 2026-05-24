'use client';

import React, { useState, useEffect, useRef, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import type { JournalEntry } from '@/types';
import { countWords } from '@/lib/utils';
import { saveJournalAction } from '@/app/(app)/actions';
import { cn } from '@/lib/utils';
import { Sparkles, Check, AlertCircle } from 'lucide-react';

interface JournalEditorProps {
  initialEntry: JournalEntry | null;
}

export default function JournalEditor({ initialEntry }: JournalEditorProps) {
  const router = useRouter();
  const [content, setContent] = useState(initialEntry?.content || '');
  const [wordCount, setWordCount] = useState(countWords(initialEntry?.content || ''));
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  
  const [isAiPending, startAiTransition] = useTransition();
  const [aiError, setAiError] = useState<string | null>(null);

  const isInitialMount = useRef(true);
  const debounceTimer = useRef<NodeJS.Timeout | null>(null);
  const statusTimer = useRef<NodeJS.Timeout | null>(null);

  // Sync content state on mount or server data refresh
  useEffect(() => {
    if (initialEntry) {
      if (initialEntry.content !== content && isInitialMount.current) {
        setContent(initialEntry.content);
        setWordCount(countWords(initialEntry.content));
      }
    }
    isInitialMount.current = false;
  }, [initialEntry]);

  // Handle auto-save trigger on input change
  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setContent(val);
    setWordCount(countWords(val));

    // Clear active timers
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    if (statusTimer.current) clearTimeout(statusTimer.current);

    setSaveStatus('saving');

    // Debounce database write for 1500ms
    debounceTimer.current = setTimeout(async () => {
      const res = await saveJournalAction(val);
      if (res.success) {
        setSaveStatus('saved');
        statusTimer.current = setTimeout(() => {
          setSaveStatus('idle');
        }, 1500);
      } else {
        setSaveStatus('error');
      }
    }, 1500);
  };

  // Clean up timers on component destroy
  useEffect(() => {
    return () => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
      if (statusTimer.current) clearTimeout(statusTimer.current);
    };
  }, []);

  const handleGetInsight = () => {
    if (wordCount < 20) return;
    setAiError(null);
    startAiTransition(async () => {
      try {
        const todayStr = new Date().toISOString().slice(0, 10);
        const res = await fetch('/api/ai/journal-insight', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ entry_date: todayStr }),
        });
        const data = await res.json();

        if (res.status === 429) {
          setAiError('Daily AI limit reached. Resets tomorrow.');
        } else if (!res.ok || data.error) {
          setAiError(data.error?.message || 'Failed to generate AI reflection.');
        } else {
          router.refresh();
        }
      } catch (err) {
        setAiError('A network error occurred. Please try again.');
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Textarea Entry Canvas */}
      <div className="border border-slate-200 p-6 rounded-[6px] bg-white space-y-4 relative">
        <textarea
          value={content}
          onChange={handleContentChange}
          placeholder="Write anything..."
          className="w-full min-h-[300px] border-0 outline-none focus:outline-none focus:ring-0 text-[15px] leading-relaxed text-slate-900 placeholder-slate-350 resize-none bg-white p-0"
          aria-label="Journal entry content"
        />

        {/* Footer info panel */}
        <div className="flex items-center justify-between border-t border-slate-100 pt-4 shrink-0">
          <div className="text-[12px] font-medium min-h-5 flex items-center">
            {saveStatus === 'saving' && (
              <span className="text-slate-400">Saving...</span>
            )}
            {saveStatus === 'saved' && (
              <span className="text-slate-400 flex items-center">
                <Check className="w-3.5 h-3.5 text-slate-450 mr-1" />
                Saved
              </span>
            )}
            {saveStatus === 'error' && (
              <span className="text-red-655 flex items-center">
                <AlertCircle className="w-3.5 h-3.5 mr-1" />
                Autosave failed
              </span>
            )}
          </div>

          <div className="text-[12px] font-medium text-slate-405 tabular-nums">
            {wordCount} {wordCount === 1 ? 'word' : 'words'}
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="space-y-3">
        {aiError && (
          <p className="text-[12px] text-red-650 font-medium bg-red-50 p-2.5 rounded-[4px] border border-red-100">
            {aiError}
          </p>
        )}

        <button
          onClick={handleGetInsight}
          disabled={wordCount < 20 || isAiPending}
          className="inline-flex items-center justify-center h-9 px-4 border border-indigo-500 hover:bg-indigo-55 text-indigo-500 text-[13px] font-medium rounded-[6px] transition-colors focus:outline-none focus:ring-1 focus:ring-indigo-500 disabled:opacity-45 disabled:pointer-events-none cursor-pointer bg-white"
        >
          <Sparkles className="w-3.5 h-3.5 mr-1.5 shrink-0" />
          {isAiPending ? 'Analyzing...' : 'Get AI insight'}
        </button>
      </div>

      {/* AI Insight Presentation Card */}
      {initialEntry?.ai_reflection && (
        <div className="border border-slate-200 p-5 rounded-[6px] bg-white space-y-3 animate-fade-in">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <span className="text-[13px] font-medium text-slate-900 uppercase tracking-wide flex items-center">
              <Sparkles className="w-4 h-4 text-indigo-500 mr-2" />
              AI Insight
            </span>
            {initialEntry.mood && (
              <span
                className={cn(
                  "px-2 py-0.5 text-[10px] font-medium rounded-[4px] uppercase tracking-wider",
                  initialEntry.mood === 'positive' && "text-emerald-600 bg-emerald-50",
                  initialEntry.mood === 'neutral' && "text-slate-500 bg-slate-50",
                  initialEntry.mood === 'negative' && "text-amber-600 bg-amber-50"
                )}
              >
                Mood: {initialEntry.mood}
              </span>
            )}
          </div>
          
          <div className="text-[13px] text-slate-650 leading-relaxed space-y-2 whitespace-pre-line font-normal">
            {initialEntry.ai_reflection}
          </div>
        </div>
      )}
    </div>
  );
}
