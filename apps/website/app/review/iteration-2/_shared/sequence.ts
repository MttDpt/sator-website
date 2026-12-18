import type { ImageAsset } from './gallery';
// Distances are in viewport heights of scroll.
export const unit = (n: number) => Math.max(0, Math.min(1, n));
export const easeOut = (n: number) => 1 - (1 - unit(n)) ** 2;
export const easeInOut = (n: number) => { const t = unit(n); return t * t * (3 - 2 * t); };

export const sequencePacing = { lead: .6, change: 1, rest: .5, tail: .6, hold: { hero: .5, yacht: 1.4, sketch: .9, studio: 1.1} };

export type Layout = 'pair' | 'trio' | 'collage';
export type Frame = { kind: 'wide' | 'detail'; images: ImageAsset[] };
export type Composition = { id: 'a' | 'b'; flip: boolean; frames: Frame[] };
const img = (name: string, alt: string): ImageAsset => ({ name, alt });
// 19:10 voice note: widescreens and details are split across the two galleries. The aerial render (a still) joins the first and the bow lounge the second (Matteo, 23 November).
const galleries = [
  { id: 'a' as const, flip: false,
    wide: [img('ws-pool', 'Main deck swimming pool'), img('ws-beach-bar', 'Beach club bar and timber interior'), img('ws-yacht-aerial', 'M6725 viewed from above at sea')],
    detail: [img('dt-stern-flag', 'Flag at the yacht stern'), img('dt-pool-lounge', 'Lounge beside the pool'), img('dt-deck-rail', 'Curved deck railing detail')],
    left: ['dt-stern-flag', 'dt-pool-lounge', 'dt-deck-rail'], right: ['dt-pool-glass', 'dt-superstructure', 'dt-sky-lounge'] },
  // 19:12: a slightly different framing for the second gallery — the same frames, mirrored.
  { id: 'b' as const, flip: true,
    wide: [img('ws-beach-club', 'Beach club opening onto the sea'), img('ws-side-deck', 'Side deck facing the horizon'), img('ws-bow-lounge', 'Lounge at the yacht bow')],
    detail: [img('dt-pool-glass', 'Glass edge of the swimming pool'), img('dt-superstructure', 'Sculpted yacht superstructure'), img('dt-sky-lounge', 'Sky deck lounge detail')],
    left: ['dt-pool-glass', 'dt-superstructure', 'dt-sky-lounge'], right: ['dt-stern-flag', 'dt-pool-lounge', 'dt-deck-rail'] },
];
/** pair: one widescreen + one detail frame. collage (Figma 75:239): a large widescreen with a detail overlapping its top-left and another its bottom-right (mirrored on the second page); frames as trio. trio (Figma 75:238): detail | widescreen | detail; each page shows all six details once, three per detail frame, so none repeats on a page. */
const byName = (names: string[]) => names.map(n => galleries.flatMap(g => g.detail).find(d => d.name === n)!);
export function compositionsFor(layout: Layout): Composition[] {
  return galleries.map(g => ({
    id: g.id, flip: layout !== 'trio' && g.flip, // the trio is symmetric, so it is not mirrored
    frames: layout === 'pair'
      ? [{ kind: 'wide', images: g.wide }, { kind: 'detail', images: g.detail }]
      : [{ kind: 'detail', images: byName(g.left) }, { kind: 'wide', images: g.wide }, { kind: 'detail', images: byName(g.right) }],
  }));
}
export const compositions = compositionsFor('pair');

/** 18:56: one frame changes, then the next. Changes rotate through the frames in order, skipping any that have reached their last image. */
export function changeTimes(composition: Composition) {
  const { lead, change, rest } = sequencePacing;
  const times: number[][] = composition.frames.map(() => []);
  const left = composition.frames.map(f => f.images.length - 1);
  let turn = composition.frames.findIndex(f => f.kind === 'detail'), t = lead; // a detail frame changes first
  while (left.some(n => n > 0)) {
    while (left[turn] === 0) turn = (turn + 1) % left.length;
    times[turn].push(t); left[turn]--;
    turn = (turn + 1) % left.length; t += change + rest;
  }
  return times;
}
export function galleryDuration(composition: Composition) {
  return Math.max(...changeTimes(composition).flat()) + sequencePacing.change + sequencePacing.tail;
}
/** Image position of one frame, from 0 (first image) to count − 1; fractional values are mid-change. */
export function framePosition(local: number, times: number[]) {
  return times.reduce((sum, time) => sum + easeInOut((local - time) / sequencePacing.change), 0);
}

export type SceneKind = 'hero' | 'yacht' | 'sketch' | 'gallery' | 'studio' | 'return';
export type Scene = { kind: SceneKind; enter: number; end: number; composition?: number };
export function createSequence(layout: Layout = 'pair') {
  const compositions = compositionsFor(layout);
  const { hold } = sequencePacing;
  const beats: { kind: SceneKind; hold: number; composition?: number }[] = [
    { kind: 'yacht', hold: hold.yacht }, { kind: 'sketch', hold: hold.sketch },
    { kind: 'gallery', hold: galleryDuration(compositions[0]), composition: 0 }, { kind: 'studio', hold: hold.studio },
    { kind: 'gallery', hold: galleryDuration(compositions[1]), composition: 1 },
  ];
  const scenes: Scene[] = [{ kind: 'hero', enter: -1, end: hold.hero }];
  let enter = hold.hero;
  for (const beat of beats) { scenes.push({ kind: beat.kind, enter, end: enter + 1 + beat.hold, composition: beat.composition }); enter += 1 + beat.hold; }
  scenes.push({ kind: 'return', enter, end: enter + 1 });
  return { scenes, period: enter + 1 };
}
/** The top group (name, claim, Contact) arrives once the yacht clip has settled and stays until the cover returns. */
export function headerEligible(scroll: number, scenes: Scene[]) {
  const yacht = scenes.find(s => s.kind === 'yacht')!, back = scenes.at(-1)!;
  return scroll >= yacht.enter + .6 && scroll <= back.enter + .5;
}
/** The SCROLL cue balances the top group and holds bottom centre throughout. */
export const cueVisible = (_scroll: number, _scenes: Scene[]) => true;
export function seamTarget(scroll: number, scenes: Scene[]) {
  const scene = scenes.find(s => s.enter >= 0 && scroll > s.enter + .015 && scroll < s.enter + .985);
  return scene ? scene.enter + (scroll - scene.enter < .45 ? 0 : 1) : null;
}
