import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';
import { OlAppNav } from './app-nav.component';
import type { AppNavConfig } from './app-nav.types';

/**
 * `ol-app-nav` — Figma #5303:30109.
 *
 * Spec khoá bốn thứ dễ vỡ nhất. Số đo và màu đã đo trên Chrome (jsdom không
 * tính CSS nên ở đây chỉ kiểm được cấu trúc và class):
 *
 *   mở        270px · bo 24px · mục cao 44px
 *   thu gọn   70px · nhãn biến mất, icon còn, aria-label thay nhãn
 *   active    nền #ffc022, chữ #152147 — tương phản **9,56**
 *   avatar    "Nguyễn Nhật Linh" → "NL" (hai từ CUỐI, tên Việt để họ trước)
 */
describe('OlAppNav — menu điều hướng Ôn Luyện', () => {
  let fixture: ComponentFixture<OlAppNav>;
  let component: OlAppNav;

  const CONFIG: AppNavConfig = {
    groups: [
      {
        section: 'main',
        items: [
          { id: 'a', label: 'Mục A', icon: 'solar:crown-star-bold-duotone' },
          { id: 'b', label: 'Mục B', icon: 'solar:calendar-bold-duotone' },
          { id: 'c', label: 'Mục C', icon: 'solar:videocamera-bold-duotone', disabled: true },
        ],
      },
      {
        section: 'footer',
        items: [{ id: 'z', label: 'Mục Z', icon: 'solar:cup-star-bold-duotone' }],
      },
    ],
    user: { name: 'Nguyễn Nhật Linh', subtitle: 'hocsinh.demo@onluyen.vn' },
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OlAppNav],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(OlAppNav);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('config', CONFIG);
    fixture.detectChanges();
  });

  const el = () => fixture.nativeElement as HTMLElement;
  /** Mục menu = phần tử tương tác có icon bên trong. Loại thẻ tài khoản. */
  const items = () =>
    [...el().querySelectorAll('li a, li button')].filter((e) => e.querySelector('ol-icon'));

  it('đối chứng dương: dựng được, tách đúng hai vùng', () => {
    expect(el().querySelector('nav'), 'thẻ nav').toBeTruthy();
    expect(component.mainItems().length, 'phần trên').toBe(3);
    expect(component.footerItems().length, 'phần dưới').toBe(1);
    expect(items().length, 'tổng mục render ra').toBe(4);
  });

  /**
   * Tách vùng theo `section`, KHÔNG theo thứ tự mảng. Nơi dùng khai footer
   * trước main thì component vẫn phải xếp đúng.
   */
  it('tách vùng theo section chứ không theo thứ tự mảng', () => {
    fixture.componentRef.setInput('config', {
      groups: [
        {
          section: 'footer',
          items: [{ id: 'z', label: 'Z', icon: 'solar:cup-star-bold-duotone' }],
        },
        {
          section: 'main',
          items: [{ id: 'a', label: 'A', icon: 'solar:crown-star-bold-duotone' }],
        },
      ],
    } satisfies AppNavConfig);
    fixture.detectChanges();

    expect(component.mainItems().map((i) => i.id)).toEqual(['a']);
    expect(component.footerItems().map((i) => i.id)).toEqual(['z']);
  });

  describe('thu gọn', () => {
    it('mở: hiện nhãn, không có aria-label thừa', () => {
      expect(component.navWidth()).toBe('270px');
      expect(el().textContent).toContain('Mục A');
      expect(items()[0].getAttribute('aria-label'), 'có nhãn thấy được thì không cần').toBeNull();
    });

    /**
     * Nhãn phải BIẾN MẤT khỏi DOM, không chỉ ẩn bằng class: ẩn bằng `hidden`
     * thì trình đọc màn hình vẫn đọc, và chữ vẫn chiếm chỗ khi tính bố cục ở
     * bề rộng 70px.
     */
    it('thu gọn: nhãn biến mất, aria-label thay thế, icon còn', () => {
      component.collapsed.set(true);
      fixture.detectChanges();

      expect(component.navWidth()).toBe('70px');
      expect(el().textContent).not.toContain('Mục A');
      expect(el().querySelectorAll('ol-icon').length, 'icon vẫn render').toBeGreaterThan(0);
      expect(items()[0].getAttribute('aria-label')).toBe('Mục A');
    });

    it('thu gọn: tên và email trong thẻ tài khoản cũng biến mất', () => {
      expect(el().textContent).toContain('Nguyễn Nhật Linh');
      component.collapsed.set(true);
      fixture.detectChanges();
      expect(el().textContent).not.toContain('Nguyễn Nhật Linh');
      expect(el().textContent).not.toContain('hocsinh.demo@onluyen.vn');
    });
  });

  describe('trạng thái mục', () => {
    it('mục đang chọn mang class active', () => {
      fixture.componentRef.setInput('activeId', 'b');
      fixture.detectChanges();

      const cls = items().map((e) => e.className);
      expect(cls[1]).toContain('ol-app-nav-item-active');
      expect(cls[0], 'mục khác không được có').not.toContain('ol-app-nav-item-active');
    });

    it('mục disabled: mờ và không nhận con trỏ', () => {
      const disabledItem = items()[2];
      expect(disabledItem.className).toContain('opacity-40');
      expect(disabledItem.className).toContain('pointer-events-none');
    });

    /**
     * `itemClick` không được phát cho mục disabled — `pointer-events-none` lo
     * phần chuột, nhưng gọi thẳng hàm (ví dụ từ bàn phím) vẫn phải chặn.
     */
    it('mục disabled KHÔNG phát itemClick', () => {
      let count = 0;
      component.itemClick.subscribe(() => count++);

      component.onItemClick(CONFIG.groups[0].items[2]);
      expect(count, 'disabled: không phát').toBe(0);

      component.onItemClick(CONFIG.groups[0].items[0]);
      expect(count, 'mục thường: có phát').toBe(1);
    });
  });

  /**
   * `ol-avatar` IN NGUYÊN chuỗi truyền vào `text` — truyền cả họ tên thì nó
   * hiện trọn tên trong vòng tròn 40px. Đo trên Chrome trước khi sửa: avatar
   * hiện "Nguyễn Nhật Linh" tràn khung.
   *
   * Lấy hai từ CUỐI vì tên Việt để họ trước: "Nguyễn Nhật Linh" → "NL".
   */
  describe('chữ cái đầu của avatar', () => {
    it('lấy hai từ cuối, không phải hai từ đầu', () => {
      expect(component.userInitials()).toBe('NL');
    });

    it('tên một từ thì lấy một chữ', () => {
      fixture.componentRef.setInput('config', {
        groups: [],
        user: { name: 'Lan' },
      } satisfies AppNavConfig);
      fixture.detectChanges();
      expect(component.userInitials()).toBe('L');
    });

    it('không có user thì trả rỗng, không lỗi', () => {
      fixture.componentRef.setInput('config', { groups: [] } satisfies AppNavConfig);
      fixture.detectChanges();
      expect(component.userInitials()).toBe('');
    });
  });

  /**
   * Thanh kéo — dựng theo mẫu người dùng đưa: hai vạch dọc xoay ±40° khi hover,
   * tooltip trượt ra.
   *
   * Đo trên Chrome: vùng bấm 28×48px, hai vạch 2×8px bo nửa ngoài, nằm giữa
   * chiều dọc, sát mép phải menu, tooltip `opacity: 0` chờ hover.
   */
  describe('thanh kéo (rail)', () => {
    /**
     * Con TRỰC TIẾP của `<nav>`: thẻ tài khoản cũng mang `aria-expanded` (nút
     * mở popup tài khoản) nhưng nằm sâu trong vùng dưới.
     */
    // Nút kéo nằm trong `<div>` cuộn bọc ruột `<nav>` (từ 8eb4a131), không còn là con trực tiếp của `<nav>`.
    const rail = () => el().querySelector('nav > div > button[aria-expanded]');

    it('tắt mặc định — menu rời thì thanh này lơ lửng vô nghĩa', () => {
      expect(rail()).toBeNull();
    });

    it('bật thì có nút, mang aria-expanded theo trạng thái', () => {
      fixture.componentRef.setInput('showRail', true);
      fixture.detectChanges();

      expect(rail(), 'đối chứng dương: nút phải xuất hiện').toBeTruthy();
      expect(rail()!.getAttribute('aria-expanded')).toBe('true');

      component.collapsed.set(true);
      fixture.detectChanges();
      expect(rail()!.getAttribute('aria-expanded')).toBe('false');
    });

    it('bấm thì đảo trạng thái thu gọn', () => {
      fixture.componentRef.setInput('showRail', true);
      fixture.detectChanges();

      expect(component.collapsed()).toBe(false);
      (rail() as HTMLButtonElement).click();
      fixture.detectChanges();
      expect(component.collapsed()).toBe(true);
    });

    /** Nhãn đổi theo trạng thái, không phải một chữ cố định. */
    it('nhãn và tên trợ năng đổi theo trạng thái', () => {
      fixture.componentRef.setInput('showRail', true);
      fixture.detectChanges();
      expect(component.railLabel()).toBe('Thu gọn');
      expect(rail()!.getAttribute('aria-label')).toBe('Thu gọn menu');

      component.collapsed.set(true);
      fixture.detectChanges();
      expect(component.railLabel()).toBe('Mở rộng');
      expect(rail()!.getAttribute('aria-label')).toBe('Mở rộng menu');
    });

    /** Hai vạch là dấu hiệu NHÌN — trình đọc màn hình không cần đọc. */
    it('hai vạch mang aria-hidden', () => {
      fixture.componentRef.setInput('showRail', true);
      fixture.detectChanges();
      const vach = rail()!.querySelectorAll('span[aria-hidden="true"]');
      expect(vach.length).toBe(2);
    });
  });

  /**
   * Icon lệch tâm khi thu gọn — lỗi nhìn thấy được trên ảnh chụp.
   *
   * Đệm 10px mỗi bên chỉ đúng khi mục rộng 230px. Ở bề rộng 70px, vùng chứa
   * còn `padding: 0 20px` nên mục chỉ rộng **30px** — icon 24px không lọt vào
   * phần trong 10px, bị đẩy **lệch 5px** khỏi tâm. Đo trên Chrome.
   *
   * Sau khi sửa: mục vuông, lệch tâm 0 ở icon, mục, avatar và logo.
   *
   * Bản GỌN (người dùng 2026-10-06): mục cao 40px (`h-10`) mọi cấp, thu gọn ô
   * vuông 40px (`size-10`), đệm ngang 10px (`px-2.5`) — trước 44px / `p-2.5`.
   */
  describe('căn giữa khi thu gọn', () => {
    it('mở: mục trải ngang, có đệm và khe icon–chữ', () => {
      const cls = items()[0].className;
      expect(cls, 'cao 40px').toContain('h-10');
      expect(cls).toContain('px-2.5');
      expect(cls).toContain('gap-2.5');
      expect(cls, 'chữ 16px').toContain('text-base');
      expect(cls, 'không ép ô vuông khi đang mở').not.toContain('size-10');
    });

    /**
     * Thu gọn phải ĐỔI class, không chỉ ẩn nhãn: giữ `px-2.5` thì icon lệch
     * tâm, giữ `gap-2.5` thì thừa khe cho chữ đã biến mất.
     */
    it('thu gọn: ô vuông, căn giữa, bỏ đệm ngang và khe', () => {
      component.collapsed.set(true);
      fixture.detectChanges();

      const cls = items()[0].className;
      expect(cls, 'ô vuông 40px').toContain('size-10');
      expect(cls).toContain('justify-center');
      expect(cls).toContain('mx-auto');
      expect(cls, 'bỏ đệm ngang').not.toContain('px-2.5');
      expect(cls, 'bỏ khe icon–chữ').not.toContain('gap-2.5');
    });

    /**
     * `shrink-0` là bắt buộc: `<ul>` là flex-col nên `<li>` kéo giãn mục con
     * hết bề rộng, `size-10` một mình không thắng được.
     */
    it('thu gọn: có shrink-0 để không bị flex kéo giãn', () => {
      component.collapsed.set(true);
      fixture.detectChanges();
      expect(items()[0].className).toContain('shrink-0');
    });
  });

  /**
   * Bo góc mục: 12px theo Figma #5301:338.
   *
   * `rounded-xl` trong thang này là **24px**, gấp đôi thiết kế — đo trên trình
   * duyệt thấy mục bo 24px trước khi sửa. Cùng bẫy đã ghi cho `ol-sidebar-item`.
   */
  it('mục bo 12px (rounded-md), KHÔNG phải rounded-xl 24px', () => {
    const cls = items().map((e) => e.className);
    expect(cls[0]).toContain('rounded-md');
    expect(cls[0]).not.toContain('rounded-xl');
  });

  /**
   * Màu chữ trên nền vàng phải là màu GỐC, không phải token ngữ nghĩa.
   *
   * `--text-brand-strong` lật theo chế độ: sáng brand-900 `#152147`, tối
   * brand-300 `#a3baff`. Nhưng nền mục active luôn VÀNG ở cả hai chế độ — nó
   * ghim `--bg-warning`, không lật.
   *
   * Đo ở chế độ tối trước khi sửa: chữ `rgb(163,186,255)` trên nền
   * `rgb(255,176,0)` cho tương phản **1,04** — gần như không đọc được.
   *
   * ## Vì sao kiểm FILE CSS
   *
   * Luật nằm ở `isolation.css`, không phải class string của component, vì
   * trạng thái active có hai đường (router và input `activeId`) và một tên
   * class cho cả hai. jsdom không tính CSS nên spec này để guard
   * `check:scrollbar` lo phần token; ở đây chỉ khoá tên class.
   */
  it('mục active mang class để isolation.css áp màu', () => {
    fixture.componentRef.setInput('activeId', 'a');
    fixture.detectChanges();
    expect(items()[0].className).toContain('ol-app-nav-item-active');
  });

  /** Đường kẻ chỉ vẽ khi phần dưới có mục — không thì thừa một vạch. */
  it('không có mục phụ thì không vẽ đường kẻ', () => {
    expect(component.showDivider()).toBe(true);

    fixture.componentRef.setInput('config', {
      groups: [
        {
          section: 'main',
          items: [{ id: 'a', label: 'A', icon: 'solar:crown-star-bold-duotone' }],
        },
      ],
    } satisfies AppNavConfig);
    fixture.detectChanges();
    expect(component.showDivider()).toBe(false);
  });
});
