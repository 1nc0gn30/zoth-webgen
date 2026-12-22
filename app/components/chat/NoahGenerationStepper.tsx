import { useStore } from '@nanostores/react';
import { motion, AnimatePresence } from 'framer-motion';
import React, { useState, useEffect } from 'react';
import { buildLogAtom } from '~/lib/stores/buildLog';

interface NoahGenerationStepperProps {
  isStreaming: boolean;
  activeModel?: string;
}

export const NoahGenerationStepper: React.FC<NoahGenerationStepperProps> = ({
  isStreaming,
  activeModel = 'gemini-4-neon-high',
}) => {
  const [seconds, setSeconds] = useState(0);
  const logLines = useStore(buildLogAtom);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;

    if (isStreaming) {
      setSeconds(0);
      interval = setInterval(() => {
        setSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      setSeconds(0);
    }

    return () => clearInterval(interval);
  }, [isStreaming]);

  if (!isStreaming) {
    return null;
  }

  // Derive real progress from buildLogAtom instead of fake elapsed timers
  const fileCount = logLines.filter((l) => l.kind === 'file').length;
  const shellCount = logLines.filter((l) => l.kind === 'shell').length;
  const hasStart = logLines.some((l) => l.kind === 'start');
  const lastLine = logLines[logLines.length - 1];

  const STEPS = [
    { id: 1, label: 'Prompt Sent', done: true, active: logLines.length === 0, icon: 'i-ph:paper-plane-right' },
    {
      id: 2,
      label: fileCount > 0 ? `${fileCount} Files Written` : 'Generating Files',
      done: shellCount > 0 || hasStart,
      active: !shellCount && !hasStart && logLines.length > 0,
      icon: 'i-ph:code',
    },
    {
      id: 3,
      label: shellCount > 0 ? `${shellCount} Shell Steps` : 'Installing Deps',
      done: hasStart,
      active: shellCount > 0 && !hasStart,
      icon: 'i-ph:terminal',
    },
    {
      id: 4,
      label: hasStart ? 'Dev Server Started' : 'Preview Pending',
      done: hasStart,
      active: false,
      icon: 'i-ph:rocket-launch',
    },
  ];

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -4 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -4 }}
        className="w-full max-w-chat mx-auto mb-1 p-2.5 rounded-xl border border-white/10 bg-[#0B0F17]/95 backdrop-blur-md shadow-lg flex flex-col gap-1.5 font-mono text-xs select-none"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
            <span className="font-bold text-white text-[11px] truncate">
              {lastLine ? lastLine.message : 'Streaming response…'}
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-[10px] text-neutral-400 shrink-0">
            <span className="px-1.5 py-0.5 rounded border border-[#D4AF37]/30 bg-[#D4AF37]/10 text-[#D4AF37]">
              {activeModel}
            </span>
            <span className="font-bold text-emerald-400 tabular-nums">{seconds}s</span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
          {STEPS.map((step) => (
            <div
              key={step.id}
              className={`px-2 py-1 rounded-md border flex items-center gap-1.5 ${
                step.done
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                  : step.active
                    ? 'border-cyan-500/40 bg-cyan-500/10 text-cyan-200'
                    : 'border-white/5 bg-white/[0.02] text-neutral-500'
              }`}
            >
              <div className="text-xs shrink-0">
                {step.done ? (
                  <span className="i-ph:check-circle-fill text-emerald-400" />
                ) : step.active ? (
                  <span className="i-svg-spinners:90-ring-with-bg text-cyan-400" />
                ) : (
                  <span className={step.icon} />
                )}
              </div>
              <span className="text-[10px] font-medium leading-tight truncate">{step.label}</span>
            </div>
          ))}
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
