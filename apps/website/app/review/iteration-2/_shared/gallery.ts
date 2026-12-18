export type Layout = 'pair' | 'grid';
export type ImageAsset = { name: string; alt: string; video?: string };
// Veo image-to-video clips (sources in assets/videos, web copies in public/videos).
export const coverVideo = 'ws-yacht-sea';
export const aerial: ImageAsset = { name: 'ws-yacht-aerial', alt: 'M6725 viewed from above at sea', video: 'ws-yacht-aerial' };
export type Pair = { wide: ImageAsset; detail: ImageAsset };
// Test-only order and pairings from Figma 62:162 (23 November receipt); the PDF order still governs the project narrative.
export const pairs: Pair[] = [
  { wide: aerial, detail: { name: 'dt-deck-rail', alt: 'Curved deck railing detail' } },
  { wide: { name: 'ws-pool', alt: 'Main deck swimming pool' }, detail: { name: 'dt-stern-flag', alt: 'Flag at the yacht stern' } },
  { wide: { name: 'ws-beach-bar', alt: 'Beach club bar and timber interior' }, detail: { name: 'dt-pool-lounge', alt: 'Lounge beside the pool' } },
  { wide: { name: 'ws-beach-club', alt: 'Beach club opening onto the sea' }, detail: { name: 'dt-pool-glass', alt: 'Glass edge of the swimming pool' } },
  { wide: { name: 'ws-side-deck', alt: 'Side deck facing the horizon' }, detail: { name: 'dt-superstructure', alt: 'Sculpted yacht superstructure' } },
  { wide: { name: 'ws-bow-lounge', alt: 'Lounge at the yacht bow' }, detail: { name: 'dt-sky-lounge', alt: 'Sky deck lounge detail' } },
];
export type Slot = { kind: 'wide' | 'detail'; images: ImageAsset[]; offset: number };
// The aerial render stays a full-viewport clip only (24 November); the framed gallery starts at the pool pair.
const framed = pairs.slice(1);
/**
 * Pair (Figma 62:160): one wide and one detail frame step through the pairs together.
 * Grid (Figma 62:164): row one shows pairs 2, 4, 6 and row two pairs 3, 5; each row's wide and detail change together, row two half a step later.
 */
export function slots(layout: Layout): Slot[] {
  if (layout === 'pair') return [
    { kind: 'wide', images: framed.map(p => p.wide), offset: 0 },
    { kind: 'detail', images: framed.map(p => p.detail), offset: 0 },
  ];
  const row = (start: number) => framed.filter((_, i) => i % 2 === start);
  return [
    { kind: 'wide', images: row(0).map(p => p.wide), offset: 0 },
    { kind: 'detail', images: row(0).map(p => p.detail), offset: 0 },
    { kind: 'detail', images: row(1).map(p => p.detail), offset: .5 },
    { kind: 'wide', images: row(1).map(p => p.wide), offset: .5 },
  ];
}
