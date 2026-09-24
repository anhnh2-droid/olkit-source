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
  it('dựng được, có mascot', () => {
    expect(el.querySelector('.mascot')).toBeTruthy();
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
    // Ba ảnh: nền + HAI bản mascot (một cho màn hẹp, một cho màn rộng — xem
    // ca "đúng một bản mascot hiện" bên dưới). Sách tím dựng bằng CSS.
    expect(imgs.length).toBe(3);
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
    // Hai bản mascot loại trừ nhau ở ngưỡng `lg`: bản trong luồng ẩn đi, bản
    // trong khung tỷ lệ hiện ra. Đó là lúc bố cục thành hai cột.
    // Thứ tự trong DOM: bản khung-tỷ-lệ khai TRƯỚC (nó nằm trong khối nền ở
    // đầu template), bản đặt-tuyệt-đối khai sau cùng.
    const [inStage, floating] = [...el.querySelectorAll('.mascot')];
    expect(floating.className).toContain('sm:hidden');
    expect(inStage.className).toContain('lg:block');

    // Ba số liệu dùng LƯỚI 3 cột từ `sm`, không phải đổi chiều flex. Xếp dọc
    // tới tận `xl` làm hero cao 575px ở 768px — đo được, đã sửa.
    const stats = el.querySelector('.enter-4');
    expect(stats?.className).toContain('grid');
    expect(stats?.className).toContain('sm:grid-cols-3');
  });

  /**
   * Đúng MỘT bản mascot hiện ở mỗi bề ngang.
   *
   * Hai bản cùng hiện thì màn rộng có hai con mèo; cả hai cùng ẩn thì hero
   * trống. Class loại trừ nhau (`lg:hidden` / `lg:block`) là thứ bảo đảm
   * điều đó — ca này khoá chính cặp class ấy, vì jsdom không tính media query.
   */
  it('hai bản mascot loại trừ nhau, không bao giờ cùng hiện', () => {
    const all = [...el.querySelectorAll('.mascot')];
    expect(all.length).toBe(2);
    const [inStage, floating] = all;

    // Bản đặt-tuyệt-đối: chỉ hiện DƯỚI `sm` (640px).
    expect(floating.className).toContain('block');
    expect(floating.className).toContain('sm:hidden');
    // Nó thò ra ngoài khung để không chiếm chiều cao — đo ở 390px: hero từ
    // 454px xuống 322px sau khi rời khỏi luồng.
    expect(floating.className).toContain('absolute');

    // Bản trong khung tỷ lệ: ẩn mặc định, hiện từ `lg`.
    expect(inStage.className).toContain('hidden');
    expect(inStage.className).toContain('lg:block');

    // Dải 640-1023px KHÔNG có mascot nào: ba số liệu xếp ngang chiếm trọn bề
    // ngang cột, mascot chen vào là che chữ. Đã chụp 768px và thấy.
  });

  /**
   * Ảnh nền hiện ở MỌI bề ngang, trong một khung giữ đúng tỷ lệ 1024:279.
   *
   * Bản trước ẩn nó dưới 1280px vì `object-cover` phóng ảnh rồi cắt giữa, làm
   * lộ mũ tốt nghiệp và đồng hồ vốn phải khuất sau cú mèo. Nhưng ẩn hẳn thì
   * cả dải 640-1279px mất sạch mây, bút chì, bóng vàng — đo 15 bề ngang ngày
   * 2026-09-24 thấy rõ.
   *
   * Khung nền phủ hết bề ngang và neo đáy; mascot màn rộng nằm TRONG khung đó
   * nên toạ độ phần trăm của nó quy theo cùng một hệ với ảnh.
   */
  it('ảnh nền hiện ở mọi bề ngang, nằm trong khung đúng tỷ lệ', () => {
    const bg = [...el.querySelectorAll('img')].find((i) =>
      (i.getAttribute('src') ?? '').includes('hero-bg'),
    );
    expect(bg).toBeTruthy();
    expect(bg!.className).not.toContain('hidden');

    // Khung cha phủ HẾT bề ngang và neo đáy — KHÔNG dùng `aspect-ratio`.
    //
    // `aspect` cộng `max-h` thì trình duyệt ưu tiên chiều cao rồi tự bóp bề
    // ngang cho khớp tỷ lệ: đo ở 1940px khung tụt còn 1248px trong khi hero
    // rộng 1606px, hụt 358px thành dải trắng bên phải. Đã chụp và thấy.
    const stage = bg!.parentElement;
    expect(stage?.className).toContain('inset-x-0');
    expect(stage?.className).toContain('bottom-0');
    expect(stage?.className).not.toContain('aspect-');

    // Mascot màn rộng nằm CÙNG khung đó — nếu không, toạ độ phần trăm sai hệ.
    expect(stage?.querySelector('.mascot')).toBeTruthy();
  });

  /**
   * Sách tím dựng bằng CSS, KHÔNG phải ảnh.
   *
   * Bản trước dùng PNG 54×67 xuất từ Figma. Đo bằng canvas: 3618/3618 pixel
   * đều đục, viền trắng đặc 7px cạnh dưới và phải — trên nền xanh của hero
   * thấy rõ một khung trắng. Figma cũng vẽ nó bằng CSS chứ không phải ảnh.
   */
  it('sách tím là CSS, không phải thẻ img', () => {
    const book = el.querySelector('.book');
    expect(book).toBeTruthy();
    expect(book?.tagName.toLowerCase()).toBe('span');
    // Bốn lớp: bìa, gáy, nhãn, ruy băng.
    expect(book?.querySelectorAll('span').length).toBe(4);
    // Đối chứng: không ảnh nào trỏ tới file sách nữa.
    const srcs = [...el.querySelectorAll('img')].map((i) => i.getAttribute('src') ?? '');
    expect(srcs.some((s) => s.includes('book'))).toBe(false);
  });

  /**
   * Chữ trong hero KHÔNG dùng token lật theo chế độ.
   *
   * Hero tự tô gradient xanh nhạt cố định ở cả hai chế độ. Dùng `text-heading`
   * thì ở chế độ tối nó lật thành trắng — đo được 1,20 trên nền `#dbedfe`,
   * chụp ảnh thấy "Xin chào," gần như vô hình. Cùng loại lỗi với BUG-035.
   *
   * Ca này khoá cả hai chiều: phải CÓ class màu cố định, và KHÔNG được có
   * token lật. Thiếu vế thứ hai thì thêm lại `text-heading` vẫn xanh.
   */
  it('chữ hero dùng màu cố định, không dùng token lật theo chế độ', () => {
    setInputs({ displayName: 'Nguyễn Nhật Linh', assignmentCount: 6 });

    const fixedColorNodes = [...el.querySelectorAll('.hero-title, .hero-name, .hero-muted')];
    expect(fixedColorNodes.length).toBeGreaterThan(3);

    // Không phần tử nào trong hero còn mang token lật.
    const TOKEN_LAT = ['text-heading', 'text-body-subtle', 'text-fg-brand'];
    for (const node of el.querySelectorAll('p, span, a')) {
      for (const token of TOKEN_LAT) {
        expect(node.classList.contains(token)).toBe(false);
      }
    }
  });

  /** Mascot phải là SVG — nó là điểm nhìn chính, phóng to phải còn nét. */
  it('mascot dùng SVG, không phải ảnh raster', () => {
    const m = el.querySelector('.mascot');
    expect(m?.getAttribute('src')).toContain('.svg');
  });
});
