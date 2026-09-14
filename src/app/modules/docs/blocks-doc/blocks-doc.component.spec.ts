import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { BlocksDocComponent } from './blocks-doc.component';

/**
 * Mục lục trang Blocks trỏ tới khối demo bằng neo `#id`. Nếu `id` trong mảng
 * `blockIndex` lệch một chữ so với thuộc tính `id` bọc ngoài khối trong
 * template thì liên kết chết — bấm không nhảy đi đâu, mà build vẫn xanh và
 * không có cảnh báo nào.
 *
 * Đối chiếu trên DOM đã render, không đọc file: `@types/node` không có trong
 * tsconfig của test và thêm dependency thì phải hỏi trước.
 */
describe('BlocksDocComponent — mục lục khớp neo', () => {
  let fixture: ComponentFixture<BlocksDocComponent>;
  let el: HTMLElement;

  /**
   * Neo là `div[id]` bọc ngoài từng `app-doc-example`, nhận diện thêm bằng lớp
   * `scroll-mt-24`. Không lọc theo lớp thì sẽ bắt nhầm id NỘI BỘ của component
   * con — `ol-accordion` và `ol-dropdown` tự sinh id cho phần thân của chúng.
   */
  const neoTrongTrang = () =>
    [...el.querySelectorAll('div[id].scroll-mt-24')].map((d) => d.getAttribute('id') ?? '');

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BlocksDocComponent],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(BlocksDocComponent);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  it('trang dựng đúng 15 khối demo', () => {
    expect(el.querySelectorAll('app-doc-example').length).toBe(15);
  });

  it('mọi id trong mục lục đều có neo tương ứng trên trang', () => {
    const neo = neoTrongTrang();
    const thieu = fixture.componentInstance.blockIndex
      .map((m) => m.id)
      .filter((id) => !neo.includes(id));
    expect(thieu).toEqual([]);
  });

  it('mọi neo trên trang đều có mục trong mục lục', () => {
    const ids = fixture.componentInstance.blockIndex.map((m) => m.id);
    const thua = neoTrongTrang().filter((id) => !ids.includes(id));
    expect(thua).toEqual([]);
  });

  it('id không trùng nhau', () => {
    const ids = fixture.componentInstance.blockIndex.map((m) => m.id);
    expect(ids.length).toBe(new Set(ids).size);
  });

  it('mọi mục đều khai nhóm và tên', () => {
    const hong = fixture.componentInstance.blockIndex.filter((m) => !m.nhom || !m.ten);
    expect(hong).toEqual([]);
  });

  it('mục lục dựng đủ thẻ, mỗi thẻ trỏ tới một neo có thật', () => {
    const the = [...el.querySelectorAll('app-doc-block-index a[href^="#"]')];
    expect(the.length).toBe(15);

    const neo = neoTrongTrang();
    const chet = the
      .map((a) => (a.getAttribute('href') ?? '').slice(1))
      .filter((id) => !neo.includes(id));
    expect(chet).toEqual([]);
  });
});
