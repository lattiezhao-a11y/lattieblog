// Lets plain `tsc` type `.astro` imports made from `.ts` modules (e.g. src/components/academic/index.ts).
declare module '*.astro' {
  import type { AstroComponentFactory } from 'astro/runtime/server/index.js';
  const Component: AstroComponentFactory;
  export default Component;
}
