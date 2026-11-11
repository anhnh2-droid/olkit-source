import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button';
import { OlCard } from '@edmicro/olkit/card';
import { OlEmpty } from '@edmicro/olkit/empty';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import {
  solar_book_bold,
  solar_book_bookmark_bold,
  solar_box_bold,
  solar_clipboard_text_bold,
  solar_document_bold,
  solar_gallery_bold,
  solar_link_bold,
  solar_music_note_bold,
  solar_videocamera_bold_duotone,
} from '@edmicro/olkit-icons/solar';
import type {
  ResourceCategory,
  ResourceTone,
} from '../../../../../shared/models/home-teacher.types';

/** Loại học liệu kèm đích điều hướng do trang gắn vào. */
export type ResourceCategoryView = ResourceCategory & { route: string };

/**
 * Ánh xạ tone panel pastel của artboard sang nền soft của token olkit.
 *
 * Chuỗi class viết LITERAL đầy đủ để Tailwind quét thấy — cấm ghép
 * class lúc chạy dạng `bg-[${...}]`.
 */
const TONE_PANEL_CLASS: Record<ResourceTone, string> = {
  brand: 'bg-brand-softer',
  success: 'bg-success-soft',
  warning: 'bg-warning-soft',
  danger: 'bg-danger-soft',
  info: 'bg-brand-soft',
};

const TONE_ICON_CLASS: Record<ResourceTone, string> = {
  brand: 'text-fg-brand',
  success: 'text-fg-success',
  warning: 'text-fg-warning-strong',
  danger: 'text-fg-danger',
  info: 'text-fg-brand',
};

@Component({
  selector: 'app-resource-grid',
  standalone: true,
  imports: [OlCard, OlButton, OlEmpty, OlIcon],
  providers: [
    provideOlIcons({
      solar_book_bold,
      solar_book_bookmark_bold,
      solar_box_bold,
      solar_clipboard_text_bold,
      solar_document_bold,
      solar_gallery_bold,
      solar_link_bold,
      solar_music_note_bold,
      solar_videocamera_bold_duotone,
    }),
  ],
  templateUrl: './resource-grid.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResourceGrid {
  /** Các loại học liệu — rỗng thì vẽ `ol-empty`. */
  readonly categories = input.required<ResourceCategoryView[]>();

  /** Bấm “Xem ngay” của thẻ — trang điều hướng theo `route` của thẻ. */
  readonly selectCategory = output<ResourceCategoryView>();

  /** Lớp nền + layout cho thẻ, gộp một binding để không trộn class tĩnh. */
  protected tileClass(item: ResourceCategoryView): string {
    return `block h-full rounded-lg ${TONE_PANEL_CLASS[item.tone]}`;
  }

  protected iconClass(item: ResourceCategoryView): string {
    return TONE_ICON_CLASS[item.tone];
  }
}
