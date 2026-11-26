export interface FilmScene {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  startSec: number;
  endSec: number;
  cameraDirection: string;
  lightingTone: string;
  musicMood: 'dawn' | 'tension' | 'innovation' | 'pulse' | 'telemetry' | 'impact' | 'finale';
  primaryImage: string;
  secondaryImage?: string;
  voiceOver: string;
  onScreenHeadlines: string[];
  keyPoints: string[];
}

export const FILM_TOTAL_SECONDS = 300; // 5:00 exact documentary runtime

export const FILM_IMAGES = {
  sunriseHarvest: '/src/assets/images/grain_aerial_sunrise_1795691777626.jpg',
  warehouseSunbeams: '/src/assets/images/grain_warehouse_sunbeams_1795691778255.jpg',
  spoilageMacro: '/src/assets/images/grain_spoilage_macro_1795691778128.jpg',
  smartSensors: '/src/assets/images/grain_smart_sensors_1795691779003.jpg',
  hubDusk: '/src/assets/images/grain_hub_dusk_1795691780079.jpg',
} as const;

export const FILM_SCENES: FilmScene[] = [
  {
    id: 'scene-1',
    number: '01',
    title: 'Cinematic Opening',
    subtitle: 'From Harvest Fields to Protected Storage',
    startSec: 0,
    endSec: 25,
    cameraDirection: 'Aerial drone push-in at sunrise dissolving into slow warehouse dolly',
    lightingTone: 'Warm golden-hour haze transitioning to dramatic sunlit interior shafts',
    musicMood: 'dawn',
    primaryImage: FILM_IMAGES.sunriseHarvest,
    secondaryImage: FILM_IMAGES.warehouseSunbeams,
    voiceOver:
      'Grains are one of the most essential resources for humanity. But after harvest, protecting them from spoilage remains a major challenge. What if we could detect the risks before the damage begins?',
    onScreenHeadlines: [
      'GRAIN GUARD',
      'AI-Powered Early Detection of Grain Spoilage',
      'Smart Storage. Early Detection. Less Grain Loss.',
    ],
    keyPoints: [
      'Aerial sunrise over golden wheat fields and harvest transport',
      'Transition into sunlit warehouse interior with golden grain mounds',
      'Reveal of the Grain Guard emblem combining grain protection and intelligence',
    ],
  },
  {
    id: 'scene-2',
    number: '02',
    title: 'The Real Problem',
    subtitle: 'Silent Deterioration Inside Storage',
    startSec: 25,
    endSec: 55,
    cameraDirection: 'Low-key macro rack focus across damp rice and wheat kernels',
    lightingTone: 'Moody industrial shadow with specular condensation highlights',
    musicMood: 'tension',
    primaryImage: FILM_IMAGES.spoilageMacro,
    secondaryImage: FILM_IMAGES.warehouseSunbeams,
    voiceOver:
      'Changes in temperature, excess humidity and moisture can create conditions that encourage grain deterioration. When these risks go unnoticed, they can lead to grain losses, economic damage and food waste.',
    onScreenHeadlines: [
      'HIGH HUMIDITY',
      'TEMPERATURE VARIATIONS',
      'MOISTURE BUILD-UP',
      'HIDDEN SPOILAGE',
    ],
    keyPoints: [
      'Rice and wheat stored in large bulk warehouses',
      'Excess humidity pockets and internal thermal gradients',
      'Early fungal discoloration before visible surface spoilage',
    ],
  },
  {
    id: 'scene-3',
    number: '03',
    title: 'The Innovation',
    subtitle: 'Introducing Intelligent Grain Monitoring',
    startSec: 55,
    endSec: 85,
    cameraDirection: 'Smooth tracking shot past stainless sensor probes with UI overlay',
    lightingTone: 'Clean natural warehouse illumination with warm amber telemetry accents',
    musicMood: 'innovation',
    primaryImage: FILM_IMAGES.smartSensors,
    voiceOver:
      'Introducing Grain Guard, an intelligent grain monitoring concept designed to identify potential spoilage risks early by combining sensor monitoring, data analysis and smart alerts.',
    onScreenHeadlines: [
      'GRAIN GUARD',
      'A smart storage monitoring solution that helps identify potential spoilage risks early.',
    ],
    keyPoints: [
      'Sensor-Based Monitoring',
      'AI Risk Analysis',
      'Smart Alerts',
      'Warehouse Health Monitoring',
    ],
  },
  {
    id: 'scene-4',
    number: '04',
    title: 'How Grain Guard Works',
    subtitle: 'Four Connected Stages from Probe to Action',
    startSec: 85,
    endSec: 125,
    cameraDirection: 'Technical cross-section sequence connecting hardware probes to cloud AI',
    lightingTone: 'Crisp studio calibration dark stage paired with live sensor framing',
    musicMood: 'pulse',
    primaryImage: FILM_IMAGES.smartSensors,
    secondaryImage: FILM_IMAGES.warehouseSunbeams,
    voiceOver:
      'Grain Guard works across four connected steps. Multi-depth probes sense temperature, humidity and moisture inside grain stacks. Sensor readings stream continuously to our analytics hub, where AI evaluates micro-climate trends and triggers early alerts before spoilage begins.',
    onScreenHeadlines: [
      'STEP 1 – SENSING',
      'STEP 2 – DATA COLLECTION',
      'STEP 3 – AI RISK ANALYSIS',
      'STEP 4 – SMART ALERTS & ACTION',
    ],
    keyPoints: [
      'Step 1: Temperature, relative humidity, and grain moisture probes',
      'Step 2: Real-time telemetry ingestion across warehouse bays',
      'Step 3: Predictive dew-point and fungal risk trajectory scoring',
      'Step 4: Instant mobile alert and targeted aeration trigger',
    ],
  },
  {
    id: 'scene-5',
    number: '05',
    title: 'Warehouse Architecture',
    subtitle: 'Multi-Depth Visibility Across Storage Bays',
    startSec: 125,
    endSec: 185,
    cameraDirection: 'Architectural cutaway panning across monitored storage zones',
    lightingTone: 'Balanced engineering darkroom with calibrated emerald and amber signals',
    musicMood: 'telemetry',
    primaryImage: FILM_IMAGES.warehouseSunbeams,
    secondaryImage: FILM_IMAGES.smartSensors,
    voiceOver:
      'Inside large storage facilities, dangerous hotspots often develop meters beneath the surface where manual checks cannot reach. By continuously mapping temperature and moisture across every bay and depth, Grain Guard turns blind storage into clear, actionable insight.',
    onScreenHeadlines: [
      'MULTI-DEPTH THERMAL MAPPING',
      'BAY-BY-BAY MOISTURE EQUILIBRIUM',
      '48–72 HOUR EARLY WARNING WINDOW',
    ],
    keyPoints: [
      'Sub-surface probe arrays at 0.5m, 1.5m, and 3.0m grain depths',
      'Automated anomaly isolation per storage bay without halting operations',
      'Historical trend retention for auditability and grain quality grading',
    ],
  },
  {
    id: 'scene-6',
    number: '06',
    title: 'Real-World Impact',
    subtitle: 'Protecting Harvests, Farmers & Food Security',
    startSec: 185,
    endSec: 245,
    cameraDirection: 'Sweeping exterior twilight dolly across modern grain logistics hub',
    lightingTone: 'Warm architectural facility glow against deep indigo dusk sky',
    musicMood: 'impact',
    primaryImage: FILM_IMAGES.hubDusk,
    secondaryImage: FILM_IMAGES.sunriseHarvest,
    voiceOver:
      'Every ton of grain safeguarded means higher income for farmers, lower post-harvest waste for cooperatives, and stronger food security. Targeted early intervention also reduces unnecessary fumigation and cuts aeration energy use across entire facilities.',
    onScreenHeadlines: [
      'LESS POST-HARVEST LOSS',
      'HIGHER FARMER & MILLING VALUE',
      'TARGETED LOW-ENERGY AERATION',
      'STRONGER NATIONAL FOOD SECURITY',
    ],
    keyPoints: [
      'Up to 48–72 hour lead time before irreversible mold or insect proliferation',
      'Designed for rural godowns, FCI depots, and commercial grain silos',
      'Reduces reactive chemical fumigation by catching moisture spikes early',
    ],
  },
  {
    id: 'scene-7',
    number: '07',
    title: 'Innovation Pitch Finale',
    subtitle: 'Smart Storage. Early Detection. Less Grain Loss.',
    startSec: 245,
    endSec: 300,
    cameraDirection: 'Slow elevated pull-back from illuminated hub back to golden sunrise horizon',
    lightingTone: 'Hopeful twilight-to-dawn warm golden radiance',
    musicMood: 'finale',
    primaryImage: FILM_IMAGES.hubDusk,
    secondaryImage: FILM_IMAGES.sunriseHarvest,
    voiceOver:
      'Built for real-world scalability—from community storage cooperatives to regional grain reserves—Grain Guard brings intelligent early detection to the heart of agricultural storage. Smart storage. Early detection. Less grain loss. Thank you.',
    onScreenHeadlines: [
      'GRAIN GUARD',
      'AI-Powered Early Detection of Grain Spoilage',
      'Smart Storage. Early Detection. Less Grain Loss.',
      'IIT Bombay Innovation Hackathon',
    ],
    keyPoints: [
      'Modular wireless sensor retrofits for existing grain warehouses',
      'Edge-ready AI inference for low-connectivity rural storage centers',
      'Presented for the Student Innovation Hackathon at IIT Bombay',
    ],
  },
];

export const SCENE4_STEPS = [
  {
    step: 'Step 01',
    title: 'Sensing',
    metric: '26.4 °C · 74.2 %RH · 14.1 %MC',
    summary:
      'Multi-depth probes measure core grain temperature, interstitial humidity, and moisture content inside storage heaps.',
  },
  {
    step: 'Step 02',
    title: 'Data Collection',
    metric: '12 Nodes · 30s Telemetry Cadence',
    summary:
      'Sensor readings stream wirelessly to the Grain Guard edge gateway with zero manual probing required.',
  },
  {
    step: 'Step 03',
    title: 'AI Risk Analysis',
    metric: 'Risk Index 0.78 · +56h Forecast',
    summary:
      'Time-series anomaly detection models dew-point convergence and fungal spoilage velocity before visible damage.',
  },
  {
    step: 'Step 04',
    title: 'Smart Alerts',
    metric: 'Bay B2 Alert · Aeration Active',
    summary:
      'Warehouse supervisors receive instant mobile alerts with exact bay coordinates and recommended ventilation action.',
  },
];

export function formatTimecode(seconds: number): string {
  const clamped = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
