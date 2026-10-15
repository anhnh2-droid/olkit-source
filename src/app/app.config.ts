import {
  ApplicationConfig,
  provideBrowserGlobalErrorListeners,
  provideZonelessChangeDetection,
} from '@angular/core';
import { provideRouter, withComponentInputBinding, withInMemoryScrolling } from '@angular/router';
import { routes } from './app.routes';
import { OlIconService } from '@edmicro/olkit-icons';

// Cấu hình loader nạp registry theo nhu cầu cho ứng dụng Docs qua JSON đơn lẻ (tránh EMFILE 8900+ files)
OlIconService.setRegistryLoader(async (collection: string) => {
  let rawMap: Record<string, string> | null = null;
  switch (collection) {
    case 'solar':
      rawMap = (
        await import('../../projects/olkit-icons/src/lib/icon/collections/solar.json')
      ).default as unknown as Record<string, string>;
      break;
    case 'lucide':
      rawMap = (
        await import('../../projects/olkit-icons/src/lib/icon/collections/lucide.json')
      ).default as unknown as Record<string, string>;
      break;
    case 'mynaui':
      rawMap = (
        await import('../../projects/olkit-icons/src/lib/icon/collections/mynaui.json')
      ).default as unknown as Record<string, string>;
      break;
    case 'olkit':
      rawMap = (
        await import('../../projects/olkit-icons/src/lib/icon/collections/olkit.json')
      ).default as unknown as Record<string, string>;
      break;
    default:
      return null;
  }

  if (!rawMap) return null;

  const result: Record<string, string> = {};
  for (const [key, svg] of Object.entries(rawMap)) {
    const cleanKey = key.replace(/[:\-]/g, '_');
    const kebab = key.replace(/_/g, '-');
    result[`${collection}_${cleanKey}`] = svg;
    result[`${collection}:${kebab}`] = svg;
    result[`${collection}:${cleanKey}`] = svg;
    if (!result[cleanKey] || collection === 'olkit') {
      result[cleanKey] = svg;
    }
    if (!result[kebab] || collection === 'olkit') {
      result[kebab] = svg;
    }
    const baseKey = cleanKey.replace(/_(linear|bold|broken|outline|bold_duotone|line_duotone)$/, '');
    if (baseKey !== cleanKey) {
      if (!result[baseKey] || collection === 'olkit') result[baseKey] = svg;
      const baseKebab = baseKey.replace(/_/g, '-');
      if (!result[baseKebab] || collection === 'olkit') result[baseKebab] = svg;
    }
  }
  return result;
});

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
