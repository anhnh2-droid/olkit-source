import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlCommand, boDau, stripDiacritics, type CommandGroup } from './command.component';

/**
 * `ol-command` chưa có node Figma.
 *
 * Điểm đáng khoá nhất là LỌC BỎ DẤU: gõ không dấu vẫn ra. Chữ `đ` phải xử lý
 * riêng vì nó không phải `d` cộng dấu phụ, `NFD` không tách ra được — bỏ bước
 * đó thì "đăng nhập" không khớp "dang nhap" mà chẳng có lỗi nào báo.
 */
describe('OlCommand — ol-command', () => {
  let fixture: ComponentFixture<OlCommand>;
  let el: HTMLElement;

  const GROUPS: CommandGroup[] = [
    {
      label: 'Điều hướng',
      items: [
        { id: 'login', label: 'Đăng nhập', icon: 'user', hint: '/login' },
        { id: 'home', label: 'Trang chủ', keywords: ['home', 'main'] },
      ],
    },
    {
      label: 'Thiết lập',
      items: [
        { id: 'theme', label: 'Đổi giao diện' },
        { id: 'locked', label: 'Mục đã khoá', disabled: true },
      ],
    },
  ];

  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };
  const open = () => {
    setInputs({ groups: GROUPS, isOpen: true });
  };
  const commandOptions = () => [...el.querySelectorAll('[role=option]')] as HTMLButtonElement[];
  const pressKey = (key: string) => {
    const panel = el.querySelector('[role=dialog]') as HTMLElement;
    panel.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [OlCommand] }).compileComponents();
    fixture = TestBed.createComponent(OlCommand);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  describe('stripDiacritics', () => {
    it('bỏ dấu thanh và dấu mũ', () => {
      expect(stripDiacritics('Trang chủ')).toBe('trang chu');
      expect(stripDiacritics('Biểu mẫu')).toBe('bieu mau');
    });

    /** `đ` không phải `d` cộng dấu phụ nên NFD không tách được — phải thay tay. */
    it('đổi đ thành d, cả thường lẫn hoa', () => {
      expect(stripDiacritics('Đăng nhập')).toBe('dang nhap');
      expect(stripDiacritics('ĐỔI GIAO DIỆN')).toBe('doi giao dien');
    });

    it('chữ không dấu giữ nguyên', () => {
      expect(stripDiacritics('Settings')).toBe('settings');
    });
  });

  it('đóng thì không dựng gì', () => {
    expect(el.querySelector('[role=dialog]')).toBeNull();
  });

  it('mở ra dựng hộp thoại và ô nhập', () => {
    open();
    expect(el.querySelector('[role=dialog]')).not.toBeNull();
    expect(el.querySelector('input[role=combobox]')).not.toBeNull();
  });

  it('chưa gõ gì thì hiện đủ mọi lệnh, có tiêu đề nhóm', () => {
    open();
    expect(commandOptions().length).toBe(4);
    expect(el.textContent).toContain('Điều hướng');
    expect(el.textContent).toContain('Thiết lập');
  });

  it('gõ KHÔNG DẤU vẫn tìm ra chữ CÓ DẤU — đây là điểm cốt lõi', () => {
    open();
    fixture.componentInstance.query.set('dang nhap');
    fixture.detectChanges();

    const labels = commandOptions().map((b) => b.textContent?.trim());
    expect(labels.length).toBe(1);
    expect(labels[0]).toContain('Đăng nhập');
  });

  it('tìm được bằng keywords chứ không chỉ bằng chữ hiển thị', () => {
    open();
    fixture.componentInstance.query.set('main');
    fixture.detectChanges();

    expect(commandOptions().length).toBe(1);
    expect(commandOptions()[0].textContent).toContain('Trang chủ');
  });

  it('tìm được bằng hint', () => {
    open();
    fixture.componentInstance.query.set('/login');
    fixture.detectChanges();
    expect(commandOptions().length).toBe(1);
  });

  it('nhóm rỗng bị bỏ hẳn, không còn tiêu đề trơ trọi', () => {
    open();
    fixture.componentInstance.query.set('dang nhap');
    fixture.detectChanges();

    expect(el.textContent).toContain('Điều hướng');
    expect(el.textContent).not.toContain('Thiết lập');
  });

  it('không khớp gì thì dựng ol-empty cỡ sm', () => {
    open();
    fixture.componentInstance.query.set('khongcogi');
    fixture.detectChanges();

    expect(commandOptions().length).toBe(0);
    expect(el.querySelector('ol-empty')).not.toBeNull();
  });

  it('mục đã khoá không nằm trong danh sách đi bằng phím', () => {
    open();
    expect(commandOptions().length).toBe(4);
    expect(fixture.componentInstance.flatItems().length).toBe(3);
  });

  it('mũi tên xuống đi xuyên nhóm rồi vòng lại đầu', () => {
    open();
    expect(fixture.componentInstance.activeId()).toBe('login');

    pressKey('ArrowDown');
    expect(fixture.componentInstance.activeId()).toBe('home');

    pressKey('ArrowDown');
    expect(fixture.componentInstance.activeId()).toBe('theme');

    pressKey('ArrowDown');
    expect(fixture.componentInstance.activeId()).toBe('login');
  });

  it('mũi tên lên từ mục đầu vòng xuống mục cuối', () => {
    open();
    pressKey('ArrowUp');
    expect(fixture.componentInstance.activeId()).toBe('theme');
  });

  it('Enter chọn mục đang trỏ, phát select rồi đóng', () => {
    open();
    const selectedIds: string[] = [];
    fixture.componentInstance.select.subscribe((it) => selectedIds.push(it.id));

    pressKey('ArrowDown');
    pressKey('Enter');

    expect(selectedIds).toEqual(['home']);
    expect(fixture.componentInstance.isOpen()).toBe(false);
  });

  it('Escape đóng và phát closed', () => {
    open();
    let closedCount = 0;
    fixture.componentInstance.closed.subscribe(() => closedCount++);

    pressKey('Escape');

    expect(fixture.componentInstance.isOpen()).toBe(false);
    expect(closedCount).toBe(1);
  });

  it('bấm chuột chọn mục, mục khoá thì không', () => {
    open();
    const selectedIds: string[] = [];
    fixture.componentInstance.select.subscribe((it) => selectedIds.push(it.id));

    fixture.componentInstance.onSelect({ id: 'locked', label: 'x', disabled: true });
    expect(selectedIds).toEqual([]);

    fixture.componentInstance.onSelect({ id: 'theme', label: 'Đổi giao diện' });
    expect(selectedIds).toEqual(['theme']);
  });

  /** Lọc lại mà con trỏ đứng yên thì nó trỏ ra ngoài mảng. */
  it('đổi từ khoá thì con trỏ quay về đầu', () => {
    open();
    pressKey('ArrowDown');
    pressKey('ArrowDown');
    expect(fixture.componentInstance.activeIndex()).toBe(2);

    fixture.componentInstance.query.set('dang nhap');
    fixture.detectChanges();

    expect(fixture.componentInstance.activeIndex()).toBe(0);
    expect(fixture.componentInstance.activeId()).toBe('login');
  });

  it('⌘K và Ctrl+K mở bảng, tắt hotkey thì không', () => {
    setInputs({ groups: GROUPS });
    expect(fixture.componentInstance.isOpen()).toBe(false);

    document.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'k', metaKey: true, bubbles: true }),
    );
    fixture.detectChanges();
    expect(fixture.componentInstance.isOpen()).toBe(true);

    document.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true }),
    );
    fixture.detectChanges();
    expect(fixture.componentInstance.isOpen()).toBe(false);

    setInputs({ hotkey: false });
    document.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'k', metaKey: true, bubbles: true }),
    );
    fixture.detectChanges();
    expect(fixture.componentInstance.isOpen()).toBe(false);
  });

  it('phím k trơn KHÔNG mở bảng', () => {
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', bubbles: true }));
    fixture.detectChanges();
    expect(fixture.componentInstance.isOpen()).toBe(false);
  });

  it('ô nhập khai đủ vai trò trợ năng và trỏ đúng mục đang chọn', () => {
    open();
    const input = el.querySelector('input[role=combobox]') as HTMLInputElement;

    expect(input.getAttribute('aria-controls')).toBe('ol-command-list');
    expect(input.getAttribute('aria-activedescendant')).toBe('ol-command-login');

    pressKey('ArrowDown');
    expect(input.getAttribute('aria-activedescendant')).toBe('ol-command-home');
  });

  it('không còn tên màu thô', () => {
    open();

    const rawColors = [...el.querySelectorAll('*')]
      .flatMap((n) => [...n.classList])
      .filter((c) =>
        /^(?:(?:dark|hover|focus):)*(?:bg|text|border)-(?:gray|red|green|yellow|blue|slate|amber|purple|indigo)-\d{2,3}$/.test(
          c,
        ),
      );
    expect([...new Set(rawColors)]).toEqual([]);
  });

  /**
   * `aria-activedescendant` di chuyển con trỏ ẢO — trình duyệt KHÔNG tự cuộn
   * như khi `.focus()` thật. Đo bảng lệnh trước khi sửa (2026-09-16): sau 20
   * lần ArrowDown `scrollTop` vẫn đứng yên 0 trong khi mục đang chọn trôi từ
   * 360px xuống 1108px, khung chỉ cao 320px — mất dấu con trỏ ngay từ bước
   * thứ NHẤT. Sau khi sửa: 0/35 bước ra ngoài tầm.
   *
   * jsdom không bố trí thật nên không đo được toạ độ; khoá bằng việc component
   * CÓ GỌI `scrollIntoView` lên đúng mục đang chọn.
   */
  it('di chuyển con trỏ thì cuộn mục đang chọn vào tầm', async () => {
    open();
    const scrolledIds: string[] = [];
    for (const o of commandOptions()) {
      o.scrollIntoView = function () {
        scrolledIds.push(this.id);
      };
    }

    pressKey('ArrowDown');
    // `effect()` chạy trong vòng phát hiện thay đổi, rồi mới tới queueMicrotask
    // của nó — phải nhường hai lượt, một lượt là chưa đủ.
    fixture.detectChanges();
    await Promise.resolve();
    await Promise.resolve();

    expect(scrolledIds.length).toBeGreaterThan(0);
    // phải cuộn đúng mục đang được đánh dấu, không phải mục bất kỳ
    const activeOption = el.querySelector('[role=option][aria-selected="true"]') as HTMLElement;
    expect(scrolledIds).toContain(activeOption.id);
  });

  it('id của aria-activedescendant phải trỏ tới phần tử CÓ THẬT', () => {
    open();
    const inp = el.querySelector('[role=combobox]') as HTMLElement;
    for (const key of ['ArrowDown', 'ArrowDown', 'ArrowUp']) {
      pressKey(key);
      const id = inp.getAttribute('aria-activedescendant');
      expect(id).toBeTruthy();
      expect(el.querySelector(`[id="${id}"]`)).toBeTruthy();
    }
  });
});
