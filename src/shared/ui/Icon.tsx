import type { SVGProps } from 'react';

/** Bộ icon SVG — gắn một lần ở gốc app, dùng qua <Icon name="..."/>. */
export function IconSprite() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <symbol id="i-book" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="4" width="11" height="16" rx="2" /><path d="M8 2h9a2.5 2.5 0 0 1 2.5 2.5V17" /><path d="M7.5 9h4.5M7.5 12.5h4.5" /></symbol>
      <symbol id="i-video" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 6.5C10 5 7 4.5 3.5 5v13.5c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5c-3.5-.5-6.5 0-8.5 1.5z" /><path d="M12 6.5V20" /></symbol>
      <symbol id="i-plus" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></symbol>
      <symbol id="i-search" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round"><circle cx="8" cy="8" r="5.5" /><path d="M12.2 12.2l4 4" /></symbol>
      <symbol id="i-back" viewBox="0 0 12 20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M10 2L2 10l8 8" /></symbol>
      <symbol id="i-x" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M7 7l10 10M17 7L7 17" /></symbol>
      <symbol id="i-spk" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M3 7.5h2.5L10 4v12l-4.5-3.5H3z" fill="currentColor" /><path d="M13.5 7a4 4 0 0 1 0 6" /><path d="M16 4.5a7.5 7.5 0 0 1 0 11" /></symbol>
      <symbol id="i-up" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 16V4M7 9l5-5 5 5" /><path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" /></symbol>
      <symbol id="i-play" viewBox="0 0 12 14" fill="currentColor"><path d="M1 1.8v10.4c0 .8.9 1.3 1.6.8l8.2-5.2c.6-.4.6-1.2 0-1.6L2.6 1C1.9.5 1 1 1 1.8z" /></symbol>
      <symbol id="i-clock" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="8" cy="8" r="6.5" /><path d="M8 4.5V8l2.5 1.5" /></symbol>
      <symbol id="i-head" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M2 10V8a6 6 0 0 1 12 0v2" /><rect x="1.5" y="9.5" width="3" height="5" rx="1.2" fill="currentColor" /><rect x="11.5" y="9.5" width="3" height="5" rx="1.2" fill="currentColor" /></symbol>
      <symbol id="i-pen" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 16l1-4 8-8 3 3-8 8z" /><path d="M11 6l3 3" /></symbol>
      <symbol id="i-mark" viewBox="0 0 18 20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round"><path d="M3 2.5h12v15l-6-4-6 4z" /></symbol>
      <symbol id="i-check" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9.5l4 4 8-9" /></symbol>
    </svg>
  );
}

export type IconName =
  | 'book' | 'video' | 'plus' | 'search' | 'back' | 'x' | 'spk' | 'up'
  | 'play' | 'clock' | 'head' | 'pen' | 'mark' | 'check';

export function Icon({ name, ...rest }: { name: IconName } & SVGProps<SVGSVGElement>) {
  return (
    <svg aria-hidden="true" {...rest}>
      <use href={`#i-${name}`} />
    </svg>
  );
}
