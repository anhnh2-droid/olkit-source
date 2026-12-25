import { InjectionToken } from '@angular/core';

/**
 * `ol-drawer` tự cung cấp mình qua token này để `ol-drawer-header` gọi được
 * `requestClose()` mà không phải import `OlDrawer` — `drawer.component.ts` đã import
 * header (cho `contentChild`), import ngược lại là vòng.
 */
export interface OlDrawerContext {
  requestClose(): void;
}

export const OL_DRAWER = new InjectionToken<OlDrawerContext>('OL_DRAWER');
