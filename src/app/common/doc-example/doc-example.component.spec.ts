import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DocExampleComponent } from './doc-example.component';

/**
 * Spec cho khối ví dụ dùng chung của docs app.
 *
 * Học từ reui: mỗi khối demo phải tự chuyển được sáng/tối ngay tại chỗ, không
 * bắt người đọc lật theme toàn trang rồi cuộn tìm lại. reui đặt nút này ở cấp
 * trang; ở đây đặt ngay trong khối vì một trang docs có hàng chục khối.
 */
describe('DocExampleComponent', () => {
  let fixture: ComponentFixture<DocExampleComponent>;
  let el: HTMLElement;

  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  /** Khung preview là thẻ bọc `<ng-content>`, neo theo lớp `@container`. */
  const previewFrame = () => el.querySelector('.\\@container') as HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [DocExampleComponent] }).compileComponents();
    fixture = TestBed.createComponent(DocExampleComponent);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  it('hiện tiêu đề và mô tả khi được truyền', () => {
    // `h2`, KHÔNG phải `h3`: khối ví dụ đứng ngay dưới `h1` của trang, dùng h3
    // thì nhảy bậc h1→h3. Đo 61 trang trước khi đổi: 12 lượt nhảy đến từ đây.
    expect(el.querySelector('h2')).toBeNull();

    setInputs({ title: 'Nút cơ bản', description: 'Ba màu chính.' });
    expect(el.querySelector('h2')?.textContent?.trim()).toBe('Nút cơ bản');
    expect(el.textContent).toContain('Ba màu chính.');
  });

  it('mặc định ẩn code, bấm mới hiện', () => {
    setInputs({ htmlCode: '<ol-button>Bấm</ol-button>' });
    expect(fixture.componentInstance.showCode()).toBe(false);

    fixture.componentInstance.toggleCode();
    fixture.detectChanges();
    expect(fixture.componentInstance.showCode()).toBe(true);
    expect(el.querySelector('table')).not.toBeNull();
  });

  it('viewport đổi bề ngang khung preview', () => {
    setInputs({ title: 'x' });
    expect([...previewFrame().classList]).toContain('w-full');

    fixture.componentInstance.setViewport('mobile');
    fixture.detectChanges();
    expect([...previewFrame().classList]).toContain('max-w-[375px]');

    fixture.componentInstance.setViewport('tablet');
    fixture.detectChanges();
    expect([...previewFrame().classList]).toContain('max-w-[768px]');
  });

  /**
   * Bản trước KHÔNG có nút này — muốn xem khối ở chế độ tối phải lật theme cả
   * trang rồi cuộn tìm lại đúng khối. Nút đặt ngay trong khối, chỉ đổi lớp
   * `dark` của riêng khung preview chứ không đụng `document.documentElement`.
   */
  it('đổi được sáng/tối riêng từng khối, không đụng theme toàn trang', () => {
    setInputs({ title: 'x' });
    const originalClass = document.documentElement.className;

    expect(fixture.componentInstance.previewDark()).toBe(false);
    expect([...previewFrame().classList]).not.toContain('dark');

    fixture.componentInstance.togglePreviewDark();
    fixture.detectChanges();
    expect(fixture.componentInstance.previewDark()).toBe(true);
    expect([...previewFrame().classList]).toContain('dark');

    // theme toàn trang KHÔNG được đổi theo
    expect(document.documentElement.className).toBe(originalClass);
  });

  /**
   * Nền phải đi qua `style` đọc biến lúc chạy. Class `bg-neutral-primary` đọc
   * `--color-*`, mà khối `.dark` chỉ khai lại `--bg-*` — dùng class thì khung
   * vẫn trắng dù đã có lớp `dark`.
   */
  it('khối tối sơn nền bằng biến lúc chạy, không dùng class bg-*', () => {
    setInputs({ title: 'x' });
    expect(fixture.componentInstance.previewStyle()).toEqual({});

    fixture.componentInstance.togglePreviewDark();
    fixture.detectChanges();
    expect(fixture.componentInstance.previewStyle()).toEqual({
      'background-color': 'var(--bg-primary)',
      color: 'var(--text-heading)',
    });
    expect([...previewFrame().classList]).not.toContain('bg-neutral-primary');
  });

  /**
   * Bản trước: không truyền `tsCode` thì `effectiveTsCode()` tự sinh một đoạn
   * `ExampleComponent` GIẢ. Docs hiện code không liên quan tới ví dụ đang xem —
   * người đọc chép nhầm mà không biết.
   */
  it('không truyền tsCode thì KHÔNG bịa code mẫu', () => {
    setInputs({ htmlCode: '<ol-button>Bấm</ol-button>' });
    expect(fixture.componentInstance.effectiveTsCode()).toBe('');
  });

  it('có tsCode thì dùng đúng cái được truyền', () => {
    setInputs({ tsCode: 'const x = 1;' });
    expect(fixture.componentInstance.effectiveTsCode()).toBe('const x = 1;');
  });

  /**
   * 49 khối trong docs không truyền `tsCode`. Sau khi bỏ fallback code giả,
   * tab TypeScript phải TỰ ẨN chứ không được hiện tab rỗng.
   */
  it('chỉ có HTML thì không dựng tab TypeScript', () => {
    setInputs({ htmlCode: '<ol-button>Bấm</ol-button>' });
    fixture.componentInstance.toggleCode();
    fixture.detectChanges();

    const tabLabels = [...el.querySelectorAll('button')]
      .map((b) => b.textContent?.trim())
      .filter((t) => t === 'HTML' || t === 'TypeScript');
    expect(tabLabels).toEqual(['HTML']);
  });

  it('có cả hai thì dựng đủ hai tab', () => {
    setInputs({ htmlCode: '<ol-button>Bấm</ol-button>', tsCode: 'const x = 1;' });
    fixture.componentInstance.toggleCode();
    fixture.detectChanges();

    const tabLabels = [...el.querySelectorAll('button')]
      .map((b) => b.textContent?.trim())
      .filter((t) => t === 'HTML' || t === 'TypeScript');
    expect(tabLabels).toEqual(['HTML', 'TypeScript']);
  });

  it('nội dung lồng lọt vào khung preview', async () => {
    @Component({
      standalone: true,
      imports: [DocExampleComponent],
      template: `<app-doc-example title="x"><p class="noi-dung">Xin chào</p></app-doc-example>`,
    })
    class Host {}

    const host = TestBed.createComponent(Host);
    host.detectChanges();
    const hostEl = host.nativeElement as HTMLElement;
    const projected = hostEl.querySelector('.\\@container .noi-dung');
    expect(projected).not.toBeNull();
  });
});
