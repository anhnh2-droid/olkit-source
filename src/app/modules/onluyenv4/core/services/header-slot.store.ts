import { DestroyRef, Injectable, TemplateRef, signal } from '@angular/core';
import type { HeaderBack } from '../../shared/models/header.types';

/**
 * Khe header do MÀN khai lúc chạy — header (khung) đọc, màn ghi.
 *
 *   actions  nút riêng của màn chèn vào cụm phải (`appHeaderActions`)
 *   content  ruột header thay trọn khi route khai `variant: 'custom'`
 *            (`appHeaderContent`)
 *   back     nút ← có đích phụ thuộc trạng thái (`setBack`)
 *   crumb    mục CUỐI của đường dẫn do màn biết lúc chạy (tên học sinh…) —
 *            `setCrumb`
 *
 * `release` chỉ gỡ khi ĐÚNG thứ đang giữ: chuyển màn thì màn mới có thể đăng
 * ký TRƯỚC khi màn cũ huỷ — gỡ mù là xoá mất khe của màn mới.
 */
@Injectable({ providedIn: 'root' })
export class HeaderSlotStore {
  private readonly actionsTpl = signal<TemplateRef<unknown> | null>(null);
  private readonly contentTpl = signal<TemplateRef<unknown> | null>(null);
  private readonly backSpec = signal<HeaderBack | null>(null);
  private readonly crumbLabel = signal<(() => string) | null>(null);

  readonly actions = this.actionsTpl.asReadonly();
  readonly content = this.contentTpl.asReadonly();
  readonly back = this.backSpec.asReadonly();
  /** Nhãn mục cuối đường dẫn do màn khai (hàm đọc signal của màn), hoặc null. */
  readonly crumb = this.crumbLabel.asReadonly();

  registerActions(tpl: TemplateRef<unknown>): void {
    this.actionsTpl.set(tpl);
  }
  releaseActions(tpl: TemplateRef<unknown>): void {
    if (this.actionsTpl() === tpl) this.actionsTpl.set(null);
  }

  registerContent(tpl: TemplateRef<unknown>): void {
    this.contentTpl.set(tpl);
  }
  releaseContent(tpl: TemplateRef<unknown>): void {
    if (this.contentTpl() === tpl) this.contentTpl.set(null);
  }

  /** Khai nút ← cho màn đang mở; tự gỡ khi màn huỷ (`destroyRef` của màn). */
  setBack(spec: HeaderBack, destroyRef: DestroyRef): void {
    this.backSpec.set(spec);
    destroyRef.onDestroy(() => {
      if (this.backSpec() === spec) this.backSpec.set(null);
    });
  }

  /**
   * Nối thêm một mục vào CUỐI đường dẫn trên header — ví dụ tên học sinh ở
   * màn chi tiết. `label` là hàm (đọc signal của màn) để nhãn đổi theo dữ
   * liệu. Tự gỡ khi màn huỷ.
   */
  setCrumb(label: () => string, destroyRef: DestroyRef): void {
    this.crumbLabel.set(label);
    destroyRef.onDestroy(() => {
      if (this.crumbLabel() === label) this.crumbLabel.set(null);
    });
  }
}
