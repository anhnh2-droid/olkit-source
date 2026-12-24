import { Injectable } from '@angular/core';

/** Rời một tooltip rồi vào phần tử khác trong khoảng này thì hiện ngay (ms). */
export const TOOLTIP_GROUP_TIMEOUT = 400;

/** Cái đang hiện, để tooltip mới thay chỗ nó ngay. */
export interface TooltipGroupMember {
  closeNow(): void;
}

/**
 * Cả trang chỉ có một tooltip mỗi lúc. Lướt qua dãy nút thì tooltip kế thay
 * thẳng cái cũ, không chờ và không chạy lại hiệu ứng, như `Tooltip.Provider`
 * của Base UI (bản ReUI dùng). Mỗi tooltip tự chạy riêng thì lúc lướt có hai,
 * ba cái chồng nhau, cái đang hiện dần cái đang tắt: nhìn thành giật.
 */
@Injectable({ providedIn: 'root' })
export class OlTooltipGroup {
  private current: TooltipGroupMember | null = null;
  private leftAt = Number.NEGATIVE_INFINITY;

  /** Đang có tooltip khác, hoặc vừa rời một cái. */
  isWarm(member: TooltipGroupMember): boolean {
    return (
      (this.current !== null && this.current !== member) ||
      Date.now() - this.leftAt < TOOLTIP_GROUP_TIMEOUT
    );
  }

  open(member: TooltipGroupMember): void {
    if (this.current !== member) this.current?.closeNow();
    this.current = member;
  }

  /** Con trỏ rời đi khi tooltip đang hiện. */
  left(): void {
    this.leftAt = Date.now();
  }

  closed(member: TooltipGroupMember): void {
    if (this.current === member) this.current = null;
  }
}
