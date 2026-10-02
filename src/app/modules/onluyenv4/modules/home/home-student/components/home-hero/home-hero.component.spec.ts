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
   * Ngưỡng đo theo BỀ NGANG CHÍNH HERO (`@container`), không theo cửa sổ.
   *
   * Breakpoint viewport SAI ở đây: khung (`layouts/`) cho sidebar hiện từ 768px nên
   * hero hẹp đi ~334px. Đo 2026-09-24: cửa sổ 768 -> hero 434, cửa sổ 1024 ->
   * hero 690, cửa sổ 1200 -> hero 866. Dùng `sm:`/`lg:` thì 768px kích hoạt
   * luật của "640px trở lên" trong khi hero chỉ còn 434px — cả ba nhãn vỡ
   * 2 dòng.
   */
  it('ngưỡng đo theo bề ngang hero, không theo cửa sổ', () => {
    // Thứ tự trong DOM: bản khung-tỷ-lệ khai TRƯỚC (nó nằm trong khối nền ở
    // đầu template), bản đặt-tuyệt-đối khai sau cùng.
    const [inStage, floating] = [...el.querySelectorAll('.mascot')];
    expect(floating.className).toContain('@[600px]:hidden');
    expect(inStage.className).toContain('@[1000px]:block');

    // Ba số liệu dùng LƯỚI 3 cột từ 600px, không phải đổi chiều flex. Xếp dọc
    // tới tận 1024px làm hero cao 575px ở 768px — đo được, đã sửa.
    const stats = el.querySelector('.enter-4');
    expect(stats?.className).toContain('grid');
    expect(stats?.className).toContain('@[600px]:grid-cols-3');

    // ĐỐI CHỨNG: không còn breakpoint viewport nào sót lại trong hero.
    const conViewport = [...el.querySelectorAll('[class]')]
      .flatMap((x) => [...x.classList])
      .filter((c) => /^(sm|md|lg|xl|2xl):/.test(c));
    expect(conViewport).toEqual([]);
  });

  /**
   * Hai bản mascot KHÔNG BAO GIỜ cùng hiện — nhưng cũng không phải lúc nào
   * cũng có đúng một bản.
   *
   * BA DẢI, đo 2026-09-24 ở 8 bề rộng cửa sổ:
   *
   *   hero  < 600px   bản đặt-tuyệt-đối
   *   hero  600-999px KHÔNG bản nào — CỐ Ý: ba số liệu đã xếp ngang và chiếm
   *                   trọn bề ngang, mèo đặt vào là chen giữa chữ
   *   hero >= 1000px  bản trong khung tỷ lệ
   *
   * Dải giữa rơi vào cửa sổ 1024-1200px, tức dải màn hình phổ biến — đừng
   * tưởng "mất mèo" là lỗi khi nhìn thấy nó trống.
   *
   * Ca này khoá cặp class, vì jsdom không tính container query.
   */
  it('hai bản mascot không bao giờ cùng hiện', () => {
    const all = [...el.querySelectorAll('.mascot')];
    expect(all.length).toBe(2);
    const [inStage, floating] = all;

    // Bản đặt-tuyệt-đối: chỉ hiện khi hero HẸP HƠN 600px.
    expect(floating.className).toContain('block');
    expect(floating.className).toContain('@[600px]:hidden');
    // Nó thò ra ngoài khung để không chiếm chiều cao — đo ở 390px: hero từ
    // 454px xuống 322px sau khi rời khỏi luồng.
    expect(floating.className).toContain('absolute');

    // Bản trong khung tỷ lệ: ẩn mặc định, hiện từ 1000px.
    expect(inStage.className).toContain('hidden');
    expect(inStage.className).toContain('@[1000px]:block');

    // Hai ngưỡng KHÔNG chồng nhau — đó là thứ bảo đảm không bao giờ hai bản
    // cùng hiện. 600 < 1000 nên dải giữa trống, xem chú thích ở trên.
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

  /**
   * Tên người dùng là tiêu đề CỦA TRANG, không phải một đoạn chữ.
   *
   * Trước 2026-09-25 nó là `<p>`, và trang chủ không có `<h1>` nào trong
   * `<main>` — `<h1>` duy nhất là chữ "Trang chủ" ở header, ngoài vùng nội
   * dung. Trình đọc màn hình dựng mục lục theo cấp tiêu đề, nên trang nhảy
   * thẳng vào `<h2>` là mất mốc trên cùng.
   *
   * Neo vào THẺ chứ không class: đổi `hero-name` sang tên khác là việc thường,
   * còn đổi `<h1>` về `<p>` là làm hỏng đúng thứ vừa sửa.
   */
  it('tên người dùng là h1, không phải p', () => {
    setInputs({ displayName: 'Nguyễn Nhật Linh', assignmentCount: 6 });

    const h1 = el.querySelector('h1');
    expect(h1).toBeTruthy();
    expect(h1!.textContent?.trim()).toBe('Nguyễn Nhật Linh');

    // đối chứng: đúng MỘT h1, nhiều h1 trong một trang cũng là lỗi cấu trúc
    expect(el.querySelectorAll('h1').length).toBe(1);
  });

  /**
   * Liên kết "Làm ngay" phải có đệm dọc để vùng bấm đạt sàn WCAG 2.5.8 (24px).
   *
   * Chữ 12px một mình chỉ cho hộp cao 16px — đo được trên trình duyệt, và 16px
   * là mục tiêu rất khó trúng bằng ngón tay. Không đo chiều cao thật ở đây vì
   * jsdom không dựng bố cục; kiểm sự có mặt của lớp đệm và lớp bù là đủ để bắt
   * việc ai đó gỡ mất một trong hai.
   */
  it('liên kết trong cột số liệu có đệm dọc và phần bù', () => {
    setInputs({ displayName: 'Nguyễn Nhật Linh', assignmentCount: 6 });

    const link = el.querySelector('a.hero-name');
    expect(link).toBeTruthy();
    expect(link!.classList.contains('py-1')).toBe(true);
    // bù ĐỦ hai cạnh: chỉ bù cạnh trên thì hero cao thêm 2px, đã đo được
    expect(link!.classList.contains('-my-1')).toBe(true);
  });
});
