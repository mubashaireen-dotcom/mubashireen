import React, { useState } from 'react';
import { Mic, Play, Volume2 } from 'lucide-react';
import { FILM_SCENES, FilmScene, formatTimecode } from '../data/filmData';

interface StoryboardViewProps {
  currentSceneId: string;
  studioAudioMap: Record<string, string>;
  onJumpToScene: (scene: FilmScene) => void;
  onGenerateStudioVoice: (scene: FilmScene) => Promise<void>;
}

export const StoryboardView: React.FC<StoryboardViewProps> = ({
  currentSceneId,
  studioAudioMap,
  onJumpToScene,
  onGenerateStudioVoice,
}) => {
  const [loadingSceneId, setLoadingSceneId] = useState<string | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const handleGenerate = async (scene: FilmScene) => {
    setLoadingSceneId(scene.id);
    try {
      await onGenerateStudioVoice(scene);
    } finally {
      setLoadingSceneId(null);
    }
  };

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <h2 className="text-2xl sm:text-3xl font-semibold text-[#F4F1EA] tracking-tight">
            Seven-Scene Production Storyboard
          </h2>
          <p className="text-sm text-[#A6A095] mt-1">
            5:00 widescreen innovation film structure · Jump directly to any chapter or synthesize Studio AI narration.
          </p>
        </div>
        <div className="text-xs font-mono-tabular text-[#C7C1B5]">
          7 Chapters · 05:00 Total Runtime · 16:9 HD
        </div>
      </div>

      <div className="space-y-4">
        {FILM_SCENES.map((scene) => {
          const isActive = scene.id === currentSceneId;
          const hasStudioAudio = Boolean(studioAudioMap[scene.id]);
          const isGenerating = loadingSceneId === scene.id;
          const imgBroken = failedImages[scene.primaryImage];

          return (
            <article
              key={scene.id}
              className={`grid grid-cols-1 lg:grid-cols-12 gap-5 rounded-xl border p-4 sm:p-5 transition-colors ${
                isActive
                  ? 'bg-[#14171D] border-[#E5A93C]/50'
                  : 'bg-[#101216] border-white/10 hover:border-white/20'
              }`}
            >
              {/* 16:9 Thumbnail Plate */}
              <div className="lg:col-span-4">
                <div className="relative aspect-video rounded-lg overflow-hidden bg-[#07080A] border border-white/10">
                  {!imgBroken ? (
                    <img
                      src={scene.primaryImage}
                      alt={scene.title}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({
                          ...prev,
                          [scene.primaryImage]: true,
                        }))
                      }
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs text-[#A6A095]">
                      {scene.title}
                    </div>
                  )}
                </div>
              </div>

              {/* Editorial Scene Details */}
              <div className="lg:col-span-8 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs text-[#A6A095]">
                      <span className="font-mono-tabular text-[#E5A93C] font-medium">
                        Scene {scene.number}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">
                        {formatTimecode(scene.startSec)} – {formatTimecode(scene.endSec)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{scene.endSec - scene.startSec}s</span>
                    </div>
                    {hasStudioAudio && (
                      <span className="flex items-center gap-1 text-xs text-emerald-400">
                        <Volume2 className="w-3.5 h-3.5" />
                        Studio WAV Ready
                      </span>
                    )}
                  </div>

                  <h3 className="text-lg sm:text-xl font-semibold text-[#F4F1EA]">
                    {scene.title} — {scene.subtitle}
                  </h3>

                  <p className="text-sm text-[#D6D0C4] leading-relaxed">
                    “{scene.voiceOver}”
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-xs text-[#A6A095]">
                    <div>
                      <span className="text-[#E4DFD5] font-medium">Camera:</span> {scene.cameraDirection}
                    </div>
                    <div>
                      <span className="text-[#E4DFD5] font-medium">Lighting:</span> {scene.lightingTone}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => onJumpToScene(scene)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#E5A93C] text-[#090A0C] text-xs font-semibold hover:bg-[#ebb754] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    Play From Scene {scene.number}
                  </button>

                  <button
                    type="button"
                    disabled={isGenerating}
                    onClick={() => void handleGenerate(scene)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-white/15 bg-white/[0.04] text-[#F4F1EA] text-xs font-medium hover:bg-white/[0.08] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Mic className="w-3.5 h-3.5 text-[#E5A93C]" />
                    {isGenerating
                      ? 'Synthesizing Studio Voice...'
                      : hasStudioAudio
                        ? 'Regenerate Studio Voice'
                        : 'Generate Studio AI Voice'}
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};
