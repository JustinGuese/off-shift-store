export type ItemKind = 'product' | 'bundle';
export type Phase = 'morning' | 'afternoon' | 'dusk' | 'evening' | 'glow' | 'night';

export interface CatalogItem {
  slug: string;              // URL slug AND funnel product key (sites.yaml stripe.prices key)
  kind: ItemKind;
  name: string;              // "LED Light Face Mask"
  priceUsd: number;          // e.g. 89.99
  ritualTime: string;        // "22:00"
  phase: Phase;              // light phase of its homepage chapter
  chapterTitle: string;      // "The glow"
  tagline: string;           // ≤ 60 chars
  story: string;             // 1–2 sentences for the homepage chapter
  description: string[];     // 2–4 short paragraphs for the product page
  howToUse: string[];        // 3–5 steps
  specs: { label: string; value: string }[];   // only facts from cj-manifest.json
  inBox: string[];
  images: string[];          // public paths, best first (from cj-manifest.json)
  videos?: ProductVideo[];  // products only: UGC clips, shown first in the product-page gallery (never used as og/card image)
  lifestyleImage?: string;  // products only: in-use photo for the homepage chapter
  job?: string;             // products only: 2–3 word job for the homepage product strip
  includes?: string[];       // bundles only: product slugs
  size?: 'S' | 'M' | 'L';    // bundles only: Night Off size
  label?: string;           // bundles only: plain-words name of the set, e.g. "Neck + Eyes"
}

export interface ProductVideo {
  src: string;     // public path to .mp4
  poster: string;  // public path to still frame (thumbnail + poster)
  label: string;   // accessible description
}

export const catalog: CatalogItem[] = [
  {
    slug: 'posture-brace',
    kind: 'product',
    name: 'Smart Posture Reminder',
    priceUsd: 29.99,
    ritualTime: '11:40',
    phase: 'morning',
    chapterTitle: 'The lean',
    job: 'Sit back',
    tagline: 'A gentle vibration reminder for long desk sessions',
    story: 'Shoulders slowly creep toward the screen by late morning. A soft buzz reminds you to sit back and reset.',
    description: [
      'Engineered for long desk sessions, this lightweight sensor sits between your shoulder blades. An integrated angle sensor monitors your upper back tilt in real time.',
      'When your angle slips past your chosen threshold, the unit delivers a gentle vibration pulse. It serves as an intuitive nudge to sit tall without rigid bars or forced tension.',
      'Elastic, adjustable straps fit comfortably over or under your everyday clothes, helping you maintain screen awareness throughout the workday.',
    ],
    howToUse: [
      'Slip the elastic straps over your shoulders and adjust until snug yet comfortable.',
      'Sit tall in a neutral posture and press the power button to set your baseline angle.',
      'Work naturally at your desk; feel a gentle buzz whenever your tilt exceeds the chosen threshold.',
      'Take a breath, reset your shoulders back, and let the counter track your daily awareness.',
    ],
    specs: [
      { label: 'Sensing Angle', value: '5° to 50° adjustable threshold' },
      { label: 'Feedback', value: 'Gentle vibration alert' },
      { label: 'Display', value: 'Integrated LED reminder counter' },
      { label: 'Battery', value: 'Built-in rechargeable battery' },
      { label: 'Straps', value: 'High-elasticity adjustable shoulder bands' },
    ],
    inBox: ['Posture sensor x1', 'Elastic harness straps', 'User manual'],
    images: [
      '/img/products/posture-brace/01.jpg',
      '/img/products/posture-brace/02.png',
      '/img/products/posture-brace/03.jpg',
      '/img/products/posture-brace/04.jpg',
      '/img/products/posture-brace/05.jpg',
      '/img/products/posture-brace/06.jpg',
    ],
    lifestyleImage: '/img/products/posture-brace/lifestyle.jpg',
    videos: [
      { src: '/img/products/posture-brace/ugc_crouching.mp4', poster: '/img/products/posture-brace/ugc_crouching.jpg', label: 'Video: wearing the posture reminder at a desk' },
      { src: '/img/products/posture-brace/ugc_backpain.mp4', poster: '/img/products/posture-brace/ugc_backpain.jpg', label: 'Video: a desk worker talks about the posture reminder' },
    ],
  },
  {
    slug: 'neck-massager',
    kind: 'product',
    name: 'EMS Pulse Neck Massager',
    priceUsd: 34.99,
    ritualTime: '18:30',
    phase: 'dusk',
    chapterTitle: 'Ritual: warmth',
    job: 'Neck warmth',
    tagline: 'Targeted soothing warmth and gentle rhythmic pulses',
    story: 'Laptop shut. Fifteen minutes of warmth and gentle pulses where the day collected, right at the base of your neck.',
    description: [
      'When the laptop closes, give your neck the transition it deserves. This ergonomic collar rests lightly around your shoulders, delivering gentle rhythmic micro-current pulses through dual contact pads.',
      'Built-in heating warms within seconds to provide cozy, comforting heat directly against the nape of your neck.',
      'Weighing roughly 100 grams, it allows complete freedom of movement while you prepare dinner, read a book, or ease into your evening.',
    ],
    howToUse: [
      'Moisturize the back of your neck with a damp cloth or lotion for smooth contact.',
      'Place the flexible collar gently around your neck.',
      'Power on and start on the lowest pulse setting to acclimate.',
      'Select your preferred rhythm and temperature mode, then unwind for a 15-minute cycle.',
    ],
    specs: [
      { label: 'Modes', value: '4 rhythm modes plus combination mode' },
      { label: 'Intensity', value: '12 adjustable intensity levels' },
      { label: 'Warmth', value: 'Fast-warming thermal pads' },
      { label: 'Timer', value: '15-minute automatic shut-off' },
      { label: 'Weight', value: 'Approx. 100 g' },
      { label: 'Charging', value: 'USB rechargeable' },
    ],
    inBox: ['Neck massager x1', 'USB charging cable', 'User manual'],
    images: [
      '/img/products/neck-massager/01.jpg',
      '/img/products/neck-massager/03.jpg',
      '/img/products/neck-massager/04.jpg',
      '/img/products/neck-massager/05.jpg',
    ],
    lifestyleImage: '/img/products/neck-massager/lifestyle.jpg',
    videos: [
      { src: '/img/products/neck-massager/ugc_neckmassager.mp4', poster: '/img/products/neck-massager/ugc_neckmassager.jpg', label: 'Video: unwinding on the sofa with the neck massager' },
    ],
  },
  {
    slug: 'scalp-massager',
    kind: 'product',
    name: 'Eight-Claw Scalp Massager',
    priceUsd: 29.99,
    ritualTime: '21:00',
    phase: 'evening',
    chapterTitle: 'Ritual: slow down',
    job: 'Scalp reset',
    tagline: 'Rhythmic vibration claws for a five-minute head reset',
    story: 'A five-minute quiet reset as the evening deepens. Eight flexible claws glide through hair with rhythmic vibration.',
    description: [
      'Step away from notifications and reset a busy mind. Eight flexible curved claws follow the contour of your head to deliver gentle, rhythmic vibration.',
      'Lightweight and operated with a single touch, it turns a quiet five-minute pause into a grounding sensory ritual.',
      'Detachable claws make it effortless to pack, tuck into a bedside drawer, or use on the neck and shoulders whenever you want to unwind.',
    ],
    howToUse: [
      'Sit comfortably and rest the claws gently over your scalp.',
      'Press the power button once to begin the rhythmic vibration.',
      'Slowly glide the claws across the crown, temples, and base of the skull for 5 to 10 minutes.',
      'Press the power button to switch off and store.',
    ],
    specs: [
      { label: 'Design', value: '8 arc-shaped contouring claws' },
      { label: 'Operation', value: 'One-touch button control' },
      { label: 'Portability', value: 'Detachable claws for compact storage' },
      { label: 'Weight', value: 'Approx. 161 g' },
      { label: 'Dimensions', value: 'Approx. 20 x 30 cm' },
    ],
    inBox: ['Head massager unit x1', 'Detachable claws', 'User manual'],
    images: [
      '/img/products/scalp-massager/01.jpg',
      '/img/products/scalp-massager/02.jpg',
      '/img/products/scalp-massager/03.jpg',
      '/img/products/scalp-massager/04.jpg',
      '/img/products/scalp-massager/05.jpg',
      '/img/products/scalp-massager/06.jpg',
      '/img/products/scalp-massager/07.jpg',
    ],
    lifestyleImage: '/img/products/scalp-massager/lifestyle.jpg',
  },
  {
    slug: 'red-light-mask',
    kind: 'product',
    name: 'LED Light Face Mask',
    priceUsd: 89.99,
    ritualTime: '22:00',
    phase: 'glow',
    chapterTitle: 'The glow',
    job: 'Soft light',
    tagline: 'Seven tones of light to drench your evening wind-down',
    story: 'Ten minutes, eyes closed, phone face-down. Seven tones of soft light and nothing left to answer.',
    description: [
      'Our hero evening ritual piece. Designed for quiet bedtime hours, this full-coverage light mask wraps the face and neck in calming wavelengths.',
      'Equipped with 142 integrated LEDs—90 across the facial shield and 52 along the neck collar—it offers seven selectable light tones controlled by a single intuitive button.',
      'Contoured silicone eye surrounds let you relax without eye strain while the ambient glow helps you mark the final boundary between screen time and rest.',
    ],
    howToUse: [
      'Cleanse and dry your face thoroughly before beginning your evening ritual.',
      'Secure the mask comfortably around your face and position the neck piece.',
      'Long-press the button to activate the LEDs, then short-press to cycle to your preferred light tone.',
      'Lie back, close your eyes, and enjoy 15 to 20 minutes of serene light before turning off.',
    ],
    specs: [
      { label: 'LED Array', value: '142 LEDs (90 face, 52 neck)' },
      { label: 'Light Spectrum', value: '7 selectable light colors plus auto-cycle' },
      { label: 'Controls', value: 'One-touch single button operation' },
      { label: 'Eye Comfort', value: 'Soft silicone eye surround protection' },
      { label: 'Power', value: 'USB rechargeable, 40-minute quick charge' },
      { label: 'Dimensions', value: 'Mask 240 x 190 mm; neck piece 150 x 75 mm' },
    ],
    inBox: ['LED face mask x1', 'Neck piece attachment x1', 'USB charging cable', 'User manual'],
    images: [
      '/img/products/red-light-mask/01.jpg',
      '/img/products/red-light-mask/03.jpg',
      '/img/products/red-light-mask/04.jpg',
    ],
    lifestyleImage: '/img/products/red-light-mask/lifestyle.jpg',
  },
  {
    slug: 'heated-eye-mask',
    kind: 'product',
    name: 'Heated Blackout Eye Mask',
    priceUsd: 34.99,
    ritualTime: '22:30',
    phase: 'night',
    chapterTitle: 'Ritual: lights out',
    job: 'Warm darkness',
    tagline: 'Constant soothing warmth and complete darkness',
    story: 'Warmth over closed eyes, total darkness, and a timer that switches itself off. The last thing before lights out.',
    description: [
      'After eight hours of monitor glare, grant your eyes complete sensory rest. This contoured velvet eye mask pairs total light blackout with comforting, constant warmth.',
      'Maintains a steady temperature of approximately 45°C across the eye contours, accompanied by gentle vibration modes to soothe screen fatigue.',
      'The 3D sculpted eye cavities prevent any pressure on your eyelids, and an automatic 15-minute shut-off lets you drift off to sleep without interruption.',
    ],
    howToUse: [
      'Adjust the headband for a snug, pressure-free fit over your eyes.',
      'Turn on the thermal heating mode and choose gentle vibration if desired.',
      'Recline in bed or on your sofa as the soothing warmth eases tired eyes.',
      'Drift off peacefully knowing the device automatically powers off after 15 minutes.',
    ],
    specs: [
      { label: 'Warmth', value: 'Constant temperature at approx. 45°C' },
      { label: 'Modes', value: 'Soothing heat, vibration rhythm, cold compress ready' },
      { label: 'Fabric', value: 'Soft breathable velvet with 3D contoured eye cavity' },
      { label: 'Timer', value: '15-minute automatic sleep shut-off' },
      { label: 'Battery', value: 'Built-in USB rechargeable battery' },
    ],
    inBox: ['Heated eye mask x1', 'Gel cold pack insert', 'USB charging cable', 'User manual'],
    images: [
      '/img/products/heated-eye-mask/01.jpg',
      '/img/products/heated-eye-mask/02.jpg',
      '/img/products/heated-eye-mask/03.jpg',
      '/img/products/heated-eye-mask/04.jpg',
      '/img/products/heated-eye-mask/05.jpeg',
      '/img/products/heated-eye-mask/06.jpeg',
    ],
    lifestyleImage: '/img/products/heated-eye-mask/lifestyle.jpg',
  },
  {
    slug: 'night-off-s',
    kind: 'bundle',
    size: 'S',
    label: 'Neck + Eyes',
    name: 'Night Off S',
    priceUsd: 54.99,
    ritualTime: '23:00',
    phase: 'night',
    chapterTitle: 'Night Off',
    tagline: 'Warmth after work, warmth at lights out.',
    story: 'Warmth for the neck when the laptop shuts, warmth for the eyes when the lights go out.',
    description: [
      'The small one. Two pieces for the two moments that matter most: right after work, and right before sleep.',
      'The EMS Pulse Neck Massager for fifteen warm minutes when the laptop closes. The Heated Blackout Eye Mask for the last fifteen minutes of the day.',
      'Shipped together, free US shipping, 30-day returns.',
    ],
    howToUse: [
      'Laptop shut: neck massager on, lowest setting, fifteen minutes.',
      'Lights out: heated eye mask on. It switches itself off after fifteen minutes.',
    ],
    specs: [
      { label: 'Includes', value: 'EMS Pulse Neck Massager + Heated Blackout Eye Mask' },
      { label: 'Shipping', value: 'Free US standard shipping (7–13 business days)' },
    ],
    inBox: [
      'EMS Pulse Neck Massager x1',
      'Heated Blackout Eye Mask x1',
      'Gel cold pack insert, USB cables and manuals',
    ],
    images: [
      '/img/products/neck-massager/01.jpg',
      '/img/products/heated-eye-mask/01.jpg',
    ],
    includes: ['neck-massager', 'heated-eye-mask'],
  },
  {
    slug: 'night-off-m',
    kind: 'bundle',
    size: 'M',
    label: 'The Evening',
    name: 'Night Off M',
    priceUsd: 74.99,
    ritualTime: '23:00',
    phase: 'night',
    chapterTitle: 'Night Off',
    tagline: 'Neck, scalp and eyes: the whole evening.',
    story: 'Everything in S, plus five slow minutes of scalp massage in the middle of the evening.',
    description: [
      'The middle one. Everything in Night Off S, plus the Eight-Claw Scalp Massager.',
      'Neck warmth after work, a five-minute head reset around nine, eye warmth at lights out. Three small moments that turn a weeknight into an evening off.',
      'Shipped together, free US shipping, 30-day returns.',
    ],
    howToUse: [
      'Laptop shut: neck massager, fifteen minutes.',
      'Around nine: scalp massager, five slow minutes.',
      'Lights out: heated eye mask until it switches itself off.',
    ],
    specs: [
      { label: 'Includes', value: 'Neck Massager + Scalp Massager + Heated Eye Mask' },
      { label: 'Shipping', value: 'Free US standard shipping (7–13 business days)' },
    ],
    inBox: [
      'EMS Pulse Neck Massager x1',
      'Eight-Claw Scalp Massager x1',
      'Heated Blackout Eye Mask x1',
      'Gel cold pack insert, USB cables and manuals',
    ],
    images: [
      '/img/products/scalp-massager/01.jpg',
      '/img/products/neck-massager/01.jpg',
      '/img/products/heated-eye-mask/01.jpg',
    ],
    includes: ['neck-massager', 'scalp-massager', 'heated-eye-mask'],
  },
  {
    slug: 'night-off-l',
    kind: 'bundle',
    size: 'L',
    label: 'Everything',
    name: 'Night Off L',
    priceUsd: 159.99,
    ritualTime: '23:00',
    phase: 'night',
    chapterTitle: 'Night Off',
    tagline: 'All five, desk to lights out.',
    story: 'All five. The full evening, from the first nudge at your desk to the last light before sleep.',
    description: [
      'The whole thing. All five Off-Shift pieces, including the LED Light Face Mask.',
      'A posture nudge during the workday, neck warmth when the laptop shuts, a scalp reset around nine, ten minutes of soft light, and warm darkness at lights out.',
      'The biggest saving of the three. Shipped together, free US shipping, 30-day returns.',
    ],
    howToUse: [
      'Workday: wear the posture reminder and let it nudge you to sit back.',
      'Laptop shut: neck massager, fifteen minutes.',
      'Around nine: scalp massager, five slow minutes.',
      'Around ten: LED light mask, eyes closed, ten minutes.',
      'Lights out: heated eye mask until it switches itself off.',
    ],
    specs: [
      { label: 'Includes', value: 'All five Off-Shift pieces' },
      { label: 'Shipping', value: 'Free US standard shipping (7–13 business days)' },
    ],
    inBox: [
      'Smart Posture Reminder x1',
      'EMS Pulse Neck Massager x1',
      'Eight-Claw Scalp Massager x1',
      'LED Light Face Mask with neck piece x1',
      'Heated Blackout Eye Mask x1',
      'Gel cold pack insert, USB cables and manuals',
    ],
    images: [
      '/img/products/red-light-mask/01.jpg',
      '/img/products/neck-massager/01.jpg',
      '/img/products/scalp-massager/01.jpg',
      '/img/products/heated-eye-mask/01.jpg',
      '/img/products/posture-brace/01.jpg',
    ],
    includes: ['posture-brace', 'neck-massager', 'scalp-massager', 'red-light-mask', 'heated-eye-mask'],
  },
];

export const products: CatalogItem[] = catalog.filter((item) => item.kind === 'product');

export const bundles: CatalogItem[] = catalog.filter((item) => item.kind === 'bundle');

export function getItem(slug: string): CatalogItem | undefined {
  return catalog.find((item) => item.slug === slug);
}

/** What a bundle's pieces cost bought separately. */
export function bundleSum(b: CatalogItem): number {
  return Number(
    (b.includes ?? []).reduce((sum, slug) => sum + (getItem(slug)?.priceUsd ?? 0), 0).toFixed(2)
  );
}

export function bundleSavings(b: CatalogItem): number {
  if (b.kind !== 'bundle' || !b.includes) {
    return 0;
  }
  const sumSingles = b.includes.reduce((sum, slug) => {
    const item = getItem(slug);
    return sum + (item ? item.priceUsd : 0);
  }, 0);
  return Number(Math.max(0, sumSingles - b.priceUsd).toFixed(2));
}
