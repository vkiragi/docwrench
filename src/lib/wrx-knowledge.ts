// Hand-curated baseline specs for the 2008-2010 USDM Subaru WRX
// (narrowbody, non-STI, EJ255 2.5L turbo). Sources are publicly available;
// each entry's source field is what gets cited to the user.
import type { KnowledgeChunk } from './types';

const RETRIEVED = '2026-05-07';

const APPLIES = {
  make: 'Subaru',
  model: 'WRX',
  years: [2008, 2009, 2010],
  excludeTrims: ['STI'],
  excludeBody: ['widebody'],
} as const;

export const wrxKnowledge: KnowledgeChunk[] = [
  // — Engine fluids & service intervals —
  {
    id: 'oil-capacity-08-10-wrx',
    category: 'fluid',
    subcategory: 'engine-oil',
    title: 'Engine oil — capacity & viscosity',
    content:
      'The 2008-2010 USDM WRX (EJ255 turbocharged 2.5L H4) takes 4.4 US qt (4.2 L) with filter change. Subaru recommends 5W-30 SAE for normal climates per the owner manual, API SM rating or higher.',
    source: {
      type: 'official',
      publisher: 'Subaru of America',
      title: '2009 Impreza/WRX Owner Manual — Section 11 (Maintenance)',
      retrievedAt: RETRIEVED,
    },
    appliesTo: { ...APPLIES },
  },
  {
    id: 'oil-change-interval-08-10-wrx',
    category: 'service-interval',
    subcategory: 'engine-oil',
    title: 'Engine oil change interval',
    content:
      "Subaru's severe-service interval for the 2008-2010 WRX is 3,750 mi or 6 months. Normal-service interval is 7,500 mi or 12 months. The turbo + boxer combination plus typical WRX driving (short trips, hard use) puts most owners on the severe schedule.",
    source: {
      type: 'official',
      publisher: 'Subaru of America',
      title: '2009 Impreza/WRX Owner Manual — Maintenance Schedule',
      retrievedAt: RETRIEVED,
    },
    appliesTo: { ...APPLIES },
  },
  {
    id: 'coolant-spec-08-10-wrx',
    category: 'fluid',
    subcategory: 'coolant',
    title: 'Engine coolant spec & system capacity',
    content:
      'Use Subaru Super Coolant (long-life, blue-green, pre-mixed) — Subaru part SOA868V9210 (1 gal). Total cooling system capacity is approximately 2.1 US gal (8.0 L) including reservoir. Do not mix with conventional green ethylene-glycol coolant.',
    source: {
      type: 'official',
      publisher: 'Subaru of America',
      title: '2009 Impreza/WRX Owner Manual — Cooling System',
      retrievedAt: RETRIEVED,
    },
    appliesTo: { ...APPLIES },
  },

  // — Drivetrain fluids —
  {
    id: 'mt-fluid-08-10-wrx',
    category: 'fluid',
    subcategory: 'transmission',
    title: 'Manual transmission fluid (5MT TY758)',
    content:
      'The non-STI 5-speed manual (TY758) takes API GL-5 75W-90 gear oil; capacity is approximately 3.7 US qt (3.5 L). Subaru Extra-S MT or any quality GL-5 75W-90 is acceptable. This is a different specification from the rear differential.',
    source: {
      type: 'official',
      publisher: 'Subaru of America',
      title: '2009 Impreza/WRX Owner Manual — Section 11',
      retrievedAt: RETRIEVED,
    },
    appliesTo: { ...APPLIES },
  },
  {
    id: 'rear-diff-fluid-08-10-wrx',
    category: 'fluid',
    subcategory: 'differential',
    title: 'Rear differential fluid',
    content:
      'Rear differential takes API GL-5 75W-90 hypoid gear oil; capacity is approximately 0.8 US qt (0.75 L). The narrowbody non-STI WRX uses an open or viscous diff (not the helical/Torsen LSD on STI), so no LSD friction modifier is required.',
    source: {
      type: 'official',
      publisher: 'Subaru of America',
      title: '2009 Impreza/WRX Owner Manual — Drivetrain Maintenance',
      retrievedAt: RETRIEVED,
    },
    appliesTo: { ...APPLIES },
  },
  {
    id: 'brake-fluid-08-10-wrx',
    category: 'fluid',
    subcategory: 'brake',
    title: 'Brake fluid spec',
    content:
      'Use DOT 3 brake fluid (DOT 4 is acceptable as a higher-spec substitute). Subaru recommends a complete bleed every 30 months / 30,000 mi as severe-service maintenance. Never mix DOT 5 silicone-based fluid with DOT 3/4.',
    source: {
      type: 'official',
      publisher: 'Subaru of America',
      title: '2009 Impreza/WRX Owner Manual — Brake System',
      retrievedAt: RETRIEVED,
    },
    appliesTo: { ...APPLIES },
  },

  // — Torques —
  {
    id: 'lugnut-torque-08-10-wrx',
    category: 'torque',
    subcategory: 'wheels',
    title: 'Wheel lug nut torque',
    content:
      'Tighten wheel lug nuts to 89 lb-ft (120 Nm) in a star/cross pattern. Re-torque after 50 mi following any wheel installation or rotation.',
    source: {
      type: 'official',
      publisher: 'Subaru of America',
      title: '2009 Impreza/WRX Owner Manual — Tires & Wheels',
      retrievedAt: RETRIEVED,
    },
    appliesTo: { ...APPLIES },
  },
  {
    id: 'spark-plug-08-10-wrx',
    category: 'torque',
    subcategory: 'spark-plug',
    title: 'Spark plugs — OEM part, gap, torque',
    content:
      'OEM spark plug for the EJ255 (2008-2010 WRX) is NGK SILFR6A11 (laser-iridium). Gap spec is 0.030 in (0.76 mm) — verify with a feeler gauge before installation, since pre-gapped plugs sometimes shift in shipping. Torque to 13 lb-ft (17.6 Nm). Recommended replacement interval is 60,000 mi.',
    source: {
      type: 'official',
      publisher: 'NGK Spark Plugs / Subaru of America',
      title: 'NGK SILFR6A11 datasheet; 2009 Subaru WRX Owner Manual — Engine',
      retrievedAt: RETRIEVED,
    },
    appliesTo: { ...APPLIES },
  },

  // — Operating —
  {
    id: 'fuel-spec-08-10-wrx',
    category: 'fluid',
    subcategory: 'fuel',
    title: 'Required fuel grade',
    content:
      'The 2008-2010 WRX (EJ255 turbo) requires premium unleaded fuel — 91 AKI / 95 RON minimum. Lower-octane fuel will trigger ECU knock retard, reduce power, and over time risks engine damage. The fuel filler door label reflects this requirement.',
    source: {
      type: 'official',
      publisher: 'Subaru of America',
      title: '2009 Impreza/WRX Owner Manual — Fuel Specifications',
      retrievedAt: RETRIEVED,
    },
    appliesTo: { ...APPLIES },
  },
  {
    id: 'tire-pressure-08-10-wrx',
    category: 'tire',
    subcategory: 'pressure',
    title: 'OEM tire pressure (door placard)',
    content:
      'Per the door-pillar placard for the OEM 235/45R17 fitment on the 2008-2010 WRX: 32 psi front / 30 psi rear (cold). Always defer to the placard on your specific vehicle if it differs, since Subaru changed placard specs across model years and tire sizes.',
    source: {
      type: 'official',
      publisher: 'Subaru of America',
      title: '2009 WRX Door-Pillar Tire Information Placard',
      retrievedAt: RETRIEVED,
    },
    appliesTo: { ...APPLIES },
  },

  // — Engine reference —
  {
    id: 'engine-overview-08-10-wrx',
    category: 'specification',
    subcategory: 'engine',
    title: 'Engine: EJ255 (2008-2010 USDM WRX)',
    content:
      'The 2008-2010 USDM Subaru WRX (narrowbody, non-STI) uses the EJ255 — a 2.5L (2,457 cc) DOHC AVCS turbocharged flat-four. The 2008 model is rated 224 hp at 5,200 rpm and 226 lb-ft at 2,800 rpm. The 2009-2010 model bumps output to 265 hp at 6,000 rpm and 244 lb-ft at 4,000 rpm thanks to a revised turbo housing and ECU calibration. Compression ratio 8.4:1; port fuel injection (not direct).',
    source: {
      type: 'official',
      publisher: 'Subaru of America',
      title: 'Subaru 2009 WRX Specifications Sheet',
      retrievedAt: RETRIEVED,
    },
    appliesTo: { ...APPLIES },
  },
];
