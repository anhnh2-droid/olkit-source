import { Directive, TemplateRef, inject } from '@angular/core';
import type { AppNavItem, AppNavItemVariant, AppNavUser, AppNavUserAction } from './app-nav.types';

/**
 * Các khe template của `ol-app-nav`.
 *
 * Nơi dùng truyền `<ng-template olAppNavXxx let-...>` vào trong
 * `<ol-app-nav>`; vùng nào không truyền thì component vẽ giao diện mặc định.
 *
 * Template chỉ thay PHẦN RUỘT. Phần vỏ vẫn do component giữ để mọi nơi dùng
 * có cùng hành vi mà không phải chép lại:
 *
 *   mục    `<a routerLink>` / `<button>`, mục đang chọn, tooltip khi thu gọn,
 *          mục bị khoá, đóng khay mobile khi bấm
 *   tài khoản  nút mở popup, `aria-expanded`, đóng popup khi chọn
 *
 * `ngTemplateContextGuard` cho trình biên dịch biết kiểu của `let-...` —
 * thiếu nó thì mọi biến trong template là `any`.
 */

/** Ngữ cảnh template một mục. */
export interface AppNavItemContext {
  $implicit: AppNavItem;
  /** Menu dọc đang thu gọn (luôn `false` ở `sheet`/`bar`). */
  collapsed: boolean;
  /** Mục đang chọn — theo `activeId` hoặc router. */
  active: boolean;
  /** Cấp trong cây: 1 = mục gốc, 2 = con, 3 = cháu. */
  level: number;
  /** Mục có con và đang mở. */
  expanded: boolean;
  variant: AppNavItemVariant;
}

/** Ngữ cảnh khe đầu / chân menu (`olAppNavHeader` · `olAppNavFooter`). */
export interface AppNavSlotContext {
  /** Menu dọc đang thu gọn (luôn `false` trong khay mobile). */
  $implicit: boolean;
  collapsed: boolean;
  /** `rail`: trong menu dọc. `sheet`: trong khay mobile. */
  variant: 'rail' | 'sheet';
}

/** Ngữ cảnh template logo. */
export interface AppNavLogoContext {
  /** Menu đang thu gọn. */
  $implicit: boolean;
  collapsed: boolean;
}

/** Ngữ cảnh template thẻ tài khoản. */
export interface AppNavUserContext {
  $implicit: AppNavUser;
  collapsed: boolean;
  /** Chữ cái đầu dựng sẵn ("Nguyễn Nhật Linh" → "NL"). */
  initials: string;
  /** `rail`: nút ở đáy menu dọc. `sheet`: khối đầu khay mobile. */
  variant: 'rail' | 'sheet';
}

/** Ngữ cảnh template menu tài khoản (ruột popup). */
export interface AppNavUserMenuContext {
  $implicit: AppNavUser;
  /** Danh sách mục đã chốt (`user.actions` hoặc mặc định). */
  actions: readonly AppNavUserAction[];
  initials: string;
  /** Phát `userAction` + đóng popup — gọi khi người dùng chọn một mục. */
  select: (action: AppNavUserAction) => void;
  /** Chỉ đóng popup (trong khay mobile: đóng khay). */
  close: () => void;
  /**
   * Nơi vẽ: `popup` (nổi cạnh sidebar, mở được menu con SANG NGANG) hoặc
   * `sheet` (khay mobile — không có chỗ ngang, nên xổ xuống tại chỗ).
   */
  variant: 'popup' | 'sheet';
  /**
   * Phần nào của menu đang vẽ. `all`: trọn menu (popup; khay khi
   * `mobileUserMenu="bottom"`). Khay với `mobileUserMenu="split"` vẽ template
   * HAI lần: `top` ngay dưới thẻ tài khoản (việc thường, cài đặt), `bottom`
   * cuối khay (mục phụ). Mục `danger` ở `split` do component vẽ thành nút icon
   * trên thẻ tài khoản — template đừng vẽ lại ở `bottom`.
   */
  part: 'all' | 'top' | 'bottom';
}

/** `<ng-template olAppNavItem let-item let-active="active" let-variant="variant">` */
@Directive({ selector: 'ng-template[olAppNavItem]', standalone: true })
export class OlAppNavItemDef {
  readonly template = inject<TemplateRef<AppNavItemContext>>(TemplateRef);
  static ngTemplateContextGuard(_dir: OlAppNavItemDef, ctx: unknown): ctx is AppNavItemContext {
    return true;
  }
}

/**
 * `<ng-template olAppNavHeader let-collapsed>` — vùng ngay dưới logo, trên
 * các mục (ví dụ bộ chọn vai Quản trị / Giảng dạy). Cũng hiện ở đầu khay mobile.
 */
@Directive({ selector: 'ng-template[olAppNavHeader]', standalone: true })
export class OlAppNavHeaderDef {
  readonly template = inject<TemplateRef<AppNavSlotContext>>(TemplateRef);
  static ngTemplateContextGuard(_dir: OlAppNavHeaderDef, ctx: unknown): ctx is AppNavSlotContext {
    return true;
  }
}

/**
 * `<ng-template olAppNavFooter let-collapsed>` — vùng cuối danh sách mục chính,
 * trên đường kẻ (ví dụ ô "Niên khoá 2026 - 2027"). Cũng hiện cuối khay mobile.
 */
@Directive({ selector: 'ng-template[olAppNavFooter]', standalone: true })
export class OlAppNavFooterDef {
  readonly template = inject<TemplateRef<AppNavSlotContext>>(TemplateRef);
  static ngTemplateContextGuard(_dir: OlAppNavFooterDef, ctx: unknown): ctx is AppNavSlotContext {
    return true;
  }
}

/** `<ng-template olAppNavLogo let-collapsed>` */
@Directive({ selector: 'ng-template[olAppNavLogo]', standalone: true })
export class OlAppNavLogoDef {
  readonly template = inject<TemplateRef<AppNavLogoContext>>(TemplateRef);
  static ngTemplateContextGuard(_dir: OlAppNavLogoDef, ctx: unknown): ctx is AppNavLogoContext {
    return true;
  }
}

/** `<ng-template olAppNavUser let-user let-collapsed="collapsed">` */
@Directive({ selector: 'ng-template[olAppNavUser]', standalone: true })
export class OlAppNavUserDef {
  readonly template = inject<TemplateRef<AppNavUserContext>>(TemplateRef);
  static ngTemplateContextGuard(_dir: OlAppNavUserDef, ctx: unknown): ctx is AppNavUserContext {
    return true;
  }
}

/** `<ng-template olAppNavUserMenu let-user let-actions="actions" let-select="select">` */
@Directive({ selector: 'ng-template[olAppNavUserMenu]', standalone: true })
export class OlAppNavUserMenuDef {
  readonly template = inject<TemplateRef<AppNavUserMenuContext>>(TemplateRef);
  static ngTemplateContextGuard(
    _dir: OlAppNavUserMenuDef,
    ctx: unknown,
  ): ctx is AppNavUserMenuContext {
    return true;
  }
}

/** Gom sáu directive để nơi dùng nhập một lần: `imports: [OlAppNav, OL_APP_NAV_TEMPLATES]`. */
export const OL_APP_NAV_TEMPLATES = [
  OlAppNavItemDef,
  OlAppNavHeaderDef,
  OlAppNavFooterDef,
  OlAppNavLogoDef,
  OlAppNavUserDef,
  OlAppNavUserMenuDef,
] as const;
