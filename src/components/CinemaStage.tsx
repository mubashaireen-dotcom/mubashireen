import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Bell,
  CheckCircle2,
  Cpu,
  Droplets,
  Radio,
  Smartphone,
  Thermometer,
  Wind,
} from 'lucide-react';
import { FilmScene, SCENE4_STEPS, formatTimecode } from '../data/filmData';
import { GrainGuardMark } from './GrainGuardMark';

interface CinemaStageProps {
  scene: FilmScene;
  currentTime: number;
  isPlaying: boolean;
  showSubtitles: boolean;
  isFullscreen: boolean;
}

const DUST_MOTES = [
  { left: '16%', top: '28%', delay: '0s', size: 3 },
  { left: '29%', top: '44%', delay: '1.1s', size: 2 },
  { left: '41%', top: '22%', delay: '2.3s', size: 3 },
  { left: '54%', top: '52%', delay: '0.6s', size: 2 },
  { left: '67%', top: '31%', delay: '1.8s', size: 3 },
  { left: '78%', top: '48%', delay: '2.9s', size: 2 },
];

export const CinemaStage: React.FC<CinemaStageProps> = ({
  scene,
  currentTime,
  isPlaying,
  showSubtitles,
  isFullscreen,
}) => {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const sceneDuration = Math.max(1, scene.endSec - scene.startSec);
  const sceneElapsed = Math.max(0, Math.min(sceneDuration, currentTime - scene.startSec));
  const sceneProgress = sceneElapsed / sceneDuration;

  // Crossfade between primary and secondary plate where defined
  const showSecondaryPlate =
    Boolean(scene.secondaryImage) &&
    ((scene.id === 'scene-1' && sceneElapsed >= 10) ||
      (scene.id === 'scene-2' && sceneElapsed >= 18) ||
      (scene.id === 'scene-4' && sceneElapsed >= 25) ||
      (scene.id === 'scene-5' && sceneElapsed >= 30) ||
      (scene.id === 'scene-6' && sceneElapsed >= 32) ||
      (scene.id === 'scene-7' && sceneElapsed >= 26));

  const activeImageSrc =
    showSecondaryPlate && scene.secondaryImage ? scene.secondaryImage : scene.primaryImage;
  const isImageBroken = failedImages[activeImageSrc];

  // Determine active step in Scene 4 (10s per step)
  const scene4StepIndex = Math.min(3, Math.floor(sceneElapsed / 10));

  // Scene 2 progressive warning label index
  const scene2TagIndex = Math.min(3, Math.floor(sceneElapsed / 7.2));

  // Subtle Ken Burns camera motion
  const kenBurnsStyle: React.CSSProperties = {
    animationName:
      scene.id === 'scene-1' || scene.id === 'scene-6'
        ? 'kenBurnsSlow'
        : scene.id === 'scene-3' || scene.id === 'scene-5'
          ? 'kenBurnsPanRight'
          : 'kenBurnsPullBack',
    animationDuration: `${sceneDuration}s`,
    animationTimingFunction: 'linear',
    animationFillMode: 'forwards',
    animationPlayState: isPlaying ? 'running' : 'paused',
  };

  return (
    <div
      className={`relative w-full aspect-video overflow-hidden bg-[#050608] select-none ${
        isFullscreen ? 'rounded-none' : 'rounded-xl border border-white/10 shadow-2xl'
      }`}
    >
      {/* Background Photographic Film Plate */}
      {!isImageBroken ? (
        <img
          key={activeImageSrc}
          src={activeImageSrc}
          alt={`${scene.title} — ${scene.subtitle}`}
          referrerPolicy="no-referrer"
          onError={() =>
            setFailedImages((prev) => ({
              ...prev,
              [activeImageSrc]: true,
            }))
          }
          style={kenBurnsStyle}
          className="animate-ken-burns absolute inset-0 w-full h-full object-cover transition-opacity duration-1000"
        />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-[#171410] via-[#0D0F12] to-[#08090B] flex items-center justify-center">
          <div className="text-center px-6">
            <GrainGuardMark className="w-14 h-14 mx-auto mb-3 opacity-80" />
            <p className="font-editorial text-2xl text-[#F4F1EA]">{scene.title}</p>
            <p className="text-sm text-[#A6A095] mt-1">{scene.subtitle}</p>
          </div>
        </div>
      )}

      {/* Measured Contrast Scrim & Film Grain */}
      <div
        className={`absolute inset-0 transition-colors duration-700 ${
          scene.id === 'scene-4'
            ? 'bg-gradient-to-t from-[#060709]/92 via-[#060709]/68 to-[#060709]/55'
            : scene.id === 'scene-3' || scene.id === 'scene-5'
              ? 'bg-gradient-to-t from-[#060709]/88 via-[#060709]/48 to-[#060709]/35'
              : 'bg-gradient-to-t from-black/85 via-black/35 to-black/30'
        }`}
      />
      <div className="cinema-grain pointer-events-none absolute inset-0 opacity-45" />

      {/* Warm Atmospheric Dust Motes for Sunlit Scenes */}
      {(scene.id === 'scene-1' || scene.id === 'scene-2' || scene.id === 'scene-7') && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {DUST_MOTES.map((mote, i) => (
            <span
              key={i}
              style={{
                left: mote.left,
                top: mote.top,
                width: `${mote.size}px`,
                height: `${mote.size}px`,
                animation: `floatMote 6.5s ease-in-out ${mote.delay} infinite`,
                animationPlayState: isPlaying ? 'running' : 'paused',
              }}
              className="animate-float-mote absolute rounded-full bg-[#F5C56B]/55 blur-[0.5px]"
            />
          ))}
        </div>
      )}

      {/* Subtle Documentary Scene Slate (Top Left — Clean Unboxed Text) */}
      <div className="absolute top-4 left-5 right-5 flex items-center justify-between text-[11px] sm:text-xs text-[#E4DFD5]/80 z-20">
        <div className="flex items-center gap-2 font-mono-tabular">
          <span className="text-[#E5A93C] font-medium">Scene {scene.number}</span>
          <span aria-hidden="true">·</span>
          <span className="text-[#F4F1EA]">{scene.title}</span>
        </div>
        <div className="font-mono-tabular text-[#C7C1B5]">
          {formatTimecode(currentTime)} / 05:00
        </div>
      </div>

      {/* SCENE 1: CINEMATIC OPENING */}
      {scene.id === 'scene-1' && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center px-6 text-center">
          {sceneElapsed < 10 ? (
            <div className="max-w-3xl transition-opacity duration-700">
              <p className="text-xs sm:text-sm tracking-[0.22em] uppercase text-[#E5A93C] mb-3">
                Student Innovation Documentary · IIT Bombay
              </p>
              <h2 className="font-editorial text-3xl sm:text-5xl md:text-6xl font-semibold text-[#F4F1EA] tracking-tight text-balance drop-shadow-lg">
                Protecting the Harvest After It Leaves the Field
              </h2>
            </div>
          ) : (
            <div className="max-w-3xl flex flex-col items-center transition-all duration-700">
              <GrainGuardMark className="w-14 h-14 sm:w-20 sm:h-20 mb-4 drop-shadow-[0_0_24px_rgba(229,169,60,0.35)]" />
              <h2 className="text-3xl sm:text-5xl md:text-6xl font-bold tracking-[0.14em] text-[#F4F1EA] uppercase">
                GRAIN GUARD
              </h2>
              <p className="mt-2 sm:mt-3 text-base sm:text-xl font-medium text-[#E5A93C] tracking-wide">
                AI-Powered Early Detection of Grain Spoilage
              </p>
              <p className="mt-3 sm:mt-4 font-editorial italic text-lg sm:text-2xl text-[#E8E2D5]">
                Smart Storage. Early Detection. Less Grain Loss.
              </p>
            </div>
          )}
        </div>
      )}

      {/* SCENE 2: THE REAL PROBLEM */}
      {scene.id === 'scene-2' && (
        <div className="absolute inset-0 z-10 flex flex-col justify-between p-6 sm:p-12 pt-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center my-auto">
            <div className="md:col-span-7 space-y-3 sm:space-y-4">
              <p className="text-xs tracking-[0.2em] uppercase text-amber-400">
                Post-Harvest Storage Vulnerability
              </p>
              <div className="space-y-2">
                {scene.onScreenHeadlines.map((headline, idx) => {
                  const isActive = idx === scene2TagIndex;
                  const isPassed = idx < scene2TagIndex;
                  return (
                    <div
                      key={headline}
                      className={`text-xl sm:text-3xl md:text-4xl font-semibold tracking-tight transition-all duration-500 ${
                        isActive
                          ? 'text-[#F4F1EA] translate-x-1'
                          : isPassed
                            ? 'text-[#F4F1EA]/45'
                            : 'text-[#F4F1EA]/20'
                      }`}
                    >
                      {headline}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="md:col-span-5 bg-[#0C0E12]/80 backdrop-blur-sm border border-white/10 rounded-lg p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between text-xs text-amber-400">
                <span className="flex items-center gap-1.5 font-medium">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Micro-Climate Drift Detected
                </span>
                <span className="font-mono-tabular">Zone B4 · Bulk Rice</span>
              </div>
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <div className="text-[11px] text-[#A6A095]">Relative Humidity</div>
                  <div className="font-mono-tabular text-xl sm:text-2xl font-semibold text-amber-300">
                    {(71.4 + sceneProgress * 9.8).toFixed(1)} <span className="text-xs text-[#A6A095]">%RH</span>
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-[#A6A095]">Core Temperature</div>
                  <div className="font-mono-tabular text-xl sm:text-2xl font-semibold text-[#F4F1EA]">
                    {(26.2 + sceneProgress * 4.6).toFixed(1)} <span className="text-xs text-[#A6A095]">°C</span>
                  </div>
                </div>
              </div>
              <p className="text-xs text-[#C7C1B5] leading-relaxed border-t border-white/10 pt-2.5">
                Condensation and thermal pockets accelerate fungal growth deep inside grain stacks long before surface odors appear.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* SCENE 3: THE INNOVATION */}
      {scene.id === 'scene-3' && (
        <div className="absolute inset-0 z-10 flex flex-col justify-center p-6 sm:p-10 pt-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 items-center">
            <div className="lg:col-span-6 space-y-3 sm:space-y-4">
              <p className="text-xs tracking-[0.2em] uppercase text-[#E5A93C]">
                The Solution
              </p>
              <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#F4F1EA]">
                GRAIN GUARD
              </h2>
              <p className="text-sm sm:text-base text-[#E4DFD5] leading-relaxed max-w-lg">
                A smart storage monitoring solution that helps identify potential spoilage risks early.
              </p>
              <div className="grid grid-cols-2 gap-x-4 gap-y-2 pt-2 text-xs sm:text-sm text-[#F4F1EA]">
                {scene.keyPoints.map((pt) => (
                  <div key={pt} className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span className="truncate">{pt}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Authentic Computer Console + Mobile Alert Mockup inside Documentary Frame */}
            <div className="lg:col-span-6 hidden sm:flex items-end gap-3 justify-end">
              {/* Desktop Screen */}
              <div className="w-[74%] bg-[#0E1116]/92 border border-white/15 rounded-lg p-3.5 shadow-2xl">
                <div className="flex items-center justify-between text-[11px] text-[#A6A095] border-b border-white/10 pb-2 mb-3">
                  <span className="font-medium text-[#F4F1EA]">Warehouse Health Console</span>
                  <span className="font-mono-tabular text-emerald-400">● 12 Nodes Active</span>
                </div>
                <div className="grid grid-cols-3 gap-2 mb-3">
                  <div className="bg-white/[0.04] rounded p-2">
                    <div className="text-[10px] text-[#A6A095]">Avg Moisture</div>
                    <div className="font-mono-tabular text-sm font-semibold text-[#F4F1EA]">12.4 %</div>
                  </div>
                  <div className="bg-white/[0.04] rounded p-2">
                    <div className="text-[10px] text-[#A6A095]">Mean Temp</div>
                    <div className="font-mono-tabular text-sm font-semibold text-[#F4F1EA]">23.8 °C</div>
                  </div>
                  <div className="bg-white/[0.04] rounded p-2">
                    <div className="text-[10px] text-[#A6A095]">Risk Window</div>
                    <div className="font-mono-tabular text-sm font-semibold text-emerald-400">Low (0.14)</div>
                  </div>
                </div>
                <svg viewBox="0 0 240 48" className="w-full h-11 overflow-visible">
                  <path
                    d="M0 36 C 40 34, 65 24, 100 28 C 135 32, 165 14, 200 18 L 240 12"
                    fill="none"
                    stroke="#E5A93C"
                    strokeWidth="2"
                  />
                  <path
                    d="M0 40 C 50 40, 90 36, 140 35 C 180 34, 210 31, 240 29"
                    fill="none"
                    stroke="#10B981"
                    strokeWidth="1.5"
                    strokeDasharray="3 3"
                  />
                </svg>
              </div>

              {/* Mobile Phone Companion */}
              <div className="w-[26%] bg-[#11151B]/95 border border-white/20 rounded-xl p-2.5 shadow-2xl">
                <div className="flex items-center justify-between text-[9px] text-[#A6A095] mb-2">
                  <span>Mobile App</span>
                  <Smartphone className="w-3 h-3 text-[#E5A93C]" />
                </div>
                <div className="bg-amber-500/15 border border-amber-400/30 rounded p-2 mb-2">
                  <div className="text-[9px] font-semibold text-amber-300">Early Watch · Bay B</div>
                  <div className="text-[9px] text-[#E4DFD5] mt-0.5 leading-tight">
                    Humidity +4.2% trend. Schedule aeration.
                  </div>
                </div>
                <div className="text-[9px] font-mono-tabular text-[#C7C1B5] flex justify-between">
                  <span>Bay A</span>
                  <span className="text-emerald-400">Nominal</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SCENE 4: HOW GRAIN GUARD WORKS (4 CONNECTED STEPS) */}
      {scene.id === 'scene-4' && (
        <div className="absolute inset-0 z-10 flex flex-col justify-center p-5 sm:p-10 pt-14">
          <div className="mb-4 sm:mb-5 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs tracking-[0.18em] uppercase text-[#E5A93C]">
                Architecture Workflow
              </p>
              <h2 className="text-xl sm:text-3xl font-semibold text-[#F4F1EA]">
                How Grain Guard Works
              </h2>
            </div>
            <div className="hidden sm:block font-mono-tabular text-xs text-[#C7C1B5]">
              Stage {scene4StepIndex + 1} of 4 · {SCENE4_STEPS[scene4StepIndex].title}
            </div>
          </div>

          {/* 4 Connected Step Columns */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5">
            {SCENE4_STEPS.map((item, idx) => {
              const isCurrent = idx === scene4StepIndex;
              const isCompleted = idx < scene4StepIndex;
              const Icon =
                idx === 0
                  ? Thermometer
                  : idx === 1
                    ? Radio
                    : idx === 2
                      ? Cpu
                      : Bell;
              return (
                <div
                  key={item.step}
                  className={`rounded-lg border p-3 sm:p-4 transition-all duration-500 ${
                    isCurrent
                      ? 'bg-[#151921]/95 border-[#E5A93C]/80 shadow-[0_0_24px_rgba(229,169,60,0.16)]'
                      : isCompleted
                        ? 'bg-[#101319]/85 border-emerald-500/40'
                        : 'bg-[#0C0E13]/70 border-white/10 opacity-60'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] mb-2">
                    <span className="font-mono-tabular text-[#E5A93C]">{item.step}</span>
                    <Icon
                      className={`w-4 h-4 ${
                        isCurrent
                          ? 'text-[#E5A93C]'
                          : isCompleted
                            ? 'text-emerald-400'
                            : 'text-[#8E887E]'
                      }`}
                    />
                  </div>
                  <div className="text-sm sm:text-base font-semibold text-[#F4F1EA]">
                    {item.title}
                  </div>
                  <div className="font-mono-tabular text-[11px] text-emerald-300 mt-1">
                    {item.metric}
                  </div>
                  <p className="hidden sm:block text-xs text-[#C7C1B5] mt-2 leading-relaxed">
                    {item.summary}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Step-Specific Live Technical Strip */}
          <div className="hidden sm:flex items-center justify-between mt-4 bg-[#0D1015]/90 border border-white/10 rounded-lg px-4 py-3 text-xs">
            <div className="flex items-center gap-6 font-mono-tabular">
              <span className="flex items-center gap-1.5 text-[#F4F1EA]">
                <Thermometer className="w-3.5 h-3.5 text-[#E5A93C]" />
                Core Temp: {(24.6 + scene4StepIndex * 0.8).toFixed(1)} °C
              </span>
              <span className="flex items-center gap-1.5 text-[#F4F1EA]">
                <Droplets className="w-3.5 h-3.5 text-cyan-400" />
                Humidity: {(66.0 + scene4StepIndex * 3.1).toFixed(1)} %RH
              </span>
              <span className="flex items-center gap-1.5 text-[#F4F1EA]">
                <Activity className="w-3.5 h-3.5 text-emerald-400" />
                Moisture: {(12.8 + scene4StepIndex * 0.4).toFixed(1)} %MC
              </span>
            </div>
            <div className="flex items-center gap-2 text-emerald-400 font-medium">
              <Wind className="w-3.5 h-3.5" />
              {scene4StepIndex === 3
                ? 'Preventive Aeration Triggered'
                : 'Continuous Telemetry Pipeline Active'}
            </div>
          </div>
        </div>
      )}

      {/* SCENE 5: WAREHOUSE ARCHITECTURE */}
      {scene.id === 'scene-5' && (
        <div className="absolute inset-0 z-10 flex flex-col justify-center p-6 sm:p-10 pt-14">
          <div className="max-w-4xl">
            <p className="text-xs tracking-[0.2em] uppercase text-[#E5A93C] mb-2">
              Sub-Surface Facility Telemetry
            </p>
            <h2 className="text-2xl sm:text-4xl font-semibold text-[#F4F1EA] mb-5">
              Seeing Deep Inside Every Grain Bay
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                {
                  bay: 'Bay A · Wheat Bulk',
                  depth: '0.5m / 1.5m / 3.0m',
                  temp: '22.4 °C',
                  moisture: '11.8 %MC',
                  state: 'Nominal',
                  tone: 'text-emerald-400',
                },
                {
                  bay: 'Bay B · Basmati Rice',
                  depth: '0.5m / 1.5m / 3.0m',
                  temp: '27.9 °C',
                  moisture: '14.3 %MC',
                  state: 'Early Watch',
                  tone: 'text-amber-300',
                },
                {
                  bay: 'Bay C · Maize Reserve',
                  depth: '0.5m / 1.5m / 3.0m',
                  temp: '23.6 °C',
                  moisture: '12.5 %MC',
                  state: 'Aerating',
                  tone: 'text-cyan-300',
                },
              ].map((b) => (
                <div
                  key={b.bay}
                  className="bg-[#0B0D11]/88 border border-white/12 rounded-lg p-3.5 space-y-2"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#F4F1EA]">{b.bay}</span>
                    <span className={`font-medium ${b.tone}`}>● {b.state}</span>
                  </div>
                  <div className="text-[11px] text-[#A6A095]">Probe Depths: {b.depth}</div>
                  <div className="flex items-center justify-between pt-1 border-t border-white/10 font-mono-tabular text-sm text-[#F4F1EA]">
                    <span>{b.temp}</span>
                    <span>{b.moisture}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SCENE 6: REAL-WORLD IMPACT */}
      {scene.id === 'scene-6' && (
        <div className="absolute inset-0 z-10 flex flex-col justify-center p-6 sm:p-12 pt-14">
          <div className="max-w-3xl space-y-5">
            <p className="text-xs tracking-[0.2em] uppercase text-[#E5A93C]">
              Agricultural & Economic Impact
            </p>
            <h2 className="font-editorial text-3xl sm:text-5xl font-semibold text-[#F4F1EA] text-balance">
              Preserving Harvest Value from Cooperative Godowns to National Reserves
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-3 border-t border-white/15">
              <div>
                <div className="font-mono-tabular text-xl sm:text-2xl font-semibold text-[#E5A93C]">
                  48–72 hr
                </div>
                <div className="text-xs text-[#C7C1B5] mt-0.5">Early Risk Lead Time</div>
              </div>
              <div>
                <div className="font-mono-tabular text-xl sm:text-2xl font-semibold text-[#F4F1EA]">
                  24 / 7
                </div>
                <div className="text-xs text-[#C7C1B5] mt-0.5">Multi-Depth Sensing</div>
              </div>
              <div>
                <div className="font-mono-tabular text-xl sm:text-2xl font-semibold text-emerald-400">
                  Targeted
                </div>
                <div className="text-xs text-[#C7C1B5] mt-0.5">Low-Energy Aeration</div>
              </div>
              <div>
                <div className="font-mono-tabular text-xl sm:text-2xl font-semibold text-[#F4F1EA]">
                  Zero Blind
                </div>
                <div className="text-xs text-[#C7C1B5] mt-0.5">Hotspot Storage Zones</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SCENE 7: INNOVATION PITCH FINALE */}
      {scene.id === 'scene-7' && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center p-6 text-center">
          <GrainGuardMark className="w-16 h-16 sm:w-20 sm:h-20 mb-4 drop-shadow-[0_0_28px_rgba(229,169,60,0.35)]" />
          <h2 className="text-3xl sm:text-5xl font-bold tracking-[0.14em] text-[#F4F1EA] uppercase">
            GRAIN GUARD
          </h2>
          <p className="mt-2 text-base sm:text-xl text-[#E5A93C] font-medium">
            AI-Powered Early Detection of Grain Spoilage
          </p>
          <p className="mt-3 font-editorial italic text-lg sm:text-2xl text-[#E8E2D5]">
            Smart Storage. Early Detection. Less Grain Loss.
          </p>
          <p className="mt-6 text-xs sm:text-sm text-[#C7C1B5] tracking-wide">
            Student Innovation Project · IIT Bombay Hackathon
          </p>
        </div>
      )}

      {/* Documentary Subtitle Bar */}
      {showSubtitles && (
        <div className="absolute bottom-3 sm:bottom-5 left-4 right-4 z-20 flex justify-center pointer-events-none">
          <p className="max-w-3xl bg-black/78 backdrop-blur-sm border border-white/10 rounded-md px-4 py-2 text-center text-xs sm:text-sm text-[#F4F1EA] leading-relaxed shadow-lg">
            {scene.voiceOver}
          </p>
        </div>
      )}
    </div>
  );
};
