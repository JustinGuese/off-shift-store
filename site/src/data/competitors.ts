// Transcribed from data/research_science_competitors_2026-11-30.md, section 7.
// Specs are brand-stated; "FDA" wording lives only in regulatoryStatus.

export type CompetitorCategory = 'led-mask' | 'posture' | 'eye-mask' | 'neck' | 'scalp';

export interface Competitor {
  id: string;
  category: CompetitorCategory;
  brand: string;
  name: string;               // product name as on the brand site
  listPriceUsd: number;
  promoPriceUsd?: number;     // price seen on 2026-11-30 if any
  specs: string[];            // brand-stated headline specs
  regulatoryStatus?: string;  // only if the file says so
  url: string;                // 'Verified at' URL
  notVerified?: string[];     // items the file marks not verified
}

export const checkedOn = '2026-11-30';

export const priceNote =
  'Prices checked on the brands\' US stores on 2026-11-30 (Cyber Monday). Sale prices are temporary and all prices change.';

export const competitors: Competitor[] = [
  // ---------------------------------------------------------------- LED face masks
  {
    id: 'currentbody-series-3',
    category: 'led-mask',
    brand: 'CurrentBody',
    name: 'CurrentBody Skin LED Red Light Therapy Face Mask: Series 3',
    listPriceUsd: 569.99,
    specs: [
      '750 LEDs',
      '6 wavelengths: 633, 830, 1072, 415, 532, 590 nm',
      '10-minute sessions',
      'Face & Neck Kit: $971.99',
    ],
    regulatoryStatus: 'FDA-cleared (per brand)',
    url: 'https://www.currentbody.us/products/currentbody-skin-led-light-therapy-mask',
  },
  {
    id: 'omnilux-contour-face',
    category: 'led-mask',
    brand: 'Omnilux',
    name: 'Omnilux Contour Face',
    listPriceUsd: 395.0,
    promoPriceUsd: 315.0,
    specs: ['132 LEDs', 'Red 633 nm + near-infrared 830 nm', 'Flexible mask'],
    regulatoryStatus: '"FDA Cleared for the treatment of full face wrinkles" (per brand)',
    url: 'https://omniluxled.com/products/omnilux-contour-face',
    notVerified: ['Session time'],
  },
  {
    id: 'drx-spectralite-faceware-pro',
    category: 'led-mask',
    brand: 'Dr. Dennis Gross',
    name: 'DRx SpectraLite FaceWare Pro',
    listPriceUsd: 455.0,
    promoPriceUsd: 318.5,
    specs: ['3-minute sessions with auto shut-off', 'Red, blue, or red + blue modes'],
    regulatoryStatus: 'FDA-cleared (per brand)',
    url: 'https://www.drdennisgross.com/drx-spectralite-faceware-pro-3-minute-led-device/695866568117.html',
    notVerified: ['LED count', 'Exact wavelengths'],
  },

  // ---------------------------------------------------------------- Posture trainers
  {
    id: 'upright-go-2',
    category: 'posture',
    brand: 'UPRIGHT',
    name: 'UPRIGHT GO 2',
    listPriceUsd: 99.95,
    promoPriceUsd: 79.0,
    specs: [
      '2 movement sensors',
      'Vibration feedback when you slouch',
      'Adhesive or necklace wear',
      'Up to 12-day battery',
      '30-day app sync',
    ],
    url: 'https://get.uprightpose.com/products/upright-go2',
  },
  {
    id: 'upright-go-s',
    category: 'posture',
    brand: 'UPRIGHT',
    name: 'Upright GO S',
    listPriceUsd: 79.95,
    promoPriceUsd: 59.0,
    specs: ['1 movement sensor', 'Vibration feedback', 'Adhesive only', '7-day app sync'],
    url: 'https://get.uprightpose.com/products/upright-go-s',
    notVerified: ['Battery life'],
  },

  // ---------------------------------------------------------------- Heated eye masks / eye massagers
  {
    id: 'therabody-smartgoggles-gen-2',
    category: 'eye-mask',
    brand: 'Therabody',
    name: 'SmartGoggles (2nd Gen)',
    listPriceUsd: 219.99,
    promoPriceUsd: 159.99,
    specs: [
      'Heat + vibration + compression massage',
      'Built-in heart-rate sensor that sets the vibration rhythm',
      '"100% blackout" design',
      'Sessions "15 minutes or less"',
    ],
    url: 'https://www.therabody.com/products/smart-goggles-gen-2',
    notVerified: ['Heat temperature', 'Battery life'],
  },
  {
    id: 'renpho-eyeris-zen',
    category: 'eye-mask',
    brand: 'RENPHO',
    name: 'Eyeris Zen Eye Massager',
    listPriceUsd: 95.99,
    promoPriceUsd: 89.99,
    specs: ['Heat + compression ("Quiet Heat & Compression")', 'Built-in soundscapes', '3 modes'],
    url: 'https://renpho.com/products/eyeris-zen-eye-massager',
    notVerified: ['Heat temperature'],
  },

  // ---------------------------------------------------------------- Neck massagers
  {
    id: 'comfier-cf-6322',
    category: 'neck',
    brand: 'Comfier',
    name: 'Portable Intelligent Electric Pulse Neck Massager with Heat – CF-6322',
    listPriceUsd: 81.99,
    promoPriceUsd: 69.99,
    specs: [
      '6 modes and 15 EMS intensity levels',
      'Heat 100.4–118.4 °F with 15-minute auto-off',
      '1200 mAh rechargeable battery',
      'Remote control',
    ],
    url: 'https://www.comfier.com/products/comfier-portable-intelligent-electric-pulse-neck-massager-with-heat-for-pain-relief-cf-6322',
  },
  {
    id: 'comfier-cf-6812',
    category: 'neck',
    brand: 'Comfier',
    name: 'Upgrade Cordless Neck Massager with Heat – CF-6812',
    listPriceUsd: 75.99,
    specs: ['Cordless', 'Heated shiatsu kneading heads', '3 modes × 3 speeds', '10-minute auto-off'],
    url: 'https://www.comfier.com/products/shiatsu-neck-and-shoulder-massager-6812',
  },

  // ---------------------------------------------------------------- Scalp massagers
  {
    id: 'breo-s3',
    category: 'scalp',
    brand: 'Breo',
    name: 'Breo S3 Scalp Massager',
    listPriceUsd: 239.99,
    promoPriceUsd: 159.99,
    specs: ['850 nm red light', '72 massage bristles', 'IPX7 waterproof (shower use)'],
    url: 'https://us.breo.com/products/scalp3-trilogy-massager',
    notVerified: [
      'Brand claim of hair growth in 56 days ("clinically proven"); no supporting study was checked',
      'Brand mention of "EMS microcurrents"',
    ],
  },
];
