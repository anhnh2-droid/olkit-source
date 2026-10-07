import { Directive, TemplateRef, inject } from '@angular/core';

/**
 * Các khe template của `ol-app-header`. Vùng nào không truyền thì component
 * vẽ giao diện mặc định. Khung (kiểu nhìn, dính đỉnh, nền mobile, chiều cao)
 * luôn do component giữ.
 *
 *   olAppHeaderTitle    thay khối tiêu đề (breadcrumb, avatar lớp…)
 *   olAppHeaderActions  cụm bên phải (chip, chuông…)
 *   olAppHeaderContent  thay TOÀN BỘ ruột — thanh làm bài (đồng hồ + tiến
 *                       trình + Nộp bài); khi có, nút quay lại / tiêu đề /
 *                       ô tìm không vẽ
 */

/** Ngữ cảnh khe — chưa mang dữ liệu; để sẵn cho mở rộng không phá API. */
export type AppHeaderSlotContext = Record<string, never>;

/** `<ng-template olAppHeaderTitle>` */
@Directive({ selector: 'ng-template[olAppHeaderTitle]', standalone: true })
export class OlAppHeaderTitleDef {
  readonly template = inject<TemplateRef<AppHeaderSlotContext>>(TemplateRef);
}

/** `<ng-template olAppHeaderActions>` */
@Directive({ selector: 'ng-template[olAppHeaderActions]', standalone: true })
export class OlAppHeaderActionsDef {
  readonly template = inject<TemplateRef<AppHeaderSlotContext>>(TemplateRef);
}

/** `<ng-template olAppHeaderContent>` */
@Directive({ selector: 'ng-template[olAppHeaderContent]', standalone: true })
export class OlAppHeaderContentDef {
  readonly template = inject<TemplateRef<AppHeaderSlotContext>>(TemplateRef);
}

/** Gom sẵn để import một lần. */
export const OL_APP_HEADER_TEMPLATES = [
  OlAppHeaderTitleDef,
  OlAppHeaderActionsDef,
  OlAppHeaderContentDef,
] as const;
