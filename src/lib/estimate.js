// Customer-facing load estimator: pricing, item catalog and math.
// Change prices here; the estimator, the /pricing page and the booking form all read from this file.

export const PRICING = {
  fullLoad: 650,      // full 7x14 trailer
  minimum: 99,        // minimum pickup
  increments: 8,      // bill in 1/8-load steps
  crewRate: 110,      // 2-person crew + trailer, per hour (extra labor and hourly jobs). Local market is ~$85-$135.
  hourlyMinHours: 2,  // minimum for hourly jobs
  curbDiscount: 0.15, // off the volume price when everything is bagged/boxed and waiting at the curb or driveway
  curbMinimum: 79,    // curbside jobs never price below this
  includedLbs: 2000,  // weight included with a full trailer; scales down with the 1/8 load steps
  overPerTon: 100,    // charged per ton over that, prorated (county dump fee is about $67/ton)
};

// Things that add crew time on top of the volume price. hours x crewRate gets added to the estimate.
export const EXTRA_LABOR = [
  { id: 'stairs', label: 'Stairs (carrying up or down)', hours: 0.25 },
  { id: 'longcarry', label: 'Long carry (over ~75 ft to the trailer)', hours: 0.25 },
  { id: 'heavy', label: 'Heavy / awkward item (safe, piano, hot tub)', hours: 0.5 },
  { id: 'sorting', label: 'Sorting through items or packing help', hours: 1 },
];

// 7' x 14' dump trailer with 4' sides
export const TRAILER = { lengthFt: 14, widthFt: 7, heightFt: 4 };
export const TRAILER_CUFT = TRAILER.lengthFt * TRAILER.widthFt * TRAILER.heightFt; // 392
export const TRAILER_YARDS = TRAILER_CUFT / 27;                                     // ~14.5
export const SECTION_CUFT = TRAILER_CUFT / 4;

export const SECTION_COLORS = ['#2d7a3a', '#7b2d8b', '#e8a33d', '#2b8fb3'];
export const SECTION_NAMES = ['Front', 'Front-middle', 'Back-middle', 'Back (tailgate)'];

export const CATEGORIES = [
  { id: 'furniture', label: 'Furniture' },
  { id: 'appliances', label: 'Appliances' },
  { id: 'outdoor', label: 'Outdoor & Garage' },
  { id: 'bulk', label: 'Bags & Piles' },
];

// cuft = rough as-loaded volume of one item
export const ITEMS = [
  { id: 'sofa', name: 'Sofa / couch', emoji: '🛋️', cat: 'furniture', cuft: 50 },
  { id: 'loveseat', name: 'Loveseat', emoji: '🛋️', cat: 'furniture', cuft: 35 },
  { id: 'sectional', name: 'Sectional piece', emoji: '🛋️', cat: 'furniture', cuft: 40 },
  { id: 'recliner', name: 'Recliner / armchair', emoji: '💺', cat: 'furniture', cuft: 25 },
  { id: 'mattress', name: 'Mattress', emoji: '🛏️', cat: 'furniture', cuft: 30, sizes: [
    { id: 'twin', label: 'Twin', cuft: 20, shape: [6.25, 0.9, 3.2] },
    { id: 'full', label: 'Full', cuft: 27, shape: [6.25, 0.9, 4.5] },
    { id: 'queen', label: 'Queen', cuft: 30, shape: [6.7, 0.9, 5] },
    { id: 'king', label: 'King', cuft: 40, shape: [6.7, 0.9, 6.3] },
  ] },
  { id: 'boxspring', name: 'Box spring', emoji: '🛏️', cat: 'furniture', cuft: 25, sizes: [
    { id: 'twin', label: 'Twin', cuft: 17, shape: [6.25, 0.9, 3.2] },
    { id: 'full', label: 'Full', cuft: 23, shape: [6.25, 0.9, 4.5] },
    { id: 'queen', label: 'Queen', cuft: 25, shape: [6.7, 0.9, 5] },
    { id: 'king', label: 'King', cuft: 34, shape: [6.7, 0.9, 6.3] },
  ] },
  { id: 'bedframe', name: 'Bed frame', emoji: '🛏️', cat: 'furniture', cuft: 15, sizes: [
    { id: 'twin', label: 'Twin', cuft: 10, shape: [6.25, 0.9, 3.2] },
    { id: 'full', label: 'Full', cuft: 13, shape: [6.25, 0.9, 4.5] },
    { id: 'queen', label: 'Queen', cuft: 15, shape: [6.7, 0.9, 5] },
    { id: 'king', label: 'King', cuft: 20, shape: [6.7, 0.9, 6.3] },
  ] },
  { id: 'dresser', name: 'Dresser', emoji: '🗄️', cat: 'furniture', cuft: 30 },
  { id: 'nightstand', name: 'Nightstand / end table', emoji: '🗄️', cat: 'furniture', cuft: 6 },
  { id: 'desk', name: 'Desk', emoji: '🖥️', cat: 'furniture', cuft: 30 },
  { id: 'table', name: 'Dining table', emoji: '🍽️', cat: 'furniture', cuft: 25, sizes: [
    { id: 'rect', label: 'Rectangle, seats 4', cuft: 25, shape: [4.5, 2.5, 3] },
    { id: 'rectbig', label: 'Rectangle, seats 6+', cuft: 36, shape: [6.5, 2.5, 3.4] },
    { id: 'round', label: 'Round, seats 2–4', cuft: 20, shape: [3.5, 2.5, 3.5], model: 'roundtable' },
    { id: 'roundbig', label: 'Round, seats 6+', cuft: 32, shape: [5, 2.5, 5], model: 'roundtable' },
  ] },
  { id: 'chair', name: 'Chair', emoji: '🪑', cat: 'furniture', cuft: 5 },
  { id: 'bookshelf', name: 'Bookshelf', emoji: '📚', cat: 'furniture', cuft: 15, sizes: [
    { id: 'short', label: 'Short, about 3 ft', cuft: 8, shape: [2.6, 3, 1.1] },
    { id: 'medium', label: 'Medium, about 4–5 ft', cuft: 15, shape: [2.8, 4.5, 1.2] },
    { id: 'tall', label: 'Tall, 6 ft or more', cuft: 24, shape: [3.2, 6.3, 1.2] },
  ] },
  { id: 'entcenter', name: 'Entertainment center', emoji: '📺', cat: 'furniture', cuft: 35 },
  { id: 'tv', name: 'TV', emoji: '📺', cat: 'furniture', cuft: 6, sizes: [
    { id: 'small', label: 'Under 40"', cuft: 3, shape: [2.8, 1.8, 0.6] },
    { id: 'medium', label: '40–60"', cuft: 6, shape: [4, 2.4, 0.6] },
    { id: 'large', label: '65" and up', cuft: 10, shape: [5.3, 3.1, 0.6] },
  ] },
  { id: 'fridge', name: 'Refrigerator', emoji: '🧊', cat: 'appliances', cuft: 40 },
  { id: 'washer', name: 'Washer', emoji: '🫧', cat: 'appliances', cuft: 18 },
  { id: 'dryer', name: 'Dryer', emoji: '🌀', cat: 'appliances', cuft: 18 },
  { id: 'stove', name: 'Stove / range', emoji: '🍳', cat: 'appliances', cuft: 18 },
  { id: 'dishwasher', name: 'Dishwasher', emoji: '🍽️', cat: 'appliances', cuft: 12 },
  { id: 'waterheater', name: 'Water heater', emoji: '🔥', cat: 'appliances', cuft: 12 },
  { id: 'freezer', name: 'Chest freezer', emoji: '🧊', cat: 'appliances', cuft: 25 },
  { id: 'grill', name: 'Grill', emoji: '🍖', cat: 'outdoor', cuft: 18 },
  { id: 'mower', name: 'Lawn mower', emoji: '🌱', cat: 'outdoor', cuft: 12 },
  { id: 'treadmill', name: 'Treadmill / gym machine', emoji: '🏋️', cat: 'outdoor', cuft: 30 },
  { id: 'patioset', name: 'Patio set', emoji: '⛱️', cat: 'outdoor', cuft: 30 },
  { id: 'bike', name: 'Bike', emoji: '🚲', cat: 'outdoor', cuft: 10 },
  { id: 'tire', name: 'Tire', emoji: '🛞', cat: 'outdoor', cuft: 6 },
  { id: 'bag', name: 'Trash bag (large)', emoji: '🗑️', cat: 'bulk', cuft: 5 },
  { id: 'box', name: 'Moving box', emoji: '📦', cat: 'bulk', cuft: 3 },
  { id: 'carpet', name: 'Carpet (per room)', emoji: '🧶', cat: 'bulk', cuft: 25 },
  { id: 'yardpile', name: 'Yard debris (pickup-bed pile)', emoji: '🌿', cat: 'bulk', cuft: 55 },
  { id: 'junkpile', name: 'Misc. junk (pickup-bed pile)', emoji: '🧺', cat: 'bulk', cuft: 55 },
];

// One entry per thing a customer can count. Sized items get one per size, keyed 'mattress:king'.
export const VARIANTS = ITEMS.flatMap((i) => (i.sizes
  ? i.sizes.map((z) => ({ ...i, id: i.id + ':' + z.id, base: i.id, name: `${i.name} (${z.label})`, cuft: z.cuft, shape: z.shape, model: z.model }))
  : [i]));

// Rough pounds per item, used only for the weight charge. Adjust to match your scale tickets.
export const WEIGHTS = {
  sofa: 200, loveseat: 150, sectional: 150, recliner: 90, dresser: 150, nightstand: 40, desk: 120,
  'mattress:twin': 45, 'mattress:full': 60, 'mattress:queen': 75, 'mattress:king': 100,
  'boxspring:twin': 35, 'boxspring:full': 50, 'boxspring:queen': 55, 'boxspring:king': 70,
  'bedframe:twin': 40, 'bedframe:full': 60, 'bedframe:queen': 70, 'bedframe:king': 90,
  'table:rect': 90, 'table:rectbig': 150, 'table:round': 70, 'table:roundbig': 120, chair: 15,
  'bookshelf:short': 35, 'bookshelf:medium': 60, 'bookshelf:tall': 100, entcenter: 200,
  'tv:small': 15, 'tv:medium': 35, 'tv:large': 60,
  fridge: 250, washer: 170, dryer: 125, stove: 150, dishwasher: 80, waterheater: 130, freezer: 150,
  grill: 80, mower: 80, treadmill: 220, patioset: 80, bike: 30, tire: 25,
  bag: 25, box: 30, carpet: 100, yardpile: 400, junkpile: 400,
};

export const money = (n) => '$' + Math.round(n).toLocaleString();

export function priceForFraction(f) {
  if (f <= 0) return 0;
  const steps = Math.ceil(f * PRICING.increments - 1e-9);
  return Math.round(Math.max(PRICING.minimum, (steps * PRICING.fullLoad) / PRICING.increments));
}

export function fractionLabel(f) {
  if (f <= 0) return 'Empty';
  const n = Math.ceil(f * 8 - 1e-9);
  const whole = Math.floor(n / 8), rem = n % 8;
  const map = { 1: '1/8', 2: '1/4', 3: '3/8', 4: '1/2', 5: '5/8', 6: '3/4', 7: '7/8' };
  if (whole === 0) return `${map[rem]} trailer`;
  if (rem === 0) return whole === 1 ? 'Full trailer' : `${whole} full trailers`;
  return `${whole} + ${map[rem]} trailers`;
}

// mode 'items': qty = { itemId: count }; mode 'sections': fills = [0..1] x4
export function buildEstimate({ mode, qty = {}, fills = [0, 0, 0, 0], extras = [], curbside = false }) {
  let cuft, secFills;
  const chosen = VARIANTS.filter((i) => qty[i.id] > 0).map((i) => ({ name: i.name, qty: qty[i.id] }));
  if (mode === 'items') {
    cuft = VARIANTS.reduce((a, i) => a + (qty[i.id] || 0) * i.cuft, 0);
    secFills = [0, 1, 2, 3].map((k) => Math.min(1, Math.max(0, (cuft - k * SECTION_CUFT) / SECTION_CUFT)));
  } else {
    secFills = fills.slice();
    cuft = secFills.reduce((a, b) => a + b, 0) * SECTION_CUFT;
  }
  const fraction = cuft / TRAILER_CUFT;
  // Range: priced load up to one 1/8 step higher, since loads tend to run bigger than expected.
  // Curbside: everything is already out front, so no stairs/long carry/sorting time and a discount on the volume price.
  const useCurb = !!curbside && fraction > 0;
  const chosenExtras = useCurb ? [] : EXTRA_LABOR.filter((x) => extras.includes(x.id));
  const laborHours = chosenExtras.reduce((a, x) => a + x.hours, 0);
  const laborCost = fraction > 0 ? Math.round((laborHours * PRICING.crewRate) / 5) * 5 : 0;
  const curbPrice = (p) => Math.min(p, Math.max(PRICING.curbMinimum, Math.round((p * (1 - PRICING.curbDiscount)) / 5) * 5));
  const baseLow = priceForFraction(fraction);
  const baseHigh = fraction > 0 ? priceForFraction(fraction + 1 / PRICING.increments) : 0;
  const low = (useCurb ? curbPrice(baseLow) : baseLow) + laborCost;
  const high = (useCurb ? curbPrice(baseHigh) : baseHigh) + laborCost;
  const curbSavings = useCurb ? baseLow - curbPrice(baseLow) : 0;
  const yards = cuft / 27;
  // Weight is only known when items are picked. It is a dumping cost, so curbside does not discount it.
  const lbs = mode === 'items' ? VARIANTS.reduce((a, i) => a + (qty[i.id] || 0) * (WEIGHTS[i.id] || 0), 0) : 0;
  const includedLbs = (Math.ceil(fraction * PRICING.increments - 1e-9) / PRICING.increments) * PRICING.includedLbs;
  const weightFee = Math.round((Math.max(0, lbs - includedLbs) / 2000) * PRICING.overPerTon);
  const est = {
    mode,
    fraction,
    cuft,
    yards,
    fills: secFills,
    overflow: fraction > 1,
    low: low + weightFee,
    high: high + weightFee,
    lbs,
    includedLbs,
    weightFee,
    sizeLabel: fractionLabel(fraction),
    items: mode === 'items' ? chosen : [],
    extras: chosenExtras.map((x) => x.label),
    laborHours,
    laborCost,
    curbside: useCurb,
    curbSavings,
    createdAt: Date.now(),
  };
  est.summary = estimateSummary(est);
  return est;
}

export function estimateSummary(est) {
  if (!est || est.fraction <= 0) return '';
  const what = est.items.length
    ? est.items.map((i) => `${i.name} x${i.qty}`).join(', ')
    : est.fills.map((f, k) => `${SECTION_NAMES[k]} ${Math.round(f * 100)}%`).join(', ');
  const labor = est.laborCost ? ` · incl. ${money(est.laborCost)} extra labor (${est.extras.join(', ')})` : '';
  const curb = est.curbside ? ' · CURBSIDE (bagged/at curb) discount applied' : '';
  const weight = est.weightFee ? ` · incl. ${money(est.weightFee)} extra weight (~${est.lbs.toLocaleString()} lbs)` : '';
  return `${money(est.low)}–${money(est.high)} · ${est.sizeLabel} (~${est.yards.toFixed(1)} cu yd) · ${what}${labor}${weight}${curb}`;
}

// Hand the estimate from the /pricing page to the booking form
const KEY = 'jj_estimate';
export function saveEstimate(est) {
  try { sessionStorage.setItem(KEY, JSON.stringify(est)); } catch (e) { /* storage unavailable */ }
}
export function loadEstimate() {
  try {
    const est = JSON.parse(sessionStorage.getItem(KEY) || 'null');
    if (est && Date.now() - est.createdAt < 24 * 3600 * 1000 && est.fraction > 0) return est;
  } catch (e) { /* ignore */ }
  return null;
}
export function clearEstimate() {
  try { sessionStorage.removeItem(KEY); } catch (e) { /* ignore */ }
}
