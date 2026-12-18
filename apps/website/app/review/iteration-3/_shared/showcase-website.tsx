'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { coverVideo } from '../../iteration-2/_shared/gallery';
import Contact from '../../iteration-2/_shared/contact';
import RenderImage, { PORTRAIT_MEDIA } from '../../iteration-2/_shared/render-image';
import { headerEligible } from '../../iteration-2/_shared/sequence';
import { createShowcase, showcaseFrames, showcasePositions } from './showcase';

const LIGHT = .6; // mid-tone footage reads better with paper-coloured type, so navy is used only on clearly light backgrounds
type Tone = 'light' | 'dark'; // the colour of the type: light = paper, dark = navy

/**
 * Iteration 3: blue opening → yacht and jet ski clip → one self-playing framed screen → About (with the sketch) → returning opening.
 * Symbol, name and claim, and Contact share one centre line at the top; SCROLL holds bottom centre.
 */
export default function ShowcaseWebsite({ about, email, layout = 'trio', wordmarkOnly = false, responsive = false }: { about: string; email: string; layout?: 'trio' | 'phone-a' | 'phone-b' | 'phone-c' | 'phone-d'; wordmarkOnly?: boolean; responsive?: boolean }) {
  const root = useRef<HTMLElement>(null);
  const [tone, setTone] = useState<{ head: Tone; cue: Tone }>({ head: 'dark', cue: 'light' });
  const timeline = useMemo(() => createShowcase(), []);
  useEffect(() => {
    const element = root.current!;
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const portrait = matchMedia(PORTRAIT_MEDIA);
    const topNode = element.querySelector<HTMLElement>('.site-top')!;
    const cueNode = element.querySelector<HTMLElement>('.scroll-cue')!;
    const yacht = element.querySelector<HTMLElement>('.curtain-render')!;
    const image = yacht.querySelector<HTMLImageElement>('.curtain-image')!;
    const clip = yacht.querySelector<HTMLVideoElement>('.curtain-video')!;
    const gallery = element.querySelector<HTMLElement>('.curtain-gallery')!;
    const frames = [...gallery.querySelectorAll<HTMLElement>('.gallery-frame')].map(frame =>
      [...frame.querySelectorAll<HTMLElement>('.frame-image')]);
    const cover = element.querySelector<HTMLElement>('#start')!;
    const back = element.querySelector<HTMLElement>('.curtain-return')!;
    let yachtLight = .4, height = 1, headerBottom = 0, cycle = 0;
    let yachtVisible = false, galleryVisible = false, frameRequest = 0;
    let galleryStart: number | null = null;
    let lastPositions: number[] = [];
    let currentHead: Tone | undefined, currentCue: Tone | undefined;
    // Average luminance of the yacht frame under the top group, as it is cropped on screen.
    const sample = () => {
      if (!image.complete || !image.naturalWidth) return;
      const w = element.clientWidth, h = height, box = topNode.getBoundingClientRect(), strip = headerBottom || 56;
      const scale = Math.max(w / image.naturalWidth, h / image.naturalHeight);
      const x = (w - image.naturalWidth * scale) / 2, y = (h - image.naturalHeight * scale) / 2;
      const sx = Math.max(0, (box.left - x) / scale), sy = -y / scale, sw = Math.min(image.naturalWidth - sx, Math.max(1, box.width) / scale), sh = strip / scale;
      const canvas = document.createElement('canvas'); canvas.width = 24; canvas.height = 4;
      const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
      ctx.drawImage(image, sx, sy, sw, sh, 0, 0, 24, 4);
      const pixels = ctx.getImageData(0, 0, 24, 4).data;
      let value = 0;
      for (let i = 0; i < pixels.length; i += 4) value += (.2126 * pixels[i] + .7152 * pixels[i + 1] + .0722 * pixels[i + 2]) / 255;
      yachtLight = value / 96;
    };
    const updateHeader = () => {
      const scroll = scrollY / height;
      const toneAt = (position: number): Tone => {
        const scene = timeline.scenes[Math.max(0, Math.min(Math.floor(position), timeline.scenes.length - 1))].kind;
        if (scene === 'yacht') return yachtLight > LIGHT ? 'dark' : 'light';
        return scene === 'hero' || scene === 'return' ? 'light' : 'dark';
      };
      const head = media.matches ? 'dark' : toneAt(scroll + headerBottom / (2 * height));
      const cue = media.matches ? 'dark' : toneAt(scroll + .85);
      if (head !== currentHead || cue !== currentCue) {
        currentHead = head;
        currentCue = cue;
        setTone({ head, cue });
      }
      const visible = media.matches || headerEligible(scroll, timeline.scenes);
      topNode.classList.toggle('is-visible', visible);
      element.classList.toggle('has-header-softening', visible);
      if (topNode.inert === visible) topNode.inert = !visible;
      cueNode.classList.toggle('is-visible', !media.matches);
    };
    // Only the visible gallery plays on a clock. The browser scrolls the sections in normal flow.
    const animate = (time: number) => {
      galleryStart ??= time;
      const positions = showcasePositions((time - galleryStart) / 1000);
      frames.forEach((images, f) => {
        if (positions[f] === lastPositions[f]) return;
        images.forEach((node, k) => {
          const distance = k - positions[f];
          const wrapped = distance - images.length * Math.round(distance / images.length);
          node.style.transform = `translateY(${wrapped * 100}%)`;
          const hidden = String(Math.abs(wrapped) >= .5);
          if (node.getAttribute('aria-hidden') !== hidden) node.setAttribute('aria-hidden', hidden);
        });
      });
      lastPositions = positions;
      frameRequest = requestAnimationFrame(animate);
    };
    const updatePlayback = () => {
      if (yachtVisible && !media.matches && !portrait.matches && !document.hidden) {
        if (clip.paused) void clip.play().catch(() => {});
      } else if (!clip.paused) clip.pause();
      if (galleryVisible && !media.matches && !document.hidden) {
        if (!frameRequest) frameRequest = requestAnimationFrame(animate);
      } else {
        cancelAnimationFrame(frameRequest);
        frameRequest = 0;
        galleryStart = null;
      }
    };
    const visibility = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.target === yacht) yachtVisible = entry.isIntersecting;
        if (entry.target === gallery) galleryVisible = entry.isIntersecting;
      }
      updatePlayback();
    });
    visibility.observe(yacht);
    visibility.observe(gallery);
    const measure = () => {
      height = cover.offsetHeight || innerHeight;
      cycle = back.offsetTop - cover.offsetTop;
      headerBottom = topNode.getBoundingClientRect().bottom;
      element.style.setProperty('--header-soften-end', `${Math.max(0, headerBottom + 24)}px`);
      sample();
      updateHeader();
    };
    // Wrap as the returning cover reaches the top, including native touch momentum.
    // The extra scroll space prevents the browser hitting its physical end first.
    const nativeScroll = () => {
      if (!media.matches && cycle > 0 && (window.visualViewport?.scale ?? 1) <= 1.01 && scrollY >= cycle) {
        window.scrollTo({ top: scrollY % cycle, behavior: 'instant' });
      }
      updateHeader();
    };
    const crossSeam = (delta: number) => {
      if (media.matches || !cycle || delta >= 0 || scrollY > 0) return;
      window.scrollTo({ top: cycle - 1, behavior: 'instant' });
    };
    const wheel = (event: WheelEvent) => { if (!event.ctrlKey) crossSeam(event.deltaY); };
    let touchY = 0;
    const touchStart = (event: TouchEvent) => { touchY = event.touches[0].clientY; };
    const touchMove = (event: TouchEvent) => {
      const y = event.touches[0].clientY;
      if (event.touches.length === 1) crossSeam(touchY - y);
      touchY = y;
    };
    const keyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey ||
          (event.target instanceof Element && event.target.closest('button, input, textarea, select, [contenteditable]'))) return;
      if (event.key === 'ArrowDown' || event.key === 'PageDown') crossSeam(1);
      if (event.key === 'ArrowUp' || event.key === 'PageUp') crossSeam(-1);
      if (event.key === ' ') crossSeam(event.shiftKey ? -1 : 1);
    };
    const preferenceChange = () => { measure(); updatePlayback(); };
    const dimensions = new ResizeObserver(measure);
    dimensions.observe(cover);
    dimensions.observe(topNode);
    image.addEventListener('load', measure);
    media.addEventListener('change', preferenceChange);
    portrait.addEventListener('change', updatePlayback);
    document.addEventListener('visibilitychange', updatePlayback);
    window.addEventListener('scroll', nativeScroll, { passive: true });
    window.addEventListener('wheel', wheel, { passive: true });
    window.addEventListener('touchstart', touchStart, { passive: true });
    window.addEventListener('touchmove', touchMove, { passive: true });
    window.addEventListener('keydown', keyDown);
    measure();
    return () => {
      dimensions.disconnect();
      visibility.disconnect();
      cancelAnimationFrame(frameRequest);
      image.removeEventListener('load', measure);
      media.removeEventListener('change', preferenceChange);
      portrait.removeEventListener('change', updatePlayback);
      document.removeEventListener('visibilitychange', updatePlayback);
      window.removeEventListener('scroll', nativeScroll);
      window.removeEventListener('wheel', wheel);
      window.removeEventListener('touchstart', touchStart);
      window.removeEventListener('touchmove', touchMove);
      window.removeEventListener('keydown', keyDown);
    };
  }, [timeline]);
  const lockup = (duplicate: boolean) => {
    const title = <><span className="cover-name type-cover-name">SATOR</span><span className="cover-sub type-cover-sub">Beyond Bespoke</span></>;
    return <div className="opening-lockup">
      <img className="lockup-mark" src={`/logo/sator-mark-white.svg`} width="173" height="286" alt="" />
      {duplicate ? <div className="cover-title" aria-hidden="true">{title}</div> : <h1 className="cover-title">{title}</h1>}
    </div>;
  };
  // Every image of a frame is stacked; the draw loop moves the stack so the current one fills the frame.
  const size = (name: string) => name.startsWith('ws-') ? [2560, 1440] : [1400, 1400];
  const frameImage = (image: { name: string; alt: string }, k: number) => <div key={image.name} className="frame-image" style={{ '--frame-y': `${k * 100}%` } as React.CSSProperties}>
    <img src={`/images/${image.name}.webp`} width={size(image.name)[0]} height={size(image.name)[1]} alt={image.alt} />
  </div>;
  return <main ref={root} className={`sator-site curtain-site iteration-2 iteration-3 layout-${layout} sequence opening-blue ${responsive ? 'showcase-responsive' : ''}`}>
    <div className="header-softening" aria-hidden="true" />
    <a className="skip-link" href="#studio">Skip to studio</a>
    <div className="site-top" data-tone={tone.head}>
      <span className="site-mark" aria-hidden="true" />
      <div className={wordmarkOnly ? 'site-stack site-stack-wordmark-only' : 'site-stack'}><span className="site-name">SATOR</span>{!wordmarkOnly && <span className="site-claim">Beyond Bespoke</span>}</div>
      {email && <Contact email={email} tone={tone.head} arrow={false} reveal />}
    </div>
    <div className="scroll-cue" data-tone={tone.cue} aria-hidden="true"><span>Scroll</span><svg width="12" height="16" viewBox="0 0 12 16" fill="none"><path d="M6 1v13M1.5 9.5 6 14l4.5-4.5" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" /></svg></div>
    <div className="curtain-viewport">
      {timeline.scenes.map((scene, index) => {
        const style = { zIndex: index };
        if (scene.kind === 'hero' || scene.kind === 'return') return <section className={`curtain-scene curtain-opening ${scene.kind === 'return' ? 'curtain-return' : ''}`} key={scene.kind} id={scene.kind === 'hero' ? 'start' : undefined} aria-label={scene.kind === 'hero' ? 'SATOR Studio' : 'Continue to the beginning'} style={style}>{lockup(scene.kind === 'return')}</section>;
        if (scene.kind === 'yacht') return <section key="yacht" className="curtain-scene curtain-render" style={style} aria-label="M6725 at sea with a jet ski">
          <RenderImage className="curtain-image" name="ws-yacht-sea" width="2560" height="1440" alt="M6725 yacht at sea with a jet ski" />
          <video className="curtain-video" src={`/videos/${coverVideo}.mp4`} poster="/images/ws-yacht-sea.webp" muted loop playsInline preload={responsive ? 'none' : 'auto'} aria-hidden="true" />
        </section>;
        if (scene.kind === 'studio') return <section key="studio" className="curtain-scene curtain-studio curtain-studio-split" id="studio" tabIndex={-1} style={style}>
          <div className="studio-copy"><h2 className="type-heading">Studio</h2>{about.split(/\s+(?=From this arises the aim)/).map((paragraph) => <p className="type-body" key={paragraph}>{paragraph}</p>)}</div>
          <img src="/images/sk-concept.webp" width="2560" height="1810" alt="M6725 concept sketches on white paper" loading="lazy" />
        </section>;
        return <section key="gallery" className="curtain-scene curtain-gallery" style={style} aria-label="M6725 renders and details">
          <div className="gallery-stage">
            {showcaseFrames.map(frame => <figure key={frame.id} className={`gallery-frame frame-${frame.kind}`}>{frame.images.map((image, k) => frameImage(image, k))}</figure>)}
          </div>
          <div className="gallery-static">{showcaseFrames.flatMap(f => f.images).map(image => <img key={image.name} src={`/images/${image.name}.webp`} width={size(image.name)[0]} height={size(image.name)[1]} alt={image.alt} loading="lazy" />)}</div>
        </section>;
      })}
    </div>
  </main>;
}
