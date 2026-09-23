import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';
import { HomeHeroComponent } from './home-hero.component';

/**
 * Spec hero trang chủ.
 *
 * Khoá ba nhóm dễ vỡ lại:
 *   1. ô số liệu bằng 0 KHÔNG được sinh thẻ `<a>` — bàn phím tab vào một liên
 *      kết không dẫn đi đâu là lỗi trợ năng, mà nhìn bằng mắt không thấy
 *   2. ba ô số liệu đọc đúng input, không ghim cứng
 *   3. ảnh trang trí phải có `alt=""` + `aria-hidden` — trình đọc màn hình đọc
 *      "hình ảnh" ba lần giữa lời chào là vô nghĩa
 *
 * Route dùng `path: '**'` bắt hết, KHÔNG phải mảng rỗng: template có
 * `[routerLink]`, mà spec bên dưới còn kiểm thuộc tính `href`. Mảng rỗng làm
 * RouterLink phân giải hỏng và ném lỗi bất đồng bộ sau khi TestBed đã huỷ
 * (`NG0205`). Guard `check:spec-router` gác chuyện này.
 */
describe('HomeHeroComponent', () => {
  let fixture: ComponentFixture<HomeHeroComponent>;
  let el: HTMLElement;

  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HomeHeroComponent],
      providers: [provideZonelessChangeDetection(), provideRouter([{ path: '**', children: [] }])],
    }).compileComponents();
    fixture = TestBed.createComponent(HomeHeroComponent);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  /** Đối chứng dương: khối này đỏ thì mọi khẳng định bên dưới vô nghĩa. */
  it('dựng được, có mascot và ba ô số liệu', () => {
    expect(el.querySelector('.mascot')).toBeTruthy();
    expect(el.querySelectorAll('.cloud-slow, .cloud-fast').length).toBe(3);
  });

  it('hiện tên học sinh truyền vào', () => {
    setInputs({ displayName: 'Nguyễn Nhật Linh' });
    expect(el.textContent).toContain('Nguyễn Nhật Linh');
  });

  it('ba ô số liệu đọc đúng input', () => {
    setInputs({ assignmentCount: 6, liveClassCount: 2, examCount: 3 });
    const t = el.textContent ?? '';
    expect(t).toContain('6 bài tập cần nộp');
    expect(t).toContain('2 lịch học trực tuyến');
    expect(t).toContain('3 lịch thi trực tuyến');
  });

  /**
   * Ca then chốt. Mục có việc → `<a>` bấm được; mục rỗng → `<span>`.
   *
   * Nếu chỉ đổi màu chữ mà vẫn để `<a>` thì trông giống hệt nhau trên màn hình
   * nhưng người dùng bàn phím vẫn tab vào được.
   */
  it('ô có việc sinh thẻ a, ô bằng 0 thì KHÔNG', () => {
    setInputs({ assignmentCount: 6, liveClassCount: 0, examCount: 0 });
    const links = [...el.querySelectorAll('a')];
    expect(links.length).toBe(1);
    expect(links[0].textContent?.trim()).toContain('Làm ngay');

    // Đối chứng: chữ của hai mục rỗng VẪN hiện, chỉ là không bấm được.
    expect(el.textContent).toContain('Vào học');
    expect(el.textContent).toContain('Vào thi');
  });

  it('cả ba ô có việc thì cả ba bấm được', () => {
    setInputs({ assignmentCount: 1, liveClassCount: 1, examCount: 1 });
    expect(el.querySelectorAll('a').length).toBe(3);
  });

  /** Ảnh trang trí: `alt=""` rỗng VÀ `aria-hidden` — thiếu một trong hai là
      trình đọc màn hình vẫn nhắc tới chúng. */
  it('mọi ảnh đều là trang trí, ẩn khỏi trình đọc màn hình', () => {
    const imgs = [...el.querySelectorAll('img')];
    expect(imgs.length).toBe(5); // nền + 3 mây + mascot
    for (const img of imgs) {
      expect(img.getAttribute('alt')).toBe('');
      expect(img.getAttribute('aria-hidden')).toBe('true');
    }
  });

  /**
   * Ngưỡng responsive đo được, không chọn bừa.
   *
   * `lg` (1024px) chứ không `sm`: `AppShell` cho sidebar hiện từ `md` (768px),
   * nên ở 768px cột nội dung chỉ còn ~434px và chia hai cột làm chữ vỡ từng từ.
   * Ba số liệu còn cao hơn nữa (`xl`) vì ở 1024px chúng vẫn vỡ dòng.
   */
  it('ngưỡng chia cột là lg, ngưỡng xếp ngang số liệu là xl', () => {
    const row = el.querySelector('.relative.flex.flex-col');
    expect(row?.className).toContain('lg:flex-row');
    expect(row?.className).not.toContain('sm:flex-row');

    const stats = el.querySelector('.enter-4');
    expect(stats?.className).toContain('xl:flex-row');
  });

  /** Mây chỉ hiện từ `lg` — dưới đó chúng đè lên chữ. */
  it('mây ẩn dưới ngưỡng lg', () => {
    for (const cloud of el.querySelectorAll('.cloud-slow, .cloud-fast')) {
      expect(cloud.className).toContain('hidden');
      expect(cloud.className).toContain('lg:block');
    }
  });
});
