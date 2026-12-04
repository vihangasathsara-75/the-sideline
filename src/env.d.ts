/// <reference types="astro/client" />

declare const __INCLUDE_DRAFTS__: boolean;

declare module "*.csv?raw" {
  const content: string;
  export default content;
}

declare module "*.svg?url" {
  const src: string;
  export default src;
}
