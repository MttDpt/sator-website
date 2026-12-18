import type { ImageAsset } from '../../iteration-2/_shared/gallery';
import type { Scene } from '../../iteration-2/_shared/sequence';
// Iteration 3: every framed render shares one screen (detail | widescreen | detail, Figma 75:238) and changes on a clock, not on scroll.
const easeInOut = (n: number) => { const t = Math.max(0, Math.min(1, n)); return t * t * (3 - 2 * t); };
const img = (name: string, alt: string): ImageAsset => ({ name, alt });
export type ShowcaseFrame = { id: 'L' | 'W' | 'R'; kind: 'wide' | 'detail'; images: ImageAsset[] };
export const showcaseFrames: ShowcaseFrame[] = [
  { id: 'L', kind: 'detail', images: [img('dt-stern-flag', 'Flag at the yacht stern'), img('dt-pool-lounge', 'Lounge beside the pool'), img('dt-deck-rail', 'Curved deck railing detail')] },
  { id: 'W', kind: 'wide', images: [
    img('ws-pool', 'Main deck swimming pool'), img('ws-beach-bar', 'Beach club bar and timber interior'), img('ws-yacht-aerial', 'M6725 viewed from above at sea'),
    img('ws-beach-club', 'Beach club opening onto the sea'), img('ws-side-deck', 'Side deck facing the horizon'), img('ws-bow-lounge', 'Lounge at the yacht bow')] },
  { id: 'R', kind: 'detail', images: [img('dt-pool-glass', 'Glass edge of the swimming pool'), img('dt-superstructure', 'Sculpted yacht superstructure'), img('dt-sky-lounge', 'Sky deck lounge detail')] },
];
/** Seconds per change (a change lasts `change`, the rest is the pause) — slow enough to look at each image. */
export const showcaseTiming = { step: 2.4, change: 1 };
// One change per step: the widescreen every other step, the two details in turn. 3 + 6 + 3 changes bring every frame back to its first image.
export const showcaseOrder: ShowcaseFrame['id'][] = ['L', 'W', 'R', 'W', 'L', 'W', 'R', 'W', 'L', 'W', 'R', 'W'];
export const showcasePeriod = showcaseOrder.length * showcaseTiming.step;
/** Image position of each frame at `seconds` (fractional mid-change; equals the image count at the end of the loop, which is the first image again). */
export function showcasePositions(seconds: number) {
  const { step, change } = showcaseTiming, t = ((seconds % showcasePeriod) + showcasePeriod) % showcasePeriod;
  return showcaseFrames.map(frame => showcaseOrder.reduce((sum, id, i) => id === frame.id ? sum + easeInOut((t - (i + .5) * step) / change) : sum, 0));
}
/** Opening → yacht clip → framed showcase → About → returning opening. */
export function createShowcase() {
  const kinds: Scene['kind'][] = ['hero', 'yacht', 'gallery', 'studio', 'return'];
  const scenes = kinds.map((kind, index) => ({ kind, enter: index - 1, end: index }));
  return { scenes };
}
