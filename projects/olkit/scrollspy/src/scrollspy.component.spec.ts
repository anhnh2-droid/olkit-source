import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlScrollspy, type OlScrollspyItem } from './scrollspy.component';

/**
 * `ol-scrollspy` — mục lục tự đánh dấu phần đang xem.
 *
 * ## Vì sao spec này KHÔNG kiểm việc đánh dấu theo cuộn
 *
 * jsdom không có `IntersectionObserver` (đo 2026-09-26: `typeof` trả
 * `'undefined'`), và cũng không có bố cục thật để cuộn. Giả lập observer rồi
 * tự gọi callback chỉ kiểm được đoạn mã mình vừa viết ra, không kiểm được
 * việc trình duyệt có báo đúng lúc không — thứ duy nhất đáng kiểm ở đây.
 *
 * Nên spec khoá phần dựng được trong jsdom: danh sách mục, cấp thụt lề, hướng,
 * và việc component KHÔNG nổ khi thiếu `IntersectionObserver`. Hành vi cuộn
 * nghiệm thu trên trình duyệt, ghi trong commit.
 */
const ITEMS: OlScrollspyItem[] = [
  { id: 'gioi-thieu', label: 'Giới thiệu' },
  { id: 'cai-dat', label: 'Cài đặt' },
  { id: 'cau-hinh', label: 'Cấu hình', level: 2 },
  { id: 'api', label: 'API' },
];

describe('OlScrollspy', () => {
  let fixture: ComponentFixture<OlScrollspy>;
  let el: HTMLElement;

  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  beforeEach(() => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ imports: [OlScrollspy] });
    fixture = TestBed.createComponent(OlScrollspy);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  /** Đối chứng dương: khối này đỏ thì mọi khẳng định bên dưới vô nghĩa. */
  it('vẽ đúng số mục truyền vào', () => {
    setInputs({ items: ITEMS });
    expect(el.querySelectorAll('li').length).toBe(4);
  });

  it('mỗi mục là liên kết trỏ tới id tương ứng', () => {
    setInputs({ items: ITEMS });
    const links = [...el.querySelectorAll('a')];
    expect(links.map((a) => a.getAttribute('href'))).toEqual([
      '#gioi-thieu',
      '#cai-dat',
      '#cau-hinh',
      '#api',
    ]);
  });

  /**
   * Thiếu `IntersectionObserver` thì component phải DỰNG ĐƯỢC, không nổ.
   *
   * Đây chính là môi trường jsdom đang chạy — nếu component không tự bảo vệ
   * thì mọi ca trên đã đỏ ở bước `detectChanges`.
   */
  it('không nổ khi môi trường thiếu IntersectionObserver', () => {
    expect(typeof IntersectionObserver).toBe('undefined');
    setInputs({ items: ITEMS });
    expect(el.querySelector('nav')).toBeTruthy();
  });

  it('mục con thụt sâu hơn mục chính', () => {
    setInputs({ items: ITEMS });
    const links = [...el.querySelectorAll('a')];
    // 'Cấu hình' là level 2
    expect(links[2].className).toContain('ps-6');
    expect(links[1].className).toContain('ps-3');
  });

  it('chưa cuộn thì chưa mục nào được đánh dấu', () => {
    setInputs({ items: ITEMS });
    expect(fixture.componentInstance.activeId()).toBe('');
    expect(el.querySelectorAll('[aria-current="true"]').length).toBe(0);
  });

  /**
   * Hai hướng phải khác nhau ở CẢ vạch lẫn chiều xếp — chỉ kiểm một thứ thì
   * đổi nhầm hướng vạch vẫn lọt.
   */
  it('hướng dọc và ngang dùng lớp khác nhau', () => {
    setInputs({ items: ITEMS, orientation: 'vertical' });
    const vertical = el.querySelector('ul')!.className;
    const linkVertical = el.querySelector('a')!.className;

    setInputs({ orientation: 'horizontal' });
    const horizontal = el.querySelector('ul')!.className;
    const linkHorizontal = el.querySelector('a')!.className;

    expect(vertical).toContain('flex-col');
    expect(horizontal).not.toContain('flex-col');
    expect(linkVertical).toContain('border-s-2');
    expect(linkHorizontal).toContain('border-b-2');
  });

  it('nhãn trợ năng mặc định và đổi được', () => {
    setInputs({ items: ITEMS });
    expect(el.querySelector('nav')?.getAttribute('aria-label')).toBe('Mục lục trang');

    setInputs({ ariaLabel: 'Nội dung bài viết' });
    expect(el.querySelector('nav')?.getAttribute('aria-label')).toBe('Nội dung bài viết');
  });

  it('danh sách rỗng thì không vẽ mục nào, vẫn có khung nav', () => {
    setInputs({ items: [] });
    expect(el.querySelectorAll('li').length).toBe(0);
    expect(el.querySelector('nav')).toBeTruthy();
  });
});
