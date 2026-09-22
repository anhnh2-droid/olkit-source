import {
  ApplicationConfig,
  provideBrowserGlobalErrorListeners,
  provideZonelessChangeDetection,
} from '@angular/core';
import {
  provideRouter,
  withComponentInputBinding,
  withInMemoryScrolling,
} from '@angular/router';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZonelessChangeDetection(),
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes,
      withInMemoryScrolling({
        scrollPositionRestoration: 'top',
        anchorScrolling: 'enabled',
      }),
      /**
       * Tham số đường dẫn vào thẳng `input()` của component.
       *
       * Không bật thì màn có `:id` phải tự `inject(ActivatedRoute)` và đọc
       * `snapshot` — mà snapshot chỉ đọc một lần, nên điều hướng giữa hai bản
       * ghi mà router dùng lại component sẽ giữ nguyên dữ liệu cũ.
       */
      withComponentInputBinding(),
    ),
  ],
};
