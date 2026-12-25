export type CarId = 'gt3rs' | 'turbo-s' | 'taycan-gt' | 'gt4-rs' | '918-spyder';

export type PowertrainType = 'flat6-na' | 'flat6-tt' | 'ev-dual' | 'flat6-mid' | 'v8-hybrid';

export type PartCategory = 'Powertrain' | 'Chassis' | 'Body' | 'Interior' | 'Electronics';

export interface CarPartSpec {
  id: string;
  name: string;
  category: PartCategory;
  material: string;
  weight: string;
  description: string;
  explodeVec: [number, number, number];
  xrayColor: string;
}

export interface PaintOption {
  id: string;
  name: string;
  hex: string;
  metalness: number;
  roughness: number;
  iridescence?: number;
  price: number;
}

export interface WheelFinishOption {
  id: string;
  name: string;
  hex: string;
  metalness: number;
  roughness: number;
  price: number;
}

export interface CaliperOption {
  id: string;
  name: string;
  hex: string;
  price: number;
}

export interface CarModel {
  id: CarId;
  shortName: string;
  name: string;
  generation: string;
  year: string;
  tagline: string;
  description: string;
  powertrainType: PowertrainType;
  powertrainLabel: string;
  basePrice: number;
  defaultPaint: string;
  defaultCaliper: string;
  defaultWheel: string;
  tintHex: string;
  image: string;
  dimensions: {
    length: number; // meters
    width: number;
    height: number;
    wheelbase: number;
    wheelRadius: number;
    rideHeight: number;
  };
  specs: {
    powerPS: number;
    powerLabel: string;
    torqueNm: number;
    weightKg: number;
    zeroToHundred: number;
    topSpeedKmh: number;
    nurburgring: string;
    redlineRpm: number;
  };
  features: {
    wingStyle: 'swan-neck' | 'ducktail-turbo' | 'taycan-weissach' | 'gt4-swan' | '918-active';
    hasCarbonHood: boolean;
    hasSideStripe: boolean;
    stripeLabel?: string;
    headlightStyle: 'round-911' | 'taycan-4pt' | '918-cluster';
    exhaustStyle: 'center-twin' | 'quad-turbo' | 'none-ev' | 'top-exit-918';
    roofLine: 'coupe-911' | 'sedan-taycan' | 'mid-cayman' | 'targa-918';
  };
  hotspots: Array<{
    id: string;
    partId: string;
    label: string;
    detail: string;
    pos: [number, number, number];
  }>;
}

export const PAINT_OPTIONS: PaintOption[] = [
  { id: 'gt-silver', name: 'GT Silver Metallic', hex: '#B8BEC4', metalness: 0.85, roughness: 0.2, price: 0 },
  { id: 'guards-red', name: 'Guards Red', hex: '#D5001C', metalness: 0.35, roughness: 0.16, price: 0 },
  { id: 'shark-blue', name: 'Shark Blue', hex: '#0071B9', metalness: 0.45, roughness: 0.18, price: 3730 },
  { id: 'python-green', name: 'Python Green', hex: '#1E8A3D', metalness: 0.55, roughness: 0.18, iridescence: 0.25, price: 4220 },
  { id: 'jet-black', name: 'Jet Black Metallic', hex: '#121316', metalness: 0.78, roughness: 0.16, price: 840 },
  { id: 'chalk', name: 'Chalk', hex: '#C9C6BE', metalness: 0.18, roughness: 0.22, price: 3270 },
];

export const WHEEL_OPTIONS: WheelFinishOption[] = [
  { id: 'satin-black', name: 'Satin Black', hex: '#1E1F23', metalness: 0.7, roughness: 0.38, price: 0 },
  { id: 'neodyme', name: 'Satin Neodyme', hex: '#9E8560', metalness: 0.88, roughness: 0.28, price: 1290 },
  { id: 'dark-silver', name: 'Dark Silver Forged', hex: '#777C84', metalness: 0.92, roughness: 0.24, price: 680 },
  { id: 'platinum', name: 'Magnesium Platinum', hex: '#C4C8CE', metalness: 0.95, roughness: 0.18, price: 3450 },
];

export const CALIPER_OPTIONS: CaliperOption[] = [
  { id: 'red', name: 'Guards Red Steel', hex: '#D5001C', price: 0 },
  { id: 'yellow', name: 'PCCB Speed Yellow', hex: '#EAB308', price: 9210 },
  { id: 'acid-green', name: 'Acid Green Hybrid', hex: '#A3E635', price: 2450 },
  { id: 'black', name: 'High-Gloss Black', hex: '#18181B', price: 900 },
];

export const CAR_MODELS: CarModel[] = [
  {
    id: 'gt3rs',
    shortName: '911 GT3 RS',
    name: 'Porsche 911 GT3 RS',
    generation: '992',
    year: '2025',
    tagline: 'Pure motorsport aerodynamics.',
    description:
      'A naturally aspirated 4.0-liter flat-six spinning to 9,000 rpm, paired with active DRS swan-neck aero generating 860 kg of downforce.',
    powertrainType: 'flat6-na',
    powertrainLabel: '4.0L Naturally Aspirated Flat-Six',
    basePrice: 241300,
    defaultPaint: 'gt-silver',
    defaultCaliper: 'red',
    defaultWheel: 'satin-black',
    tintHex: '#25070B',
    image: '/src/assets/images/porsche_911_gt3rs_clean_studio_1798212811140.jpg',
    dimensions: {
      length: 4.572,
      width: 1.9,
      height: 1.322,
      wheelbase: 2.457,
      wheelRadius: 0.355,
      rideHeight: 0.12,
    },
    specs: {
      powerPS: 525,
      powerLabel: '525 PS',
      torqueNm: 465,
      weightKg: 1450,
      zeroToHundred: 3.2,
      topSpeedKmh: 296,
      nurburgring: '6:49.3',
      redlineRpm: 9000,
    },
    features: {
      wingStyle: 'swan-neck',
      hasCarbonHood: true,
      hasSideStripe: true,
      stripeLabel: 'GT3 RS',
      headlightStyle: 'round-911',
      exhaustStyle: 'center-twin',
      roofLine: 'coupe-911',
    },
    hotspots: [
      { id: 'hs-wing', partId: 'rear-wing', label: 'DRS Swan-Neck Wing', detail: 'Hydraulic drag reduction system producing up to 860 kg downforce at 285 km/h.', pos: [0, 1.38, -2.02] },
      { id: 'hs-hood', partId: 'hood', label: 'Carbon Center Radiator Hood', detail: 'Replaces the luggage compartment with a single angled motorsport radiator and dual air deflectors.', pos: [0, 0.86, 1.48] },
      { id: 'hs-engine', partId: 'engine', label: '4.0L Flat-Six Boxer', detail: 'Individual throttle bodies, rigid valve drive, and 9,000 rpm redline.', pos: [0, 0.56, -1.62] },
      { id: 'hs-brakes', partId: 'brakes', label: 'Forged Ceramic Brakes', detail: '410 mm front carbon-ceramic discs with 6-piston monobloc calipers.', pos: [0.92, 0.36, 1.24] },
    ],
  },
  {
    id: 'turbo-s',
    shortName: '911 Turbo S',
    name: 'Porsche 911 Turbo S',
    generation: '992',
    year: '2025',
    tagline: 'Relentless all-weather velocity.',
    description:
      'Twin VTG turbochargers, active all-wheel drive, and effortless grand touring poise wrapped in the widest 911 silhouette ever crafted.',
    powertrainType: 'flat6-tt',
    powertrainLabel: '3.7L Twin-Turbo Flat-Six',
    basePrice: 230400,
    defaultPaint: 'gt-silver',
    defaultCaliper: 'yellow',
    defaultWheel: 'dark-silver',
    tintHex: '#12161E',
    image: '/src/assets/images/porsche_911_turbo_s_studio_1798212349239.jpg',
    dimensions: {
      length: 4.535,
      width: 1.9,
      height: 1.303,
      wheelbase: 2.45,
      wheelRadius: 0.35,
      rideHeight: 0.125,
    },
    specs: {
      powerPS: 650,
      powerLabel: '650 PS',
      torqueNm: 800,
      weightKg: 1640,
      zeroToHundred: 2.7,
      topSpeedKmh: 330,
      nurburgring: '7:17.3',
      redlineRpm: 7200,
    },
    features: {
      wingStyle: 'ducktail-turbo',
      hasCarbonHood: false,
      hasSideStripe: false,
      headlightStyle: 'round-911',
      exhaustStyle: 'quad-turbo',
      roofLine: 'coupe-911',
    },
    hotspots: [
      { id: 'hs-turbo', partId: 'engine', label: 'Twin VTG Turbos', detail: 'Variable turbine geometry chargers delivering 800 Nm from 2,500 rpm.', pos: [0, 0.56, -1.55] },
      { id: 'hs-intake', partId: 'fenders', label: 'Widebody Rear Intakes', detail: 'Integrated intercooler air ducts feeding pressurized intake plenums.', pos: [0.95, 0.72, -0.78] },
      { id: 'hs-wing', partId: 'rear-wing', label: 'Active Adaptive Wing', detail: 'Pneumatically deploys for high-speed stability and airbrake deceleration.', pos: [0, 1.08, -1.96] },
    ],
  },
  {
    id: 'taycan-gt',
    shortName: 'Taycan Turbo GT',
    name: 'Porsche Taycan Turbo GT',
    generation: 'J1 II',
    year: '2025',
    tagline: 'Electric dominance, Weissach bred.',
    description:
      'Dual silicon-carbide pulse inverters and an 800-volt underfloor architecture unleash 1,034 PS in Attack Mode with record lap pace.',
    powertrainType: 'ev-dual',
    powertrainLabel: 'Dual-Motor 800V Electric',
    basePrice: 230000,
    defaultPaint: 'jet-black',
    defaultCaliper: 'yellow',
    defaultWheel: 'dark-silver',
    tintHex: '#181022',
    image: '/src/assets/images/porsche_taycan_gt_studio_1798212349616.jpg',
    dimensions: {
      length: 4.968,
      width: 1.998,
      height: 1.378,
      wheelbase: 2.9,
      wheelRadius: 0.365,
      rideHeight: 0.135,
    },
    specs: {
      powerPS: 1034,
      powerLabel: '1,034 PS',
      torqueNm: 1240,
      weightKg: 2220,
      zeroToHundred: 2.2,
      topSpeedKmh: 305,
      nurburgring: '7:07.5',
      redlineRpm: 16000,
    },
    features: {
      wingStyle: 'taycan-weissach',
      hasCarbonHood: false,
      hasSideStripe: false,
      headlightStyle: 'taycan-4pt',
      exhaustStyle: 'none-ev',
      roofLine: 'sedan-taycan',
    },
    hotspots: [
      { id: 'hs-battery', partId: 'battery', label: '800V Performance Battery', detail: '105 kWh cell matrix positioned low between axles for ideal center of gravity.', pos: [0, 0.24, 0] },
      { id: 'hs-motors', partId: 'engine', label: '900A Pulse Inverter Motors', detail: 'Rear silicon-carbide inverter peaks at 1,034 PS overboost.', pos: [0, 0.45, -1.45] },
      { id: 'hs-light', partId: 'front-bumper', label: 'Four-Point HD Matrix LEDs', detail: 'Signature Taycan lighting blade with integrated aero curtains.', pos: [0.68, 0.62, 2.24] },
    ],
  },
  {
    id: 'gt4-rs',
    shortName: '718 Cayman GT4 RS',
    name: 'Porsche 718 Cayman GT4 RS',
    generation: '982',
    year: '2025',
    tagline: 'Mid-engine precision unleashed.',
    description:
      'The GT3 Cup heart transplanted directly behind the driver’s ears, breathing through carbon window-mounted airboxes at 9,000 rpm.',
    powertrainType: 'flat6-mid',
    powertrainLabel: '4.0L Mid-Mounted Flat-Six',
    basePrice: 164200,
    defaultPaint: 'shark-blue',
    defaultCaliper: 'yellow',
    defaultWheel: 'dark-silver',
    tintHex: '#071826',
    image: '/src/assets/images/porsche_718_gt4rs_studio_1798212349750.jpg',
    dimensions: {
      length: 4.456,
      width: 1.822,
      height: 1.267,
      wheelbase: 2.482,
      wheelRadius: 0.34,
      rideHeight: 0.118,
    },
    specs: {
      powerPS: 500,
      powerLabel: '500 PS',
      torqueNm: 450,
      weightKg: 1415,
      zeroToHundred: 3.4,
      topSpeedKmh: 315,
      nurburgring: '7:04.5',
      redlineRpm: 9000,
    },
    features: {
      wingStyle: 'gt4-swan',
      hasCarbonHood: true,
      hasSideStripe: false,
      headlightStyle: 'round-911',
      exhaustStyle: 'center-twin',
      roofLine: 'mid-cayman',
    },
    hotspots: [
      { id: 'hs-mid', partId: 'engine', label: 'Mid-Mounted 4.0L Flat-Six', detail: 'Positioned forward of the rear axle for razor-sharp yaw balance.', pos: [0, 0.56, -0.78] },
      { id: 'hs-intake', partId: 'doors', label: 'Side Ram-Air Ducts', detail: 'Carbon-fiber quarter intakes channeling acoustic induction straight to the cockpit.', pos: [0.9, 0.85, -0.5] },
      { id: 'hs-wing', partId: 'rear-wing', label: 'Inverted Swan-Neck Wing', detail: 'Leaves the underside airflow undisturbed for 25% higher efficiency.', pos: [0, 1.28, -1.96] },
    ],
  },
  {
    id: '918-spyder',
    shortName: '918 Spyder',
    name: 'Porsche 918 Spyder',
    generation: '918',
    year: '2015',
    tagline: 'The hybrid hypercar blueprint.',
    description:
      'Carbon-fiber monocoque, screaming 4.6-liter dry-sump V8, dual e-motors, and signature top-mounted pipes exiting directly behind the headrests.',
    powertrainType: 'v8-hybrid',
    powertrainLabel: '4.6L V8 + Dual Electric Hybrid',
    basePrice: 845000,
    defaultPaint: 'gt-silver',
    defaultCaliper: 'acid-green',
    defaultWheel: 'platinum',
    tintHex: '#0F1A12',
    image: '/src/assets/images/porsche_918_spyder_studio_1798212350658.jpg',
    dimensions: {
      length: 4.643,
      width: 1.94,
      height: 1.167,
      wheelbase: 2.73,
      wheelRadius: 0.355,
      rideHeight: 0.11,
    },
    specs: {
      powerPS: 887,
      powerLabel: '887 PS',
      torqueNm: 1280,
      weightKg: 1634,
      zeroToHundred: 2.6,
      topSpeedKmh: 345,
      nurburgring: '6:57.0',
      redlineRpm: 9150,
    },
    features: {
      wingStyle: '918-active',
      hasCarbonHood: false,
      hasSideStripe: false,
      headlightStyle: '918-cluster',
      exhaustStyle: 'top-exit-918',
      roofLine: 'targa-918',
    },
    hotspots: [
      { id: 'hs-pipes', partId: 'exhaust', label: 'Top-Pipe Exhausts', detail: 'Shortest possible exhaust path reduces backpressure and isolates heat from the hybrid pack.', pos: [0, 0.96, -0.82] },
      { id: 'hs-v8', partId: 'engine', label: '4.6L Motorsport V8', detail: 'Derived from the RS Spyder LMP2 race engine, weighing only 135 kg.', pos: [0, 0.52, -0.95] },
      { id: 'hs-caliper', partId: 'brakes', label: 'Acid Green Hybrid PCCB', detail: 'Regenerative braking paired with Porsche Ceramic Composite discs.', pos: [0.94, 0.35, 1.36] },
    ],
  },
];

export const ANATOMY_PARTS: CarPartSpec[] = [
  { id: 'hood', name: 'Front Hood', category: 'Body', material: 'CFRP Carbon Fiber', weight: '6.4 kg', description: 'Lightweight woven carbon bonnet with integrated NACA cooling channels.', explodeVec: [0, 0.72, 0.85], xrayColor: '#94A3B8' },
  { id: 'roof', name: 'Roof Shell', category: 'Body', material: 'Carbon Reinforced Polymer', weight: '9.8 kg', description: 'Lowers the vehicle center of gravity by eliminating steel upper structure.', explodeVec: [0, 1.12, -0.08], xrayColor: '#94A3B8' },
  { id: 'doors', name: 'Doors & Mirrors', category: 'Body', material: 'Aluminium / CFRP', weight: '24.2 kg', description: 'Aerodynamically sculpted doors with flush latches and aero wing mirrors.', explodeVec: [1.15, 0.14, 0], xrayColor: '#94A3B8' },
  { id: 'fenders', name: 'Front & Rear Fenders', category: 'Body', material: 'CFRP / Alloy', weight: '18.5 kg', description: 'Wide-track wheel arches with pressure-relieving top louvres.', explodeVec: [0.85, 0.32, 0.25], xrayColor: '#94A3B8' },
  { id: 'front-bumper', name: 'Front Aero Bumper', category: 'Body', material: 'PU-RIM + Carbon Splitter', weight: '11.4 kg', description: 'Deep splitter and dive planes directing airflow around front tires.', explodeVec: [0, 0.08, 1.25], xrayColor: '#94A3B8' },
  { id: 'rear-bumper', name: 'Rear Diffuser & Bumper', category: 'Body', material: 'Composite + Carbon Fins', weight: '13.2 kg', description: 'Venturi diffuser accelerating underbody air to generate rear suction.', explodeVec: [0, 0.05, -1.25], xrayColor: '#94A3B8' },
  { id: 'rear-wing', name: 'Rear Aero Wing', category: 'Body', material: 'Forged Carbon Airfoil', weight: '7.1 kg', description: 'Top-mounted swan-neck airfoil maintaining clean underside boundary layer.', explodeVec: [0, 0.92, -1.05], xrayColor: '#94A3B8' },
  { id: 'glass', name: 'Lightweight Glazing', category: 'Body', material: 'Acoustic Thin Glass', weight: '19.0 kg', description: 'Reduced-thickness laminated windshield and polycarbonate rear glass.', explodeVec: [0, 0.95, 0.05], xrayColor: '#38BDF8' },
  { id: 'engine', name: 'Powertrain Core', category: 'Powertrain', material: 'Forged Alloy / Titanium', weight: '182.0 kg', description: 'Heart of the chassis with reciprocating pistons or silicon-carbide e-motors.', explodeVec: [0, 0.42, -0.68], xrayColor: '#EF4444' },
  { id: 'gearbox', name: '7-Speed PDK / Drive Unit', category: 'Powertrain', material: 'Magnesium / Aluminium', weight: '84.5 kg', description: 'Dual-clutch millisecond shift transmission with torque vectoring.', explodeVec: [0, -0.15, -1.3], xrayColor: '#F97316' },
  { id: 'exhaust', name: 'Titanium Exhaust System', category: 'Powertrain', material: 'Inconel / Titanium', weight: '14.2 kg', description: 'Thin-wall headers and acoustic muffler path built for minimal backpressure.', explodeVec: [0, -0.32, -1.55], xrayColor: '#E2E8F0' },
  { id: 'battery', name: 'Fuel Cell / 800V Battery', category: 'Powertrain', material: 'Lithium-Ion / Polymer Tank', weight: '48.0 kg', description: 'Centralized energy store engineered for optimal 40/60 weight balance.', explodeVec: [0, -0.58, 0.05], xrayColor: '#22C55E' },
  { id: 'chassis', name: 'Floor Pan & Subframes', category: 'Chassis', material: 'Bonded Aluminium / CFRP', weight: '268.0 kg', description: 'High-torsion safety cell with double-wishbone front and multi-link rear mounts.', explodeVec: [0, -0.62, 0], xrayColor: '#3B82F6' },
  { id: 'suspension', name: 'Coilover Suspension', category: 'Chassis', material: 'Forged Aluminium / Steel', weight: '32.6 kg', description: 'Track-calibrated helical springs, adaptive dampers, and tubular anti-roll bars.', explodeVec: [0.68, -0.38, 0], xrayColor: '#3B82F6' },
  { id: 'wheels', name: 'Forged Center-Lock Wheels', category: 'Chassis', material: 'Forged Magnesium', weight: '34.8 kg', description: 'Ultra-low unsprung rotational mass wrapped in Pilot Sport Cup 2 R rubber.', explodeVec: [0.95, -0.12, 0], xrayColor: '#CBD5E1' },
  { id: 'brakes', name: 'PCCB Brake System', category: 'Chassis', material: 'Carbon-Ceramic Matrix', weight: '26.4 kg', description: 'Fade-free drilled ceramic discs cutting rotational inertia by 50%.', explodeVec: [0.68, -0.05, 0], xrayColor: '#EAB308' },
  { id: 'interior-seats', name: 'Carbon Bucket Seats', category: 'Interior', material: 'CFRP / Alcantara', weight: '28.0 kg', description: 'Deep lateral bolsters, 6-point harness pass-throughs, and embossed crests.', explodeVec: [0, 0.65, -0.18], xrayColor: '#A855F7' },
  { id: 'interior-cockpit', name: 'Cockpit & Steering', category: 'Interior', material: 'Leather / Race-Tex', weight: '38.4 kg', description: 'Curved instrument binnacle, 5-dial tachometer, PDK selector, and Sport Chrono.', explodeVec: [0, 0.52, 0.42], xrayColor: '#06B6D4' },
  { id: 'lights', name: 'Matrix LED Lighting', category: 'Electronics', material: 'Optical Polycarbonate', weight: '6.8 kg', description: 'High-definition pixel headlights paired with the full-width rear light blade.', explodeVec: [0, 0.18, 0.72], xrayColor: '#FDE047' },
];

export interface HeritageItem {
  year: string;
  model: string;
  title: string;
  description: string;
  stat: string;
  image: string;
}

export const HERITAGE_ITEMS: HeritageItem[] = [
  {
    year: '1948',
    model: '356 "No. 1"',
    title: 'The Dream Begins',
    description: 'Ferry Porsche could not find the sports car he dreamed of, so he built it himself in Gmünd using a tubular frame and aluminium body.',
    stat: '585 kg dry weight',
    image: '/src/assets/images/porsche_heritage_911_classic_1798212350406.jpg',
  },
  {
    year: '1963',
    model: '901 / 911',
    title: 'The Timeless Flyline',
    description: 'Air-cooled flat-six behind the rear axle, unmistakable round headlights, and a roofline that remains intact over six decades later.',
    stat: '130 PS flat-six',
    image: '/src/assets/images/porsche_heritage_911_classic_1798212350406.jpg',
  },
  {
    year: '1986',
    model: '959 Gruppe B',
    title: 'Blueprint of the Future',
    description: 'Sequential twin-turbos, Kevlar body panels, and variable all-wheel drive redefined what a road-going supercar could achieve.',
    stat: '317 km/h top speed',
    image: '/src/assets/images/porsche_911_turbo_s_studio_1798212349239.jpg',
  },
  {
    year: '2004',
    model: 'Carrera GT',
    title: 'Analog Perfection',
    description: 'Born from a cancelled Le Mans prototype, featuring a carbon monocoque and a howling 5.7-liter naturally aspirated V10.',
    stat: '612 PS at 8,000 rpm',
    image: '/src/assets/images/porsche_718_gt4rs_studio_1798212349750.jpg',
  },
  {
    year: '2013',
    model: '918 Spyder',
    title: 'Hybrid Hypercar Era',
    description: 'First production car under seven minutes at the Nürburgring, proving electrification accelerates emotion rather than muting it.',
    stat: '6:57.00 Nordschleife',
    image: '/src/assets/images/porsche_918_spyder_studio_1798212350658.jpg',
  },
  {
    year: '2025',
    model: 'Taycan Turbo GT',
    title: 'Voltage Without Compromise',
    description: 'Four doors, 1,034 PS Attack Mode, and a Weissach package rewriting electric track records at Laguna Seca and the Ring.',
    stat: '2.2 s 0–100 km/h',
    image: '/src/assets/images/porsche_taycan_gt_studio_1798212349616.jpg',
  },
];

export interface GalleryItem {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  span?: 'wide' | 'normal';
}

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'gal-gt3rs',
    title: '911 GT3 RS',
    subtitle: 'Weissach Carbon Specification · Studio Study',
    image: '/src/assets/images/porsche_911_gt3rs_clean_studio_1798212811140.jpg',
    span: 'wide',
  },
  {
    id: 'gal-turbos',
    title: '911 Turbo S',
    subtitle: 'GT Silver Metallic · 650 PS Twin-Turbo',
    image: '/src/assets/images/porsche_911_turbo_s_studio_1798212349239.jpg',
  },
  {
    id: 'gal-918',
    title: '918 Spyder',
    subtitle: 'Top-Pipe Hybrid Hypercar',
    image: '/src/assets/images/porsche_918_spyder_studio_1798212350658.jpg',
  },
  {
    id: 'gal-gt4rs',
    title: '718 Cayman GT4 RS',
    subtitle: 'Shark Blue · Mid-Engine Icon',
    image: '/src/assets/images/porsche_718_gt4rs_studio_1798212349750.jpg',
  },
  {
    id: 'gal-taycan',
    title: 'Taycan Turbo GT',
    subtitle: '800V Electric Flagship',
    image: '/src/assets/images/porsche_taycan_gt_studio_1798212349616.jpg',
  },
  {
    id: 'gal-track',
    title: 'Nürburgring Dusk',
    subtitle: 'Guards Red · Wet Circuit Telemetry',
    image: '/src/assets/images/porsche_911_track_cta_1798212351484.jpg',
    span: 'wide',
  },
];
