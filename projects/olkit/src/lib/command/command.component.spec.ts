import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CommandComponent, boDau, type CommandGroup } from './command.component';

/**
 * `ol-command` chưa có node Figma.
 *
 * Điểm đáng khoá nhất là LỌC BỎ DẤU: gõ không dấu vẫn ra. Chữ `đ` phải xử lý
 * riêng vì nó không phải `d` cộng dấu phụ, `NFD` không tách ra được — bỏ bước
 * đó thì "đăng nhập" không khớp "dang nhap" mà chẳng có lỗi nào báo.
 */
describe('CommandComponent — ol-command', () => {
  let fixture: ComponentFixture<CommandComponent>;
  let el: HTMLElement;

  const NHOM: CommandGroup[] = [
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
  const moRa = () => {
    setInputs({ groups: NHOM, isOpen: true });
  };
  const nutLenh = () => [...el.querySelectorAll('[role=option]')] as HTMLButtonElement[];
  const goPhim = (key: string) => {
    const panel = el.querySelector('[role=dialog]') as HTMLElement;
    panel.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [CommandComponent] }).compileComponents();
    fixture = TestBed.createComponent(CommandComponent);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  describe('boDau', () => {
    it('bỏ dấu thanh và dấu mũ', () => {
      expect(boDau('Trang chủ')).toBe('trang chu');
      expect(boDau('Biểu mẫu')).toBe('bieu mau');
    });

    /** `đ` không phải `d` cộng dấu phụ nên NFD không tách được — phải thay tay. */
    it('đổi đ thành d, cả thường lẫn hoa', () => {
      expect(boDau('Đăng nhập')).toBe('dang nhap');
      expect(boDau('ĐỔI GIAO DIỆN')).toBe('doi giao dien');
    });

    it('chữ không dấu giữ nguyên', () => {
      expect(boDau('Settings')).toBe('settings');
    });
  });

  it('đóng thì không dựng gì', () => {
    expect(el.querySelector('[role=dialog]')).toBeNull();
  });

  it('mở ra dựng hộp thoại và ô nhập', () => {
    moRa();
    expect(el.querySelector('[role=dialog]')).not.toBeNull();
    expect(el.querySelector('input[role=combobox]')).not.toBeNull();
  });

  it('chưa gõ gì thì hiện đủ mọi lệnh, có tiêu đề nhóm', () => {
    moRa();
    expect(nutLenh().length).toBe(4);
    expect(el.textContent).toContain('Điều hướng');
    expect(el.textContent).toContain('Thiết lập');
  });

  it('gõ KHÔNG DẤU vẫn tìm ra chữ CÓ DẤU — đây là điểm cốt lõi', () => {
    moRa();
    fixture.componentInstance.query.set('dang nhap');
    fixture.detectChanges();

    const ten = nutLenh().map((b) => b.textContent?.trim());
    expect(ten.length).toBe(1);
    expect(ten[0]).toContain('Đăng nhập');
  });

  it('tìm được bằng keywords chứ không chỉ bằng chữ hiển thị', () => {
    moRa();
    fixture.componentInstance.query.set('main');
    fixture.detectChanges();

    expect(nutLenh().length).toBe(1);
    expect(nutLenh()[0].textContent).toContain('Trang chủ');
  });

  it('tìm được bằng hint', () => {
    moRa();
    fixture.componentInstance.query.set('/login');
    fixture.detectChanges();
    expect(nutLenh().length).toBe(1);
  });

  it('nhóm rỗng bị bỏ hẳn, không còn tiêu đề trơ trọi', () => {
    moRa();
    fixture.componentInstance.query.set('dang nhap');
    fixture.detectChanges();

    expect(el.textContent).toContain('Điều hướng');
    expect(el.textContent).not.toContain('Thiết lập');
  });

  it('không khớp gì thì dựng ol-empty cỡ sm', () => {
    moRa();
    fixture.componentInstance.query.set('khongcogi');
    fixture.detectChanges();

    expect(nutLenh().length).toBe(0);
    expect(el.querySelector('ol-empty')).not.toBeNull();
  });

  it('mục đã khoá không nằm trong danh sách đi bằng phím', () => {
    moRa();
    expect(nutLenh().length).toBe(4);
    expect(fixture.componentInstance.flatItems().length).toBe(3);
  });

  it('mũi tên xuống đi xuyên nhóm rồi vòng lại đầu', () => {
    moRa();
    expect(fixture.componentInstance.activeId()).toBe('login');

    goPhim('ArrowDown');
    expect(fixture.componentInstance.activeId()).toBe('home');

    goPhim('ArrowDown');
    expect(fixture.componentInstance.activeId()).toBe('theme');

    goPhim('ArrowDown');
    expect(fixture.componentInstance.activeId()).toBe('login');
  });

  it('mũi tên lên từ mục đầu vòng xuống mục cuối', () => {
    moRa();
    goPhim('ArrowUp');
    expect(fixture.componentInstance.activeId()).toBe('theme');
  });

  it('Enter chọn mục đang trỏ, phát select rồi đóng', () => {
    moRa();
    const daChon: string[] = [];
    fixture.componentInstance.select.subscribe((it) => daChon.push(it.id));

    goPhim('ArrowDown');
    goPhim('Enter');

    expect(daChon).toEqual(['home']);
    expect(fixture.componentInstance.isOpen()).toBe(false);
  });

  it('Escape đóng và phát closed', () => {
    moRa();
    let soLan = 0;
    fixture.componentInstance.closed.subscribe(() => soLan++);

    goPhim('Escape');

    expect(fixture.componentInstance.isOpen()).toBe(false);
    expect(soLan).toBe(1);
  });

  it('bấm chuột chọn mục, mục khoá thì không', () => {
    moRa();
    const daChon: string[] = [];
    fixture.componentInstance.select.subscribe((it) => daChon.push(it.id));

    fixture.componentInstance.onSelect({ id: 'locked', label: 'x', disabled: true });
    expect(daChon).toEqual([]);

    fixture.componentInstance.onSelect({ id: 'theme', label: 'Đổi giao diện' });
    expect(daChon).toEqual(['theme']);
  });

  /** Lọc lại mà con trỏ đứng yên thì nó trỏ ra ngoài mảng. */
  it('đổi từ khoá thì con trỏ quay về đầu', () => {
    moRa();
    goPhim('ArrowDown');
    goPhim('ArrowDown');
    expect(fixture.componentInstance.activeIndex()).toBe(2);

    fixture.componentInstance.query.set('dang nhap');
    fixture.detectChanges();

    expect(fixture.componentInstance.activeIndex()).toBe(0);
    expect(fixture.componentInstance.activeId()).toBe('login');
  });

  it('⌘K và Ctrl+K mở bảng, tắt hotkey thì không', () => {
    setInputs({ groups: NHOM });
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
    moRa();
    const input = el.querySelector('input[role=combobox]') as HTMLInputElement;

    expect(input.getAttribute('aria-controls')).toBe('ol-command-list');
    expect(input.getAttribute('aria-activedescendant')).toBe('ol-command-login');

    goPhim('ArrowDown');
    expect(input.getAttribute('aria-activedescendant')).toBe('ol-command-home');
  });

  it('không còn tên màu thô', () => {
    moRa();

    const rawColors = [...el.querySelectorAll('*')]
      .flatMap((n) => [...n.classList])
      .filter((c) =>
        /^(?:(?:dark|hover|focus):)*(?:bg|text|border)-(?:gray|red|green|yellow|blue|slate|amber|purple|indigo)-\d{2,3}$/.test(
          c,
        ),
      );
    expect([...new Set(rawColors)]).toEqual([]);
  });
});
