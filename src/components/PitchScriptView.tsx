import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { FILM_SCENES, formatTimecode } from '../data/filmData';

export const PitchScriptView: React.FC = () => {
  const [copied, setCopied] = useState(false);

  const fullScriptText = FILM_SCENES.map(
    (s) =>
      `SCENE ${s.number} — ${s.title.toUpperCase()} (${formatTimecode(s.startSec)}–${formatTimecode(s.endSec)})\n` +
      `Visuals: ${s.cameraDirection}\n` +
      `On-Screen Text: ${s.onScreenHeadlines.join(' / ')}\n` +
      `Voice-Over: "${s.voiceOver}"`
  ).join('\n\n');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(fullScriptText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked in restricted frame
    }
  };

  return (
    <section className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <h2 className="text-2xl sm:text-3xl font-semibold text-[#F4F1EA] tracking-tight">
            Documentary Screenplay & Stage Pitch Script
          </h2>
          <p className="text-sm text-[#A6A095] mt-1">
            IIT Bombay Student Innovation Hackathon · Synchronized 5-minute narration cue sheet.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-white/15 bg-white/[0.04] text-xs font-medium text-[#F4F1EA] hover:bg-white/[0.08] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              Script Copied
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5 text-[#E5A93C]" />
              Copy Full Script
            </>
          )}
        </button>
      </div>

      <div className="space-y-8">
        {FILM_SCENES.map((scene) => (
          <div key={scene.id} className="border-b border-white/10 pb-6 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-lg font-semibold text-[#F4F1EA]">
                {scene.number}. {scene.title}
              </h3>
              <span className="font-mono-tabular text-xs text-[#E5A93C]">
                {formatTimecode(scene.startSec)} – {formatTimecode(scene.endSec)}
              </span>
            </div>

            <p className="text-xs text-[#A6A095]">
              Direction: {scene.cameraDirection} · Lighting: {scene.lightingTone}
            </p>

            <blockquote className="font-editorial text-xl sm:text-2xl text-[#F4F1EA] leading-relaxed">
              “{scene.voiceOver}”
            </blockquote>

            <div className="text-xs text-[#C7C1B5]">
              <span className="text-[#8E887E]">On-Screen Typography:</span>{' '}
              {scene.onScreenHeadlines.join(' · ')}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
