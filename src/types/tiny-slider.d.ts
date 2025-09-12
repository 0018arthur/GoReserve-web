declare module 'tiny-slider' {
  export interface TinySliderSettings {
    container: HTMLElement | string;
    items?: number;
    autoplay?: boolean;
    autoplayButtonOutput?: boolean;
    controls?: boolean;
    nav?: boolean;
    prevButton?: string;
    nextButton?: string;
    responsive?: {
      [breakpoint: number]: {
        items: number;
      };
    };
  }

  export function tns(settings: TinySliderSettings): any;
} 