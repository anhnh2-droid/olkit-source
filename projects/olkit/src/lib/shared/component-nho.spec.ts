import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { OlBackdrop } from './overlay/backdrop.component';
import { OlCarouselSlide } from '../carousel/carousel-slide.component';
import { OlChatContainer } from '../chat-bubble/chat-container.component';
import { OlDrawerFooter } from '../drawer/drawer-footer.component';
import { OlDropdownHeader } from '../dropdown/dropdown-header.component';
import { OlModalFooter } from '../modal/modal-footer.component';
import { OlSidebarGroup } from '../sidebar/sidebar-group.component';
import { OlSpeedDialItem } from '../speed-dial/speed-dial-item.component';
import { OlToastContainer } from '../toast/toast-container.component';

/**
 * Chín component nhỏ mà trước đây KHÔNG spec nào chạm tới. Tám trong chín nằm
 * trong thư mục ĐÃ có spec — spec ở đó chỉ phủ component cha.
 *
 * Phần lớn là **vỏ bố cục**: ruột do nơi gọi truyền vào qua `<ng-content>`.
 * Với loại này thứ đáng khoá nhất không phải màu mà là **nội dung lồng không
 * mất** — lỗi đó im lặng hoàn toàn (build xanh, khung vẫn vẽ, chỉ ruột trống)
 * và đã mắc bốn lần: `ol-device-mockup`, `ol-chat-bubble`, `ol-sidebar-item`,
 * `ol-tabs`.
 */
describe('component nhỏ chưa được phủ', () => {
  /**
   * Dựng component chủ bọc nội dung THẬT rồi đếm — cách duy nhất thấy ruột mất.
   * Phải viết từng component chủ một: `imports: [Comp as never]` không qua
   * được trình biên dịch Angular (NG1010), nó đòi mảng tường minh.
   */
  describe('vỏ bố cục — nội dung lồng phải sống', () => {
    @Component({
      standalone: true,
      imports: [OlCarouselSlide, OlDrawerFooter, OlModalFooter, OlDropdownHeader, OlSidebarGroup],
      template: `
        <ol-carousel-slide><i class="ruot cs">X</i></ol-carousel-slide>
        <ol-drawer-footer><i class="ruot df">X</i></ol-drawer-footer>
        <ol-modal-footer><i class="ruot mf">X</i></ol-modal-footer>
        <ol-dropdown-header><i class="ruot dh">X</i></ol-dropdown-header>
        <ol-sidebar-group><i class="ruot sg">X</i></ol-sidebar-group>
      `,
    })
    class ChuVo {}

    it.each([
      ['ol-carousel-slide', '.cs'],
      ['ol-drawer-footer', '.df'],
      ['ol-modal-footer', '.mf'],
      ['ol-dropdown-header', '.dh'],
      ['ol-sidebar-group', '.sg'],
    ])('%s giữ được nội dung lồng', (_ten, sel) => {
      TestBed.resetTestingModule();
      const f = TestBed.createComponent(ChuVo);
      f.detectChanges();
      const el = f.nativeElement as HTMLElement;
      expect(el.querySelector(sel)?.textContent).toBe('X');
      // ĐỐI CHỨNG DƯƠNG: cả năm vỏ đều dựng ra ruột, không phải chỉ cái này
      expect(el.querySelectorAll('.ruot').length).toBe(5);
    });

    /**
     * `ol-chat-container` khai BA `<ng-content>` — dấu hiệu của bẫy mất nội
     * dung. Ở đây an toàn vì chúng phân biệt bằng `select=`, nhưng phải khoá
     * lại: ai đó bỏ `select=` là mất ruột ở mọi khe cùng lúc.
     */
    it('ol-chat-container: cả ba khe đều nhận được nội dung', () => {
      @Component({
        standalone: true,
        imports: [OlChatContainer],
        template: `
          <ol-chat-container>
            <b slot="header-actions" class="a">A</b>
            <b class="b">B</b>
            <b slot="footer" class="c">C</b>
          </ol-chat-container>
        `,
      })
      class Chu {}
      const f = TestBed.createComponent(Chu);
      f.detectChanges();
      const el = f.nativeElement as HTMLElement;
      expect(el.querySelector('.a')?.textContent).toBe('A');
      expect(el.querySelector('.b')?.textContent).toBe('B');
      expect(el.querySelector('.c')?.textContent).toBe('C');
    });
  });

  describe('ol-backdrop', () => {
    const dung = (dat: Record<string, unknown>) => {
      TestBed.resetTestingModule();
      const f = TestBed.createComponent(OlBackdrop);
      for (const [k, v] of Object.entries(dat)) f.componentRef.setInput(k, v);
      f.detectChanges();
      return f;
    };

    it('visible=false thì KHÔNG dựng lớp phủ', () => {
      expect(
        (dung({ visible: false }).nativeElement as HTMLElement).querySelector('div'),
      ).toBeNull();
      // ĐỐI CHỨNG DƯƠNG: bật thì có
      expect(
        (dung({ visible: true }).nativeElement as HTMLElement).querySelector('div'),
      ).not.toBeNull();
    });

    it('opacity đi vào style thật', () => {
      const el = (dung({ visible: true, opacity: 0.3 }).nativeElement as HTMLElement).querySelector(
        'div',
      ) as HTMLElement;
      expect(el.style.opacity).toBe('0.3');
    });

    it('bấm vào lớp phủ phát backdropClick', () => {
      const f = dung({ visible: true });
      let dem = 0;
      f.componentInstance.backdropClick.subscribe(() => dem++);
      (f.nativeElement as HTMLElement).querySelector('div')!.click();
      expect(dem).toBe(1);
    });
  });

  describe('ol-speed-dial-item', () => {
    // `label` là `input.required` — không truyền thì Angular ném NG0950 ngay
    // lúc dựng. Lượt viết test đầu quên, đỏ với "Input label is required".
    const dung = (dat: Record<string, unknown> = {}) => {
      TestBed.resetTestingModule();
      const f = TestBed.createComponent(OlSpeedDialItem);
      f.componentRef.setInput('label', 'Chia sẻ');
      for (const [k, v] of Object.entries(dat)) f.componentRef.setInput(k, v);
      f.detectChanges();
      return f;
    };

    it('bấm phát onClick; bị khoá thì NUỐT', () => {
      const f = dung();
      let dem = 0;
      f.componentInstance.onClick.subscribe(() => dem++);
      f.componentInstance.handleClick(new MouseEvent('click'));
      expect(dem).toBe(1);

      const g = dung({ disabled: true });
      let dem2 = 0;
      g.componentInstance.onClick.subscribe(() => dem2++);
      g.componentInstance.handleClick(new MouseEvent('click'));
      expect(dem2).toBe(0);
    });

    it('customClass dùng bí danh `class` nên nơi gọi viết class= như thường', () => {
      expect(dung({ class: 'rieng' }).componentInstance.customClass()).toBe('rieng');
    });
  });

  describe('ol-toast-container', () => {
    it('sáu vị trí ra sáu bộ class khác nhau, đều neo cố định', () => {
      TestBed.resetTestingModule();
      const f = TestBed.createComponent(OlToastContainer);
      f.detectChanges();
      const vt = [
        'top-left',
        'top-center',
        'top-right',
        'bottom-left',
        'bottom-center',
        'bottom-right',
      ] as const;
      const cls = vt.map((v) => f.componentInstance.getContainerClasses(v));
      expect(new Set(cls).size).toBe(6);
      for (const c of cls) expect(c).toContain('fixed');
      // hai vị trí giữa phải tự căn giữa, hai bên thì không
      expect(cls[1]).toContain('-translate-x-1/2');
      expect(cls[0]).not.toContain('-translate-x-1/2');
    });
  });
});
