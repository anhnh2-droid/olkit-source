import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { describe, expect, it, beforeEach } from 'vitest';

import { OlBreadcrumbItem } from './breadcrumb-item.component';
import { BreadcrumbSeparator, BreadcrumbSize, OlBreadcrumb } from './breadcrumb.component';

/**
 * `ol-breadcrumb-item` khai **9 input** mà trước đây KHÔNG spec nào chạm tới —
 * thư mục `breadcrumb/` có spec nhưng chỉ phủ component cha.
 *
 * Hai luật đáng khoá nhất, cả hai đều là **cấu trúc** chứ không phải màu:
 *
 *   1. Mục hiện tại KHÔNG được là liên kết. `isCurrent()` gom ba đường
 *      (`current` · `active` · `status="active"`) — trang đang đứng mà vẫn bấm
 *      được là điều hướng vào chính nó.
 *   2. `routerLink` thắng `href` khi có cả hai: điều hướng trong ứng dụng
 *      không tải lại trang.
 */
describe('OlBreadcrumbItem', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
  });

  const build = (inputs: Record<string, unknown>) => {
    const f = TestBed.createComponent(OlBreadcrumbItem);
    for (const [k, v] of Object.entries(inputs)) f.componentRef.setInput(k, v);
    f.detectChanges();
    return f;
  };

  it('có routerLink thì sinh thẻ a, không có thì không', () => {
    expect(
      build({ label: 'Trang chủ', routerLink: '/' }).nativeElement.querySelector('a'),
    ).not.toBeNull();
    // ĐỐI CHỨNG: không liên kết thì vẫn render nhãn, chỉ không phải <a>
    const withoutLink = build({ label: 'Trang chủ' }).nativeElement as HTMLElement;
    expect(withoutLink.querySelector('a')).toBeNull();
    expect(withoutLink.textContent).toContain('Trang chủ');
  });

  it('href sinh thẻ a mang đúng đường dẫn', () => {
    const a = build({ label: 'Ngoài', href: '/ngoai' }).nativeElement.querySelector('a');
    expect(a?.getAttribute('href')).toBe('/ngoai');
  });

  it('routerLink THẮNG href khi có cả hai', () => {
    const a = build({
      label: 'X',
      routerLink: '/trong',
      href: '/ngoai',
    }).nativeElement.querySelector('a');
    // routerLink dựng href riêng của Router, không phải chuỗi '/ngoai'
    expect(a?.getAttribute('href')).not.toBe('/ngoai');
  });

  it('mục hiện tại KHÔNG bấm được, qua cả ba đường', () => {
    for (const inputs of [{ current: true }, { active: true }, { status: 'active' as const }]) {
      const el = build({ label: 'Đang xem', routerLink: '/x', ...inputs })
        .nativeElement as HTMLElement;
      expect(el.querySelector('a')).toBeNull();
      // ĐỐI CHỨNG DƯƠNG: nhãn vẫn hiện, không phải bị ẩn cả mục
      expect(el.textContent).toContain('Đang xem');
    }
  });

  it('icon render khi có, không sinh thẻ rỗng khi không', () => {
    // Đếm theo TÊN icon: template còn một `ol-icon` nữa cho dấu ngăn
    // (`alt-arrow-right`), đếm tổng số thẻ là dính nó — lượt đầu mong 1 mà ra 2.
    //
    // Và phải đọc qua INSTANCE: icon của mục đặt bằng `[name]` binding nên
    // `getAttribute('name')` trả `null`, trông y như không render.
    const iconNamesOf = (inputs: Record<string, unknown>) =>
      build(inputs)
        .debugElement.queryAll(By.css('ol-icon'))
        .map((d) => (d.componentInstance as { name: string }).name);
    expect(iconNamesOf({ label: 'X', icon: 'home' })).toContain('home');
    expect(iconNamesOf({ label: 'X' })).not.toContain('home');
  });

  it('showSeparator=false thì không vẽ dấu ngăn', () => {
    const withSep = (build({ label: 'X' }).nativeElement as HTMLElement).innerHTML.length;
    const withoutSep = (build({ label: 'X', showSeparator: false }).nativeElement as HTMLElement)
      .innerHTML.length;
    expect(withoutSep).toBeLessThan(withSep);
  });

  it('separator riêng của mục thắng separator của cha', () => {
    expect(build({ label: 'X', separator: 'slash' }).componentInstance.effectiveSeparator()).toBe(
      'slash',
    );
    // không đặt thì về mặc định 'chevron' (không có cha bọc ngoài)
    expect(build({ label: 'X' }).componentInstance.effectiveSeparator()).toBe('chevron');
  });

  /**
   * Nhãn đi qua `@if (label()) … @else <ng-content />` — hai nhánh loại trừ.
   * Nội dung lồng phải sống ở nhánh else; đây là chỗ dễ mất ruột im lặng.
   */
  it('không có label thì nội dung lồng hiện ra', () => {
    @Component({
      standalone: true,
      imports: [OlBreadcrumbItem],
      template: `<ol-breadcrumb-item><b class="slot-body">Tự đặt</b></ol-breadcrumb-item>`,
    })
    class HostWithSlot {}
    const f = TestBed.createComponent(HostWithSlot);
    f.detectChanges();
    expect((f.nativeElement as HTMLElement).querySelector('.slot-body')?.textContent).toBe(
      'Tự đặt',
    );
  });

  /**
   * `disabled` VƯỢT FIGMA có chủ ý (#1148:31348 chỉ có Initial · Hover ·
   * Active). Vì là mở rộng nên spec phải khoá đủ ba mặt, thiếu một là chặng
   * khoá chỉ MỜ ĐI chứ vẫn bấm được:
   *
   *   1. không sinh thẻ `<a>` — còn thẻ là còn Tab tới, còn mở bằng chuột giữa
   *   2. có `aria-disabled` — trình đọc màn hình phải biết
   *   3. đổi màu sang token disabled của thư viện
   */
  describe('disabled', () => {
    it('KHÔNG sinh thẻ a, dù có routerLink hay href', () => {
      for (const link of [{ routerLink: '/a' }, { href: '/a' }]) {
        const f = build({ label: 'Khoá', disabled: true, ...link });
        expect(f.debugElement.query(By.css('a'))).toBeNull();
      }

      // ĐỐI CHỨNG DƯƠNG: bỏ disabled thì thẻ a xuất hiện lại
      const f = build({ label: 'Mở', routerLink: '/a' });
      expect(f.debugElement.query(By.css('a'))).not.toBeNull();
    });

    it('mang aria-disabled, và KHÔNG render aria-disabled="false" khi bình thường', () => {
      const locked = build({ label: 'Khoá', disabled: true });
      expect(
        (locked.nativeElement as HTMLElement).querySelector('[aria-disabled="true"]'),
      ).not.toBeNull();

      const normal = build({ label: 'Thường' });
      expect((normal.nativeElement as HTMLElement).querySelector('[aria-disabled]')).toBeNull();
    });

    it('dùng token disabled của thư viện, không dùng opacity', () => {
      const f = build({ label: 'Khoá', disabled: true });
      const span = (f.nativeElement as HTMLElement).querySelector('span')!;
      const cls = [...span.classList];

      expect(cls).toContain('text-fg-disabled');
      expect(cls).toContain('cursor-not-allowed');
      expect(cls.some((c) => c.startsWith('opacity-'))).toBe(false);
    });

    /**
     * Mục cuối mà cũng bị khoá: phải hiện là KHOÁ, không phải là trang hiện
     * tại. Nếu nhánh `disabled` đứng sau `isCurrent` thì test này đỏ.
     */
    it('disabled THẮNG isCurrent về màu, và nhường aria-current', () => {
      const f = build({ label: 'Vừa cuối vừa khoá', current: true, disabled: true });
      const span = (f.nativeElement as HTMLElement).querySelector('span')!;

      expect([...span.classList]).toContain('text-fg-disabled');
      expect([...span.classList]).not.toContain('text-body-subtle');
      expect(span.getAttribute('aria-current')).toBeNull();
    });
  });

  /**
   * Mục ĐANG ĐỨNG dùng `text-heading` — ĐẬM HƠN các cấp cha, ở cả hai chế độ.
   *
   * Đổi 2026-09-24 theo yêu cầu người dùng. LỆCH FIGMA CÓ CHỦ Ý: Figma
   * `ol-breadcrumb-item` #1148:31348 `Status=Active` bind
   * `colors/text/text-body-subtle` = #6B7280, mà đo ở chế độ SÁNG nó chỉ đạt
   * tương phản **4,83** trong khi các cấp cha (`text-body`) đạt **7,56** —
   * trang đang đứng NHẠT HƠN cấp cha, ngược ngữ nghĩa.
   *
   * `text-heading` cho 17,75 (sáng) và 20,13 (tối), và tự lật theo `.dark` nên
   * không cần nhánh `dark:` riêng như bản cũ — bản cũ phải viết
   * `text-body-subtle dark:text-heading` vì ở nhánh tối `--text-body-subtle`
   * bị đặt BẰNG HỆT `--text-body`, hai trạng thái trùng màu.
   *
   * Khoá cả hai chiều: phải CÓ `text-heading`, và phải KHÔNG CÒN cặp cũ —
   * thiếu chiều sau thì ai thêm lại `text-body-subtle` vẫn xanh.
   */
  it('mục đang đứng dùng text-heading, đậm hơn cấp cha ở cả hai chế độ', () => {
    const f = build({ label: 'Trang này', current: true });
    const cls = [...(f.nativeElement as HTMLElement).querySelector('span')!.classList];

    expect(cls).toContain('text-heading');
    expect(cls).not.toContain('text-body-subtle');
    expect(cls).not.toContain('dark:text-heading');
  });

  /**
   * `size` của mục: để trống thì theo `ol-breadcrumb` cha (giống
   * `effectiveSeparator`), đặt riêng thì thắng cha, không có cha thì `base`.
   *
   * Phải khoá ở CẢ BỐN nhánh render của nhãn — ba thẻ `<a>` và `<span>` — vì
   * mỗi nhánh tự khai class; sót một nhánh là chặng đó lệch cỡ chữ im lặng.
   */
  describe('size', () => {
    @Component({
      standalone: true,
      imports: [OlBreadcrumb, OlBreadcrumbItem],
      template: `<ol-breadcrumb [size]="parentSize()">
        <ol-breadcrumb-item
          label="Chặng"
          [size]="itemSize()"
          [routerLink]="routerLink()"
          [href]="href()"
          [clickable]="clickable()"
          [current]="current()"
          [disabled]="disabled()"
          [icon]="icon()"
          [separator]="separator()"
        />
      </ol-breadcrumb>`,
    })
    class SizeHost {
      readonly parentSize = signal<BreadcrumbSize>('base');
      readonly itemSize = signal<BreadcrumbSize | null>(null);
      readonly routerLink = signal<string | null>(null);
      readonly href = signal<string | null>(null);
      readonly clickable = signal(true);
      readonly current = signal(false);
      readonly disabled = signal(false);
      readonly icon = signal<string | null>(null);
      readonly separator = signal<BreadcrumbSeparator | null>(null);
    }

    type HostProps = Partial<{
      parentSize: BreadcrumbSize;
      itemSize: BreadcrumbSize | null;
      routerLink: string | null;
      href: string | null;
      clickable: boolean;
      current: boolean;
      disabled: boolean;
      icon: string | null;
      separator: BreadcrumbSeparator | null;
    }>;

    const render = (props: HostProps) => {
      const f = TestBed.createComponent(SizeHost);
      for (const [k, v] of Object.entries(props)) {
        (f.componentInstance[k as keyof HostProps] as { set(v: unknown): void }).set(v);
      }
      f.detectChanges();
      return f;
    };

    /** Nhãn là phần tử đầu của `<li>`: `<a>` hoặc `<span>`, tuỳ nhánh. */
    const labelOf = (f: ComponentFixture<SizeHost>) => {
      const li = (f.nativeElement as HTMLElement).querySelector('li')!;
      return { li, label: li.firstElementChild as HTMLElement };
    };

    const TEXT_SIZE = /^text-(?:2xs|xs|sm|base|lg)$/;
    const sizeClassesOf = (el: HTMLElement) =>
      [...el.classList].filter((c) => TEXT_SIZE.test(c) || c.startsWith('gap-'));

    const iconSizeOf = (f: ComponentFixture<SizeHost>, name: string) =>
      f.debugElement
        .queryAll(By.css('ol-icon'))
        .map((d) => d.componentInstance as { name: string; size: string })
        .find((i) => i.name === name)?.size;

    const branches: { branch: string; props: HostProps; tag: string }[] = [
      { branch: 'routerLink', props: { routerLink: '/a' }, tag: 'A' },
      {
        branch: 'routerLink + clickable=false',
        props: { routerLink: '/a', clickable: false },
        tag: 'A',
      },
      { branch: 'href', props: { href: '/a' }, tag: 'A' },
      { branch: 'current', props: { routerLink: '/a', current: true }, tag: 'SPAN' },
      { branch: 'disabled', props: { routerLink: '/a', disabled: true }, tag: 'SPAN' },
    ];

    it('mặc định base — nhãn giữ đúng class cũ', () => {
      const { li, label } = labelOf(render({ routerLink: '/a' }));
      expect([...label.classList].sort()).toEqual(
        'inline-flex items-center gap-1.5 text-sm font-medium text-body hover:text-fg-brand dark:hover:text-fg-brand transition-colors select-none'
          .split(' ')
          .sort(),
      );
      expect([...li.classList].sort()).toEqual(['gap-1.5', 'inline-flex', 'items-center']);
    });

    for (const { branch, props, tag } of branches) {
      it(`mục theo size của cha — nhánh ${branch}`, () => {
        const { li, label } = labelOf(render({ parentSize: 'xs', ...props }));
        expect(label.tagName).toBe(tag);
        expect(sizeClassesOf(label).sort()).toEqual(['gap-1', 'text-2xs']);
        expect(sizeClassesOf(li)).toEqual(['gap-1']);
      });
    }

    it('size riêng của mục thắng size của cha', () => {
      const f = render({ parentSize: 'xs', itemSize: 'xl', routerLink: '/a' });
      expect(sizeClassesOf(labelOf(f).label).sort()).toEqual(['gap-2', 'text-lg']);
    });

    it('không có cha thì mục là base', () => {
      const f = build({ label: 'X', routerLink: '/a' });
      expect(f.componentInstance.effectiveSize()).toBe('base');
      const a = (f.nativeElement as HTMLElement).querySelector('a')!;
      expect(sizeClassesOf(a as HTMLElement).sort()).toEqual(['gap-1.5', 'text-sm']);
    });

    const rows: { size: BreadcrumbSize; icon: string; sepText: string; sepIcon: string }[] = [
      { size: 'xs', icon: 'xs', sepText: 'text-2xs', sepIcon: 'xs' },
      { size: 'sm', icon: 'xs', sepText: 'text-xs', sepIcon: 'xs' },
      { size: 'base', icon: 'sm', sepText: 'text-xs', sepIcon: 'xs' },
      { size: 'lg', icon: 'base', sepText: 'text-sm', sepIcon: 'sm' },
      { size: 'xl', icon: 'lg', sepText: 'text-base', sepIcon: 'sm' },
    ];

    for (const row of rows) {
      it(`size=${row.size} — icon và dấu ngăn theo bảng`, () => {
        const chevron = render({ parentSize: row.size, icon: 'home', routerLink: '/a' });
        expect(iconSizeOf(chevron, 'home')).toBe(row.icon);
        expect(iconSizeOf(chevron, 'alt_arrow_right')).toBe(row.sepIcon);

        for (const separator of ['slash', 'arrow', 'dot'] as const) {
          const f = render({ parentSize: row.size, separator, routerLink: '/a' });
          const glyph = (f.nativeElement as HTMLElement).querySelector(
            '[aria-hidden="true"] > span',
          ) as HTMLElement;
          expect({ separator, cls: [...glyph.classList].filter((c) => TEXT_SIZE.test(c)) }).toEqual(
            {
              separator,
              cls: [row.sepText],
            },
          );
        }
      });
    }
  });
});
