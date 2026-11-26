import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Captions,
  Maximize2,
  Mic,
  Minimize2,
  Music,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CinemaStage } from './components/CinemaStage';
import { LiveSystemView } from './components/LiveSystemView';
import { PitchScriptView } from './components/PitchScriptView';
import { StoryboardView } from './components/StoryboardView';
import {
  FILM_SCENES,
  FILM_TOTAL_SECONDS,
  FilmScene,
  formatTimecode,
} from './data/filmData';
import { audioEngine } from './utils/audioEngine';

type ActiveTab = 'player' | 'storyboard' | 'system' | 'script';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('player');
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [playbackSpeed, setPlaybackSpeed] = useState<1 | 1.5 | 2>(1);
  const [showSubtitles, setShowSubtitles] = useState<boolean>(true);
  const [musicMuted, setMusicMuted] = useState<boolean>(false);
  const [voiceMuted, setVoiceMuted] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [studioAudioMap, setStudioAudioMap] = useState<Record<string, string>>({});
  const [ttsLoading, setTtsLoading] = useState<boolean>(false);
  const [ttsError, setTtsError] = useState<string | null>(null);

  const stageWrapperRef = useRef<HTMLDivElement | null>(null);
  const lastSpokenSceneRef = useRef<string | null>(null);

  const currentScene = useMemo(() => {
    return (
      FILM_SCENES.find(
        (s) => currentTime >= s.startSec && currentTime < s.endSec
      ) ?? FILM_SCENES[FILM_SCENES.length - 1]
    );
  }, [currentTime]);

  const currentSceneIndex = useMemo(
    () => FILM_SCENES.findIndex((s) => s.id === currentScene.id),
    [currentScene.id]
  );

  // Advance playback clock when playing
  useEffect(() => {
    if (!isPlaying) return;
    let lastTick = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      const dt = (now - lastTick) / 1000;
      lastTick = now;
      setCurrentTime((prev) => {
        const next = prev + dt * playbackSpeed;
        if (next >= FILM_TOTAL_SECONDS) {
          setIsPlaying(false);
          audioEngine.stopScore();
          audioEngine.stopVoice();
          lastSpokenSceneRef.current = null;
          return FILM_TOTAL_SECONDS;
        }
        return next;
      });
    }, 100);

    return () => window.clearInterval(timer);
  }, [isPlaying, playbackSpeed]);

  // Trigger scene mood & narration transitions while playing
  useEffect(() => {
    if (!isPlaying) return;
    audioEngine.updateMood(currentScene.musicMood);

    if (lastSpokenSceneRef.current !== currentScene.id) {
      lastSpokenSceneRef.current = currentScene.id;
      audioEngine.speakScene(
        currentScene.voiceOver,
        playbackSpeed,
        studioAudioMap[currentScene.id]
      );
    }
  }, [isPlaying, currentScene, playbackSpeed, studioAudioMap]);

  // Listen for browser fullscreen exit
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Cleanup audio on unmount
  useEffect(() => {
    return () => {
      audioEngine.stopScore();
      audioEngine.stopVoice();
    };
  }, []);

  const handleTogglePlay = useCallback(() => {
    if (isPlaying) {
      setIsPlaying(false);
      audioEngine.stopScore();
      audioEngine.stopVoice();
      lastSpokenSceneRef.current = null;
      return;
    }

    if (currentTime >= FILM_TOTAL_SECONDS - 0.5) {
      setCurrentTime(0);
    }
    const targetScene =
      currentTime >= FILM_TOTAL_SECONDS - 0.5 ? FILM_SCENES[0] : currentScene;

    audioEngine.startScore(targetScene.musicMood);
    lastSpokenSceneRef.current = targetScene.id;
    audioEngine.speakScene(
      targetScene.voiceOver,
      playbackSpeed,
      studioAudioMap[targetScene.id]
    );
    setIsPlaying(true);
  }, [isPlaying, currentTime, currentScene, playbackSpeed, studioAudioMap]);

  const handleSeek = (seconds: number) => {
    const clamped = Math.max(0, Math.min(FILM_TOTAL_SECONDS, seconds));
    setCurrentTime(clamped);
    const targetScene =
      FILM_SCENES.find((s) => clamped >= s.startSec && clamped < s.endSec) ??
      FILM_SCENES[0];
    if (isPlaying) {
      audioEngine.updateMood(targetScene.musicMood);
      lastSpokenSceneRef.current = targetScene.id;
      audioEngine.speakScene(
        targetScene.voiceOver,
        playbackSpeed,
        studioAudioMap[targetScene.id]
      );
    } else {
      lastSpokenSceneRef.current = null;
    }
  };

  const handleJumpToScene = (scene: FilmScene) => {
    setActiveTab('player');
    setCurrentTime(scene.startSec);
    audioEngine.startScore(scene.musicMood);
    lastSpokenSceneRef.current = scene.id;
    audioEngine.speakScene(
      scene.voiceOver,
      playbackSpeed,
      studioAudioMap[scene.id]
    );
    setIsPlaying(true);
  };

  const handlePrevScene = () => {
    const prevIdx = Math.max(0, currentSceneIndex - 1);
    handleSeek(FILM_SCENES[prevIdx].startSec);
  };

  const handleNextScene = () => {
    const nextIdx = Math.min(FILM_SCENES.length - 1, currentSceneIndex + 1);
    handleSeek(FILM_SCENES[nextIdx].startSec);
  };

  const handleToggleMusicMute = () => {
    const next = !musicMuted;
    setMusicMuted(next);
    audioEngine.setMusicMuted(next);
  };

  const handleToggleVoiceMute = () => {
    const next = !voiceMuted;
    setVoiceMuted(next);
    audioEngine.setVoiceMuted(next);
    if (!next && isPlaying) {
      audioEngine.speakScene(
        currentScene.voiceOver,
        playbackSpeed,
        studioAudioMap[currentScene.id]
      );
    }
  };

  const handleToggleFullscreen = async () => {
    if (activeTab !== 'player') {
      setActiveTab('player');
    }
    const el = stageWrapperRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen();
        if (!isPlaying) {
          handleTogglePlay();
        }
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Fallback if fullscreen API is blocked by container policy
    }
  };

  const generateStudioVoiceForScene = async (scene: FilmScene) => {
    setTtsError(null);
    setTtsLoading(true);
    try {
      const response = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: scene.voiceOver,
          voiceName: 'Charon',
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Unable to generate Studio AI voice-over.');
      }

      const binary = atob(data.audioBase64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i += 1) {
        bytes[i] = binary.charCodeAt(i);
      }
      const blob = new Blob([bytes], { type: data.mimeType || 'audio/wav' });
      const url = URL.createObjectURL(blob);

      setStudioAudioMap((prev) => ({
        ...prev,
        [scene.id]: url,
      }));

      if (isPlaying && currentScene.id === scene.id) {
        audioEngine.speakScene(scene.voiceOver, playbackSpeed, url);
      }
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Studio voice synthesis failed.';
      setTtsError(message);
    } finally {
      setTtsLoading(false);
    }
  };

  const progressPercent = (currentTime / FILM_TOTAL_SECONDS) * 100;

  return (
    <div className="min-h-screen bg-[#090A0C] text-[#F4F1EA] flex flex-col">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="border-b border-white/10 bg-[#090A0C]/95 backdrop-blur-sm sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line brand wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('player')}
            className="text-lg font-bold tracking-tight text-[#F4F1EA] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Grain Guard
          </button>

          {/* Zone 2: Clean single-line nav links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium">
            {(
              [
                { id: 'player', label: 'Film Player' },
                { id: 'storyboard', label: 'Storyboard' },
                { id: 'system', label: 'Live System' },
                { id: 'script', label: 'Pitch Script' },
              ] as { id: ActiveTab; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === tab.id
                    ? 'border-[#E5A93C] text-[#F4F1EA]'
                    : 'border-transparent text-[#A6A095] hover:text-[#F4F1EA]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <button
            type="button"
            onClick={() => void handleToggleFullscreen()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#E5A93C] text-[#090A0C] text-xs font-semibold hover:bg-[#ebb754] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            Fullscreen Pitch
          </button>
        </div>

        {/* Mobile Tab Strip (clean single-line buttons on narrow screens) */}
        <div className="flex md:hidden items-center gap-1 px-4 pb-2.5 overflow-x-auto border-t border-white/5 pt-2">
          {(
            [
              { id: 'player', label: 'Film Player' },
              { id: 'storyboard', label: 'Storyboard' },
              { id: 'system', label: 'Live System' },
              { id: 'script', label: 'Pitch Script' },
            ] as { id: ActiveTab; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-[#181B22] text-[#F4F1EA]'
                  : 'text-[#A6A095]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      <main className="flex-1">
        {activeTab === 'player' && (
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
            {/* Editorial Title Header */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#A6A095] mb-1.5">
                  <span>IIT Bombay Innovation Hackathon</span>
                  <span aria-hidden="true">·</span>
                  <span>16:9 Widescreen Documentary</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular">05:00 Runtime</span>
                </div>
                <h1 className="text-2xl sm:text-4xl font-semibold text-[#F4F1EA] tracking-tight text-balance">
                  Grain Guard — AI-Powered Early Detection of Grain Spoilage
                </h1>
              </div>
              <div className="text-xs font-mono-tabular text-[#E5A93C] whitespace-nowrap shrink-0">
                {currentScene.number} / 07 · {currentScene.title}
              </div>
            </div>

            {/* 16:9 Cinema Stage + Fullscreen Container */}
            <div
              ref={stageWrapperRef}
              className={`${
                isFullscreen
                  ? 'bg-black flex flex-col justify-center h-screen w-screen p-0'
                  : 'space-y-3'
              }`}
            >
              <CinemaStage
                scene={currentScene}
                currentTime={currentTime}
                isPlaying={isPlaying}
                showSubtitles={showSubtitles}
                isFullscreen={isFullscreen}
              />

              {/* Transport & Chapter Scrubber Bar */}
              <div
                className={`bg-[#101216] border border-white/10 rounded-xl p-3.5 sm:p-4 space-y-3 ${
                  isFullscreen ? 'mx-6 mb-4' : ''
                }`}
              >
                {/* Chapter Markers + Timeline Scrubber */}
                <div className="space-y-2">
                  <div className="relative h-2 bg-white/10 rounded-full overflow-hidden">
                    <div
                      className="absolute inset-y-0 left-0 bg-[#E5A93C] transition-[width] duration-100"
                      style={{ width: `${progressPercent}%` }}
                    />
                    <input
                      type="range"
                      min={0}
                      max={FILM_TOTAL_SECONDS}
                      step={0.5}
                      value={currentTime}
                      onChange={(e) => handleSeek(Number(e.target.value))}
                      aria-label="Film timeline scrubber"
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                  </div>

                  {/* Clickable 7-Scene Chapter Strip */}
                  <div className="grid grid-cols-7 gap-1 pt-0.5">
                    {FILM_SCENES.map((s) => {
                      const active = s.id === currentScene.id;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => handleSeek(s.startSec)}
                          title={`${s.number}. ${s.title} (${formatTimecode(s.startSec)})`}
                          className={`text-left px-2 py-1 rounded text-[11px] transition-colors truncate cursor-pointer ${
                            active
                              ? 'bg-[#E5A93C]/20 text-[#E5A93C] font-medium'
                              : 'text-[#8E887E] hover:text-[#F4F1EA] hover:bg-white/[0.04]'
                          }`}
                        >
                          <span className="font-mono-tabular">{s.number}</span>
                          <span className="hidden md:inline"> · {s.title}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Primary Controls Row */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-white/10">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleTogglePlay}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#E5A93C] text-[#090A0C] text-xs font-semibold hover:bg-[#ebb754] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {isPlaying ? (
                        <>
                          <Pause className="w-3.5 h-3.5 fill-current" />
                          Pause Film
                        </>
                      ) : (
                        <>
                          <Play className="w-3.5 h-3.5 fill-current" />
                          {currentTime > 0 && currentTime < FILM_TOTAL_SECONDS
                            ? 'Resume Film'
                            : 'Play Film'}
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={handlePrevScene}
                      disabled={currentSceneIndex === 0}
                      aria-label="Previous scene"
                      className="p-2 rounded-lg border border-white/10 bg-white/[0.03] text-[#F4F1EA] hover:bg-white/[0.08] disabled:opacity-40 cursor-pointer"
                    >
                      <SkipBack className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={handleNextScene}
                      disabled={currentSceneIndex === FILM_SCENES.length - 1}
                      aria-label="Next scene"
                      className="p-2 rounded-lg border border-white/10 bg-white/[0.03] text-[#F4F1EA] hover:bg-white/[0.08] disabled:opacity-40 cursor-pointer"
                    >
                      <SkipForward className="w-4 h-4" />
                    </button>

                    <span className="font-mono-tabular text-xs text-[#C7C1B5] ml-1 whitespace-nowrap">
                      {formatTimecode(currentTime)} / 05:00
                    </span>
                  </div>

                  {/* Audio, Voice, Speed & Subtitles */}
                  <div className="flex flex-wrap items-center gap-2">
                    {/* Playback Speed */}
                    <div className="flex items-center p-0.5 rounded-lg bg-[#090A0C] border border-white/10">
                      {([1, 1.5, 2] as const).map((rate) => (
                        <button
                          key={rate}
                          type="button"
                          onClick={() => setPlaybackSpeed(rate)}
                          className={`px-2 py-1 rounded text-[11px] font-mono-tabular transition-colors cursor-pointer ${
                            playbackSpeed === rate
                              ? 'bg-[#1D2129] text-[#F4F1EA]'
                              : 'text-[#8E887E] hover:text-[#F4F1EA]'
                          }`}
                        >
                          {rate}x
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={handleToggleMusicMute}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        musicMuted
                          ? 'border-white/10 text-[#8E887E]'
                          : 'border-white/15 bg-white/[0.04] text-[#F4F1EA]'
                      }`}
                    >
                      <Music className="w-3.5 h-3.5 text-[#E5A93C]" />
                      {musicMuted ? 'Score Muted' : 'Score On'}
                    </button>

                    <button
                      type="button"
                      onClick={handleToggleVoiceMute}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        voiceMuted
                          ? 'border-white/10 text-[#8E887E]'
                          : 'border-white/15 bg-white/[0.04] text-[#F4F1EA]'
                      }`}
                    >
                      {voiceMuted ? (
                        <VolumeX className="w-3.5 h-3.5" />
                      ) : (
                        <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                      )}
                      {voiceMuted ? 'Voice Muted' : 'Voice On'}
                    </button>

                    <button
                      type="button"
                      disabled={ttsLoading}
                      onClick={() => void generateStudioVoiceForScene(currentScene)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/15 bg-white/[0.04] text-xs text-[#F4F1EA] hover:bg-white/[0.08] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Mic className="w-3.5 h-3.5 text-[#E5A93C]" />
                      {ttsLoading
                        ? 'Synthesizing...'
                        : studioAudioMap[currentScene.id]
                          ? 'Studio Voice Active'
                          : 'Studio AI Voice'}
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowSubtitles((prev) => !prev)}
                      aria-label="Toggle subtitles"
                      className={`p-2 rounded-lg border transition-colors cursor-pointer ${
                        showSubtitles
                          ? 'border-[#E5A93C]/50 bg-[#E5A93C]/10 text-[#E5A93C]'
                          : 'border-white/10 text-[#8E887E]'
                      }`}
                    >
                      <Captions className="w-4 h-4" />
                    </button>

                    {isFullscreen && (
                      <button
                        type="button"
                        onClick={() => void handleToggleFullscreen()}
                        aria-label="Exit fullscreen"
                        className="p-2 rounded-lg border border-white/15 bg-white/[0.06] text-[#F4F1EA] cursor-pointer"
                      >
                        <Minimize2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {ttsError && (
                  <div className="flex items-center justify-between gap-3 bg-amber-500/10 border border-amber-400/30 rounded-lg px-3.5 py-2 text-xs text-amber-200">
                    <span>{ttsError}</span>
                    <button
                      type="button"
                      onClick={() => setTtsError(null)}
                      className="text-amber-300 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Dismiss
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Editorial Scene Notes Below Player */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2 border-t border-white/10">
              <div className="lg:col-span-7 space-y-2">
                <div className="text-xs text-[#A6A095]">
                  Active Chapter · {formatTimecode(currentScene.startSec)} –{' '}
                  {formatTimecode(currentScene.endSec)}
                </div>
                <h2 className="text-xl font-semibold text-[#F4F1EA]">
                  {currentScene.title}: {currentScene.subtitle}
                </h2>
                <p className="text-sm text-[#D6D0C4] leading-relaxed">
                  {currentScene.voiceOver}
                </p>
              </div>
              <div className="lg:col-span-5 space-y-2">
                <div className="text-xs text-[#A6A095]">Visual & Production Beats</div>
                <ul className="space-y-1.5 text-sm text-[#C7C1B5]">
                  {currentScene.keyPoints.map((kp) => (
                    <li key={kp} className="flex items-start gap-2">
                      <span className="text-[#E5A93C] mt-0.5" aria-hidden="true">
                        —
                      </span>
                      <span>{kp}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'storyboard' && (
          <StoryboardView
            currentSceneId={currentScene.id}
            studioAudioMap={studioAudioMap}
            onJumpToScene={handleJumpToScene}
            onGenerateStudioVoice={generateStudioVoiceForScene}
          />
        )}

        {activeTab === 'system' && <LiveSystemView />}

        {activeTab === 'script' && <PitchScriptView />}
      </main>

      <footer className="border-t border-white/10 py-6 mt-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#8E887E]">
          <span>Grain Guard · AI-Powered Early Detection of Grain Spoilage</span>
          <span>Smart Storage · Early Detection · Less Grain Loss · IIT Bombay Hackathon</span>
        </div>
      </footer>
    </div>
  );
}
