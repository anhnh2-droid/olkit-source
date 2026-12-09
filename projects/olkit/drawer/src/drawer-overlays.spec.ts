import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { afterEach, describe, expect, it } from 'vitest';
import { OlDatepicker } from '@edmicro/olkit/datepicker';
import { OlDropdown, OlDropdownItem } from '@edmicro/olkit/dropdown';
import { OlInput } from '@edmicro/olkit/input';
import { OlSelect } from '@edmicro/olkit/select';
import { OlDrawer } from './drawer.component';
import { OlDrawerHeader } from './drawer-header.component';
import { OlDrawerFooter } from './drawer-footer.component';
import {
  clearOverlayContainer,
  queryAllOverlay,
  queryOverlay,
} from '../../core/src/testing/overlay-query';

/**
 * Biểu mẫu trong ngăn kéo — lớp nổi con treo ra `<body>` (BUG-06 bản React).
 *
 * `ol-select`, `ol-datepicker`, `ol-dropdown` mặc định `appendTo="body"`: panel
 * bị `OlOverlayContainer.attach()` chuyển ra `body > .ol-overlay-container`,
 * NGOÀI cây DOM của ngăn kéo. Ba rủi ro cần chứng minh, không đoán:
 *
 *   a. bẫy focus của ngăn kéo không chặn bàn phím trong bảng chọn
 *   b. bấm vào bảng chọn không bị coi là bấm ngoài → ngăn kéo không đóng
 *   c. Esc lần một chỉ đóng bảng chọn, lần hai mới đóng ngăn kéo
 *
 * Cộng input mới `closeOnClickOutside`.
 *
 * Mọi sự kiện phát THẬT trên phần tử và nổi bọt lên `document` — đúng đường
 * mà ngăn xếp `OlOverlayContainer` (capture ở `document`) và bẫy focus (nghe
 * `keydown` ở `document`) nghe. Gọi thẳng handler sẽ bỏ qua cả hai.
 */
@Component({
  standalone: true,
  imports: [
    OlDrawer,
    OlDrawerHeader,
    OlDrawerFooter,
    OlInput,
    OlSelect,
    OlDatepicker,
    OlDropdown,
    OlDropdownItem,
  ],
  template: `
    <button type="button" id="outside">Ngoài ngăn kéo</button>
    <ol-drawer
      [(isOpen)]="open"
      placement="right"
      size="lg"
      ariaLabel="Thêm học sinh"
      [backdrop]="backdrop()"
      [closeOnBackdrop]="closeOnBackdrop()"
      [closeOnEscape]="closeOnEscape()"
      [closeOnClickOutside]="closeOnClickOutside()"
    >
      <ol-drawer-header heading="Thêm học sinh" />
      <div class="space-y-3">
        <ol-input label="Họ tên" />
        <ol-select label="Môn" [options]="opts" [multiple]="true" [(value)]="subjects" />
        <ol-datepicker label="Ngày sinh" [(value)]="birthday" />
        <ol-dropdown label="Thao tác">
          <ol-dropdown-item label="Sao chép" />
          <ol-dropdown-item label="Đặt lại" />
        </ol-dropdown>
      </div>
      <ol-drawer-footer>
        <button type="button" id="save">Lưu</button>
      </ol-drawer-footer>
    </ol-drawer>
  `,
})
class FormDrawerHost {
  readonly open = signal(true);
  readonly backdrop = signal(true);
  readonly closeOnBackdrop = signal(true);
  readonly closeOnClickOutside = signal(false);
  readonly closeOnEscape = signal(true);
  readonly opts = [
    { label: 'Toán', value: 'toan' },
    { label: 'Vật lí', value: 'li' },
    { label: 'Hoá học', value: 'hoa' },
  ];
  readonly subjects = signal<string[]>([]);
  readonly birthday = signal<Date | null>(null);
}

/** Chờ `setTimeout` (select đưa focus vào ô tìm) rồi cho effect chạy xong. */
const tick = () => new Promise<void>((r) => setTimeout(r));

describe('OlDrawer — biểu mẫu có lớp nổi treo ra body', () => {
  let fixture: ComponentFixture<FormDrawerHost>;
  let host: FormDrawerHost;

  afterEach(() => {
    fixture?.destroy();
    clearOverlayContainer();
    TestBed.resetTestingModule();
  });

  async function setup(
    patch: Partial<Record<'backdrop' | 'closeOnBackdrop' | 'closeOnClickOutside', boolean>> = {},
  ) {
    await TestBed.configureTestingModule({
      imports: [FormDrawerHost],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(FormDrawerHost);
    host = fixture.componentInstance;
    if (patch.backdrop !== undefined) host.backdrop.set(patch.backdrop);
    if (patch.closeOnBackdrop !== undefined) host.closeOnBackdrop.set(patch.closeOnBackdrop);
    if (patch.closeOnClickOutside !== undefined)
      host.closeOnClickOutside.set(patch.closeOnClickOutside);
    await settle();
  }

  /** `@if` dựng panel → `viewChild` cập nhật → effect gắn ra body: một lượt không đủ. */
  async function settle(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
    await tick();
    fixture.detectChanges();
  }

  const root = () => fixture.nativeElement as HTMLElement;
  const drawer = () =>
    fixture.debugElement.query(By.directive(OlDrawer)).componentInstance as OlDrawer;
  const select = () =>
    fixture.debugElement.query(By.directive(OlSelect)).componentInstance as OlSelect;
  const datepicker = () =>
    fixture.debugElement.query(By.directive(OlDatepicker)).componentInstance as OlDatepicker;
  const dropdown = () =>
    fixture.debugElement.query(By.directive(OlDropdown)).componentInstance as OlDropdown;
  const drawerPanel = () => root().querySelector<HTMLElement>('[role="dialog"]')!;
  const combobox = () => root().querySelector<HTMLElement>('ol-select [role="combobox"]')!;
  const option = (label: string) =>
    queryAllOverlay(root(), '[role="option"]').find((o) => o.textContent?.trim().includes(label)) ??
    null;
  const dayButton = (day: number) =>
    [...queryAllOverlay<HTMLButtonElement>(root(), 'ol-day-view button')].find(
      (b) => b.textContent?.trim() === String(day),
    ) ?? null;
  const menuItems = () => queryAllOverlay<HTMLElement>(root(), '[role="menuitem"]');

  /** Phát phím trên phần tử đang focus, nổi bọt lên `document` — như người dùng nhấn. */
  function press(key: string, opts: { shiftKey?: boolean } = {}): KeyboardEvent {
    const ev = new KeyboardEvent('keydown', {
      key,
      shiftKey: !!opts.shiftKey,
      bubbles: true,
      cancelable: true,
    });
    (document.activeElement ?? document.body).dispatchEvent(ev);
    return ev;
  }

  async function click(el: Element | null): Promise<void> {
    expect(el, 'phần tử cần bấm phải tồn tại').toBeTruthy();
    (el as HTMLElement).click();
    await settle();
  }

  /** Phần tử có nằm trong một panel đã treo ra `.ol-overlay-container` không. */
  const inOverlayContainer = (el: Element | null) => !!el?.closest('.ol-overlay-container');

  async function openSelectByKeyboard(): Promise<void> {
    combobox().focus();
    press('ArrowDown');
    await settle();
    expect(select().isOpen()).toBe(true);
  }

  async function openDatepicker(): Promise<void> {
    await click(root().querySelector('ol-datepicker input'));
    expect(datepicker().isOpen()).toBe(true);
    expect(inOverlayContainer(dayButton(10))).toBe(true);
  }

  async function openDropdown(): Promise<void> {
    await click(root().querySelector('ol-dropdown button[aria-haspopup="true"]'));
    expect(dropdown().isOpen()).toBe(true);
    expect(inOverlayContainer(menuItems()[0])).toBe(true);
  }

  // ── a. Bẫy focus không chặn bàn phím trong bảng chọn ────────────────

  describe('a. bẫy focus', () => {
    // Hạn riêng 15 s: ca này chỉ chờ `setTimeout(0)` + `whenStable` (không có
    // chờ thời gian thật để bỏ hay giả lập). Chạy riêng 200–355 ms, chậm nhất
    // file (ca khác 60–190 ms; đo 08/12/2026, Mac) — nghi vì là ca ĐẦU, gánh
    // lần dựng đầu của drawer + select + datepicker + dropdown; cả bộ song
    // song trên máy test thì vượt 5.000 ms mặc định (job lx-1208-103449-85c2).
    // Đã thử dựng nóng trong `beforeAll`: không giảm rõ (a1 200–340 ms) nên bỏ.
    it(
      'a1: select nhiều giá trị — ↓/Enter chọn hai mục, focus ở lại select, không bị giật về ngăn kéo',
      { timeout: 15_000 },
      async () => {
        await setup();
        await openSelectByKeyboard();
        // Panel thật sự nằm ngoài cây DOM của ngăn kéo — đúng ca rủi ro.
        expect(inOverlayContainer(option('Toán'))).toBe(true);
        expect(drawerPanel().contains(option('Toán'))).toBe(false);

        // Chưa chọn gì thì mở ra KHÔNG tô sẵn mục nào — ↓ lần đầu mới tới "Toán".
        press('ArrowDown');
        await settle();
        press('Enter');
        await settle();
        press('ArrowDown');
        await settle();
        const enter = press('Enter');
        await settle();

        expect(enter.defaultPrevented).toBe(true);
        expect(host.subjects()).toEqual(['toan', 'li']);
        expect(select().isOpen()).toBe(true);
        expect(drawer().isOpen()).toBe(true);
        // Focus vẫn ở select (combobox hoặc ô tìm bên trong), không về nút đầu ngăn kéo.
        expect(root().querySelector('ol-select')!.contains(document.activeElement)).toBe(true);
      },
    );

    it('a2: Tab giữa các ô ngày của datepicker (panel ở body) — bẫy không chặn, không kéo focus', async () => {
      await setup();
      await openDatepicker();

      const d10 = dayButton(10)!;
      d10.focus();
      expect(document.activeElement).toBe(d10);

      const ev = press('Tab');

      expect(ev.defaultPrevented).toBe(false);
      expect(document.activeElement).toBe(d10);
      expect(drawer().isOpen()).toBe(true);
    });

    /**
     * Tab ở mục CUỐI menu dropdown: dropdown tự đóng và đưa focus tới phần tử
     * ngay sau nút trigger ("Lưu" — cũng là phần tử cuối của ngăn kéo), rồi
     * `preventDefault`. Bẫy focus nghe ở `document` chạy SAU, thấy focus đang
     * ở phần tử cuối nên lại "vòng về đầu" — cướp mất bước Tab đã xử lý xong.
     */
    it('a3: Tab ở mục cuối menu dropdown — focus sang "Lưu", bẫy không vòng về đầu ngăn kéo', async () => {
      await setup();
      await openDropdown();

      const items = menuItems();
      items[items.length - 1].focus();
      const ev = press('Tab');
      await settle();

      expect(ev.defaultPrevented).toBe(true);
      expect(dropdown().isOpen()).toBe(false);
      expect(document.activeElement?.id).toBe('save');
      expect(drawer().isOpen()).toBe(true);
    });

    it('a4: đối chứng — focus rơi ra ngoài ngăn kéo thì Tab vẫn bị kéo về', async () => {
      await setup();
      (root().querySelector('#outside') as HTMLElement).focus();

      const ev = press('Tab');

      expect(ev.defaultPrevented).toBe(true);
      expect(drawerPanel().contains(document.activeElement)).toBe(true);
    });
  });

  // ── b. Bấm vào bảng chọn không đóng ngăn kéo ────────────────────────

  describe('b. bấm vào bảng chọn', () => {
    it('b1: bấm hai mục của select nhiều giá trị — chọn được, ngăn kéo vẫn mở', async () => {
      await setup();
      await click(combobox());
      expect(select().isOpen()).toBe(true);

      await click(option('Vật lí'));
      await click(option('Hoá học'));

      expect(host.subjects()).toEqual(['li', 'hoa']);
      expect(drawer().isOpen()).toBe(true);
    });

    it('b2: bấm một ngày trong datepicker — chọn xong lịch đóng, ngăn kéo vẫn mở', async () => {
      await setup();
      await openDatepicker();

      await click(dayButton(10));

      expect(host.birthday()?.getDate()).toBe(10);
      expect(datepicker().isOpen()).toBe(false);
      expect(drawer().isOpen()).toBe(true);
    });

    it('b3: bấm một mục dropdown — menu đóng, ngăn kéo vẫn mở', async () => {
      await setup();
      await openDropdown();

      await click(menuItems()[0]);

      expect(dropdown().isOpen()).toBe(false);
      expect(drawer().isOpen()).toBe(true);
    });

    it('b4: đối chứng — bấm nền mờ vẫn đóng ngăn kéo (closeOnBackdrop mặc định)', async () => {
      await setup();
      await click(root().querySelector('ol-drawer div.fixed.inset-0[aria-hidden="true"]'));
      expect(drawer().isOpen()).toBe(false);
    });
  });

  // ── c. Esc bóc từng lớp ─────────────────────────────────────────────

  describe('c. Esc', () => {
    async function escTwice(isChildOpen: () => boolean): Promise<void> {
      const first = press('Escape');
      await settle();
      expect(first.defaultPrevented).toBe(true);
      expect(isChildOpen()).toBe(false);
      expect(drawer().isOpen()).toBe(true);

      press('Escape');
      await settle();
      expect(drawer().isOpen()).toBe(false);
    }

    it('c1: select đang mở — Esc lần một chỉ đóng select, lần hai đóng ngăn kéo', async () => {
      await setup();
      await openSelectByKeyboard();
      await escTwice(() => select().isOpen());
    });

    it('c2: datepicker đang mở — Esc lần một chỉ đóng lịch, lần hai đóng ngăn kéo', async () => {
      await setup();
      await openDatepicker();
      dayButton(10)!.focus();
      await escTwice(() => datepicker().isOpen());
    });

    it('c3: dropdown đang mở — Esc lần một chỉ đóng menu, lần hai đóng ngăn kéo', async () => {
      await setup();
      await openDropdown();
      menuItems()[0].focus();
      await escTwice(() => dropdown().isOpen());
    });

    /**
     * Đổi cờ khi lớp con đang mở. Bản trước đọc cờ trong effect đăng ký nên
     * effect chạy lại: gỡ ngăn kéo khỏi ngăn xếp rồi đăng ký lại — lên TRÊN
     * lịch, Esc lần một đóng ngăn kéo, lịch mồ côi.
     */
    it('c4: lịch đang mở, đổi closeOnEscape/closeOnClickOutside — Esc vẫn đóng lịch trước', async () => {
      await setup();
      await openDatepicker();

      host.closeOnEscape.set(false);
      await settle();
      host.closeOnEscape.set(true);
      host.closeOnClickOutside.set(true);
      await settle();
      expect(datepicker().isOpen()).toBe(true);

      dayButton(10)!.focus();
      await escTwice(() => datepicker().isOpen());
    });
  });

  // ── closeOnClickOutside ─────────────────────────────────────────────

  describe('closeOnClickOutside', () => {
    it('mặc định false: không nền mờ, bấm ra ngoài — ngăn kéo KHÔNG đóng (giữ hành vi cũ)', async () => {
      await setup({ backdrop: false });
      expect(drawer().closeOnClickOutside()).toBe(false);

      await click(root().querySelector('#outside'));
      await click(document.body);

      expect(drawer().isOpen()).toBe(true);
    });

    it('true + không nền mờ: bấm nút ngoài ngăn kéo — đóng và phát closed', async () => {
      await setup({ backdrop: false, closeOnClickOutside: true });
      let closedCount = 0;
      drawer().closed.subscribe(() => closedCount++);

      await click(root().querySelector('#outside'));

      expect(drawer().isOpen()).toBe(false);
      expect(closedCount).toBe(1);
    });

    it('true: bấm bên trong ngăn kéo — không đóng', async () => {
      await setup({ backdrop: false, closeOnClickOutside: true });
      await click(root().querySelector('#save'));
      await click(drawerPanel());
      expect(drawer().isOpen()).toBe(true);
    });

    it('true: bấm mục trong panel select con (treo ở body) — chọn được, ngăn kéo KHÔNG đóng', async () => {
      await setup({ backdrop: false, closeOnClickOutside: true });
      await click(combobox());
      const opt = option('Toán');
      expect(drawerPanel().contains(opt)).toBe(false);

      await click(opt);

      expect(host.subjects()).toEqual(['toan']);
      expect(drawer().isOpen()).toBe(true);
    });

    it('true: bấm ngày trong lịch (treo ở body) — ngăn kéo KHÔNG đóng', async () => {
      await setup({ backdrop: false, closeOnClickOutside: true });
      await openDatepicker();
      await click(dayButton(10));
      expect(host.birthday()?.getDate()).toBe(10);
      expect(drawer().isOpen()).toBe(true);
    });

    it('true: lịch đang mở, bấm ra ngoài — cú đầu chỉ đóng lịch, cú sau mới đóng ngăn kéo', async () => {
      await setup({ backdrop: false, closeOnClickOutside: true });
      await openDatepicker();

      await click(document.body);
      expect(datepicker().isOpen()).toBe(false);
      expect(drawer().isOpen()).toBe(true);

      await click(document.body);
      expect(drawer().isOpen()).toBe(false);
    });

    it('true + closeOnEscape=false: Esc không đóng ngăn kéo, bấm ngoài vẫn đóng', async () => {
      await setup({ backdrop: false, closeOnClickOutside: true });
      host.closeOnEscape.set(false);
      await settle();

      press('Escape');
      await settle();
      expect(drawer().isOpen()).toBe(true);

      await click(document.body);
      expect(drawer().isOpen()).toBe(false);
    });

    /**
     * Ngăn kéo ở trong ngăn xếp (vì click-ngoài) nhưng không nhận Esc. Bản
     * trước listener Escape của ngăn xếp vẫn coi nó là lớp trên cùng:
     * `preventDefault` + `stopPropagation` ở pha capture — phím chết, handler
     * `(keydown.escape)` trong ngăn kéo và listener `document` của trang không
     * nhận được gì.
     */
    it('true + closeOnEscape=false: Esc đi tới handler trong ngăn kéo và document, không bị chặn', async () => {
      await setup({ backdrop: false, closeOnClickOutside: true });
      host.closeOnEscape.set(false);
      await settle();

      const input = root().querySelector<HTMLInputElement>('ol-input input')!;
      let inputHeard = 0;
      let documentHeard = 0;
      const onInput = (e: KeyboardEvent) => {
        if (e.key === 'Escape') inputHeard++;
      };
      const onDocument = (e: KeyboardEvent) => {
        if (e.key === 'Escape') documentHeard++;
      };
      input.addEventListener('keydown', onInput);
      document.addEventListener('keydown', onDocument);
      try {
        input.focus();
        const ev = press('Escape');
        await settle();

        expect(ev.defaultPrevented).toBe(false);
        expect(inputHeard).toBe(1);
        expect(documentHeard).toBe(1);
        expect(drawer().isOpen()).toBe(true);
      } finally {
        input.removeEventListener('keydown', onInput);
        document.removeEventListener('keydown', onDocument);
      }
    });

    it('true + closeOnEscape=false, lịch con đang mở: Esc vẫn đóng lịch (lớp không nhận Esc bị bỏ qua)', async () => {
      await setup({ backdrop: false, closeOnClickOutside: true });
      host.closeOnEscape.set(false);
      await settle();
      await openDatepicker();
      dayButton(10)!.focus();

      const ev = press('Escape');
      await settle();

      expect(ev.defaultPrevented).toBe(true);
      expect(datepicker().isOpen()).toBe(false);
      expect(drawer().isOpen()).toBe(true);
    });

    it('true + có nền mờ, closeOnBackdrop=false: bấm nền mờ vẫn đóng (nền mờ nằm ngoài panel)', async () => {
      await setup({ closeOnBackdrop: false, closeOnClickOutside: true });
      await click(root().querySelector('ol-drawer div.fixed.inset-0[aria-hidden="true"]'));
      expect(drawer().isOpen()).toBe(false);
    });

    it('false + closeOnBackdrop=false (cấu hình khuyên cho form): bấm nền mờ không đóng', async () => {
      await setup({ closeOnBackdrop: false });
      await click(root().querySelector('ol-drawer div.fixed.inset-0[aria-hidden="true"]'));
      expect(drawer().isOpen()).toBe(true);
    });
  });
});

// ── Trigger dropdown là phần tử CUỐI, trang còn phần tử sau ngăn kéo ──

/**
 * `ol-dropdown` Tab ở mục cuối menu: tự tìm "phần tử ngay sau trigger" bằng
 * cách quét CẢ `document.body`. Trigger là phần tử cuối của ngăn kéo nên phần
 * tử kế tiếp là `#after` — NGOÀI ngăn kéo. Dropdown `preventDefault()`, bẫy
 * focus bản trước thấy `defaultPrevented` thì đứng ngoài, focus thoát khỏi
 * hộp thoại `aria-modal` đang mở.
 */
@Component({
  standalone: true,
  imports: [OlDrawer, OlDropdown, OlDropdownItem],
  template: `
    <ol-drawer [(isOpen)]="open" ariaLabel="Bộ lọc">
      <button type="button" id="first">Đầu</button>
      <ol-dropdown label="Thêm">
        <ol-dropdown-item label="Một" />
        <ol-dropdown-item label="Hai" />
      </ol-dropdown>
    </ol-drawer>
    <button type="button" id="after">Sau ngăn kéo</button>
  `,
})
class TriggerLastHost {
  readonly open = signal(true);
}

describe('OlDrawer — trigger dropdown là phần tử cuối', () => {
  let fixture: ComponentFixture<TriggerLastHost>;

  afterEach(() => {
    fixture?.destroy();
    clearOverlayContainer();
    TestBed.resetTestingModule();
  });

  async function settle(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
    await tick();
    fixture.detectChanges();
  }

  it('a5: Tab ở mục cuối menu — focus không thoát ra #after, bị kéo về trong ngăn kéo', async () => {
    await TestBed.configureTestingModule({
      imports: [TriggerLastHost],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(TriggerLastHost);
    await settle();

    const root = fixture.nativeElement as HTMLElement;
    (root.querySelector('ol-dropdown button[aria-haspopup="true"]') as HTMLElement).click();
    await settle();
    const items = queryAllOverlay<HTMLElement>(root, '[role="menuitem"]');
    expect(items.length).toBe(2);

    items[1].focus();
    const ev = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true });
    items[1].dispatchEvent(ev);
    await settle();

    const dialog = root.querySelector('[role="dialog"]')!;
    expect(ev.defaultPrevented).toBe(true);
    expect(dialog.contains(document.activeElement)).toBe(true);
    expect(document.activeElement?.id).not.toBe('after');
  });
});
