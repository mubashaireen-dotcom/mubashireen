import React, { useMemo, useState } from 'react';
import { Bell, Droplets, RotateCcw, Thermometer, Wind } from 'lucide-react';

type GrainCommodity = 'Wheat' | 'Basmati Rice' | 'Maize';

const COMMODITY_SAFE_LIMITS: Record<
  GrainCommodity,
  { safeMoisture: number; safeTemp: number; safeHumidity: number }
> = {
  Wheat: { safeMoisture: 12.5, safeTemp: 25, safeHumidity: 65 },
  'Basmati Rice': { safeMoisture: 13.0, safeTemp: 24, safeHumidity: 64 },
  Maize: { safeMoisture: 13.5, safeTemp: 26, safeHumidity: 66 },
};

export const LiveSystemView: React.FC = () => {
  const [commodity, setCommodity] = useState<GrainCommodity>('Basmati Rice');
  const [humidity, setHumidity] = useState<number>(72);
  const [coreTemp, setCoreTemp] = useState<number>(27.5);
  const [aerationOn, setAerationOn] = useState<boolean>(false);

  const limits = COMMODITY_SAFE_LIMITS[commodity];

  const metrics = useMemo(() => {
    const effectiveHumidity = aerationOn ? Math.max(48, humidity - 9) : humidity;
    const effectiveTemp = aerationOn ? Math.max(18, coreTemp - 3.2) : coreTemp;

    // Chung-Pfost style simplified equilibrium grain moisture estimation
    const emc =
      8.2 +
      (effectiveHumidity - 45) * 0.145 -
      (effectiveTemp - 20) * 0.06;
    const moisture = Number(Math.max(8.5, Math.min(22.0, emc)).toFixed(2));

    const humidityDelta = Math.max(0, effectiveHumidity - limits.safeHumidity);
    const tempDelta = Math.max(0, effectiveTemp - limits.safeTemp);
    const moistureDelta = Math.max(0, moisture - limits.safeMoisture);

    const rawRisk =
      humidityDelta * 0.025 + tempDelta * 0.045 + moistureDelta * 0.16;
    const riskScore = Number(Math.max(0.05, Math.min(0.99, rawRisk)).toFixed(2));

    const hoursToSpoilage =
      riskScore < 0.35
        ? '> 168 hr'
        : riskScore < 0.65
          ? `${Math.round(96 - (riskScore - 0.35) * 140)} hr`
          : `${Math.max(14, Math.round(48 - (riskScore - 0.65) * 90))} hr`;

    const status =
      riskScore >= 0.65
        ? { label: 'Critical Spoilage Risk', glyph: '✖', tone: 'text-rose-400' }
        : riskScore >= 0.35
          ? { label: 'Elevated Moisture Watch', glyph: '▲', tone: 'text-amber-300' }
          : { label: 'Nominal Storage State', glyph: '●', tone: 'text-emerald-400' };

    // 7-point 72h forecast trajectory
    const forecast = Array.from({ length: 7 }, (_, i) => {
      const t = i * 12;
      const drift = aerationOn ? -i * 0.035 : i * (riskScore > 0.3 ? 0.045 : 0.01);
      const val = Math.max(0.04, Math.min(0.98, riskScore + drift));
      return { hour: t, risk: val };
    });

    return {
      effectiveHumidity: Number(effectiveHumidity.toFixed(1)),
      effectiveTemp: Number(effectiveTemp.toFixed(1)),
      moisture,
      riskScore,
      hoursToSpoilage,
      status,
      forecast,
    };
  }, [commodity, humidity, coreTemp, aerationOn, limits]);

  const handleReset = () => {
    setCommodity('Basmati Rice');
    setHumidity(72);
    setCoreTemp(27.5);
    setAerationOn(false);
  };

  // Build SVG polyline points for forecast chart
  const chartWidth = 520;
  const chartHeight = 160;
  const polylinePoints = metrics.forecast
    .map((pt, i) => {
      const x = (i / (metrics.forecast.length - 1)) * chartWidth;
      const y = chartHeight - pt.risk * (chartHeight - 20) - 10;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Top Telemetry Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <h2 className="text-2xl sm:text-3xl font-semibold text-[#F4F1EA] tracking-tight">
            Interactive Grain Guard Storage Monitor
          </h2>
          <p className="text-sm text-[#A6A095] mt-1">
            Simulate warehouse micro-climate conditions to inspect real-time Equilibrium Moisture Content and AI spoilage forecasts.
          </p>
        </div>
        <div className={`text-sm font-medium ${metrics.status.tone} whitespace-nowrap shrink-0`}>
          {metrics.status.glyph} {metrics.status.label}
        </div>
      </div>

      {/* Asymmetric Split Console */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Calibration Column */}
        <div className="lg:col-span-4 bg-[#101216] border border-white/10 rounded-xl p-5 space-y-5">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h3 className="text-sm font-semibold text-[#F4F1EA]">
              Sensor Calibration Inputs
            </h3>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 text-xs text-[#C7C1B5] hover:text-[#F4F1EA] cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>

          {/* Grain Selector */}
          <div className="space-y-2">
            <label className="block text-xs text-[#A6A095]">Stored Grain Commodity</label>
            <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#090A0C] rounded-lg border border-white/10">
              {(['Wheat', 'Basmati Rice', 'Maize'] as GrainCommodity[]).map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setCommodity(item)}
                  className={`px-2 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap truncate cursor-pointer ${
                    commodity === item
                      ? 'bg-[#E5A93C] text-[#090A0C]'
                      : 'text-[#C7C1B5] hover:text-[#F4F1EA]'
                  }`}
                >
                  {item === 'Basmati Rice' ? 'Rice' : item}
                </button>
              ))}
            </div>
          </div>

          {/* Humidity Slider */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#C7C1B5] flex items-center gap-1.5">
                <Droplets className="w-3.5 h-3.5 text-cyan-400" />
                Ambient Relative Humidity
              </span>
              <span className="font-mono-tabular text-[#F4F1EA] font-medium">
                {humidity.toFixed(0)} %RH
              </span>
            </div>
            <input
              type="range"
              min={40}
              max={92}
              step={1}
              value={humidity}
              onChange={(e) => setHumidity(Number(e.target.value))}
              className="w-full accent-[#E5A93C] cursor-pointer"
            />
            <div className="flex justify-between text-[11px] font-mono-tabular text-[#8E887E]">
              <span>40%</span>
              <span>Safe Limit: {limits.safeHumidity}%</span>
              <span>92%</span>
            </div>
          </div>

          {/* Core Temperature Slider */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#C7C1B5] flex items-center gap-1.5">
                <Thermometer className="w-3.5 h-3.5 text-[#E5A93C]" />
                Core Grain Temperature
              </span>
              <span className="font-mono-tabular text-[#F4F1EA] font-medium">
                {coreTemp.toFixed(1)} °C
              </span>
            </div>
            <input
              type="range"
              min={15}
              max={40}
              step={0.5}
              value={coreTemp}
              onChange={(e) => setCoreTemp(Number(e.target.value))}
              className="w-full accent-[#E5A93C] cursor-pointer"
            />
            <div className="flex justify-between text-[11px] font-mono-tabular text-[#8E887E]">
              <span>15 °C</span>
              <span>Safe Limit: {limits.safeTemp} °C</span>
              <span>40 °C</span>
            </div>
          </div>

          {/* Aeration Fan Toggle */}
          <div className="pt-2 border-t border-white/10">
            <button
              type="button"
              onClick={() => setAerationOn((prev) => !prev)}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                aerationOn
                  ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-300'
                  : 'bg-white/[0.04] border-white/15 text-[#F4F1EA] hover:bg-white/[0.08]'
              }`}
            >
              <span className="flex items-center gap-2">
                <Wind className="w-4 h-4" />
                Preventive Warehouse Aeration
              </span>
              <span className="font-mono-tabular">{aerationOn ? 'ON' : 'OFF'}</span>
            </button>
          </div>
        </div>

        {/* Main Telemetry Stage */}
        <div className="lg:col-span-8 space-y-5">
          {/* 4-Column Metric Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-[#101216] border border-white/10 rounded-xl p-4">
              <div className="text-xs text-[#A6A095]">Effective Humidity</div>
              <div className="font-mono-tabular text-2xl font-semibold text-[#F4F1EA] mt-1">
                {metrics.effectiveHumidity}
                <span className="text-xs text-[#8E887E] ml-1">%RH</span>
              </div>
            </div>
            <div className="bg-[#101216] border border-white/10 rounded-xl p-4">
              <div className="text-xs text-[#A6A095]">Grain Core Temp</div>
              <div className="font-mono-tabular text-2xl font-semibold text-[#F4F1EA] mt-1">
                {metrics.effectiveTemp}
                <span className="text-xs text-[#8E887E] ml-1">°C</span>
              </div>
            </div>
            <div className="bg-[#101216] border border-white/10 rounded-xl p-4">
              <div className="text-xs text-[#A6A095]">Grain Moisture</div>
              <div className="font-mono-tabular text-2xl font-semibold text-[#E5A93C] mt-1">
                {metrics.moisture}
                <span className="text-xs text-[#8E887E] ml-1">%MC</span>
              </div>
            </div>
            <div className="bg-[#101216] border border-white/10 rounded-xl p-4">
              <div className="text-xs text-[#A6A095]">Action Lead Time</div>
              <div className="font-mono-tabular text-2xl font-semibold text-[#F4F1EA] mt-1">
                {metrics.hoursToSpoilage}
              </div>
            </div>
          </div>

          {/* 72-Hour AI Spoilage Trajectory Chart */}
          <div className="bg-[#101216] border border-white/10 rounded-xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-[#F4F1EA]">
                  72-Hour AI Spoilage Risk Forecast ({commodity})
                </h3>
                <p className="text-xs text-[#A6A095]">
                  Calculated from equilibrium moisture, thermal drift, and aeration state.
                </p>
              </div>
              <div className="font-mono-tabular text-xs text-[#C7C1B5]">
                Current Risk Index: <span className="text-[#F4F1EA] font-semibold">{metrics.riskScore}</span> / 1.00
              </div>
            </div>

            <div className="relative w-full overflow-x-auto">
              <svg viewBox={`0 0 ${chartWidth} ${chartHeight + 24}`} className="w-full h-48">
                {/* Risk Threshold Line (0.65 Critical) */}
                <line
                  x1={0}
                  y1={chartHeight - 0.65 * (chartHeight - 20) - 10}
                  x2={chartWidth}
                  y2={chartHeight - 0.65 * (chartHeight - 20) - 10}
                  stroke="rgba(244, 63, 94, 0.45)"
                  strokeDasharray="4 4"
                />
                {/* Watch Threshold Line (0.35 Watch) */}
                <line
                  x1={0}
                  y1={chartHeight - 0.35 * (chartHeight - 20) - 10}
                  x2={chartWidth}
                  y2={chartHeight - 0.35 * (chartHeight - 20) - 10}
                  stroke="rgba(229, 169, 60, 0.4)"
                  strokeDasharray="4 4"
                />

                {/* Trajectory Polyline */}
                <polyline
                  fill="none"
                  stroke="#E5A93C"
                  strokeWidth="2.5"
                  points={polylinePoints}
                />

                {/* Nodes & Time Labels */}
                {metrics.forecast.map((pt, i) => {
                  const x = (i / (metrics.forecast.length - 1)) * chartWidth;
                  const y = chartHeight - pt.risk * (chartHeight - 20) - 10;
                  return (
                    <g key={pt.hour}>
                      <circle cx={x} cy={y} r="4" fill="#E5A93C" />
                      <text
                        x={x}
                        y={chartHeight + 16}
                        textAnchor={i === 0 ? 'start' : i === 6 ? 'end' : 'middle'}
                        fill="#8E887E"
                        fontSize="10"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        +{pt.hour}h
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Smart Alert Dispatch Preview */}
            <div className="flex items-start gap-3 border-t border-white/10 pt-4 text-xs text-[#D6D0C4]">
              <Bell className="w-4 h-4 text-[#E5A93C] shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-[#F4F1EA]">Smart Alert Dispatch: </span>
                {metrics.riskScore >= 0.65
                  ? `Immediate inspection recommended for ${commodity} stack. Moisture (${metrics.moisture}%) exceeds safe threshold (${limits.safeMoisture}%). Enable continuous aeration to prevent mold formation.`
                  : metrics.riskScore >= 0.35
                    ? `Early micro-climate drift detected in ${commodity} bay. Schedule preventive ventilation within ${metrics.hoursToSpoilage} to stabilize equilibrium moisture.`
                    : `All ${commodity} storage bays remain within safe equilibrium limits. No manual intervention needed.`}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
