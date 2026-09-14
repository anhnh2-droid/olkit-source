import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ScrollAreaComponent } from './scroll-area.component';

/**
 * `ol-scroll-area` chưa có node Figma. Nó gom lại chuỗi
 * `[scrollbar-width:none] [&::-webkit-scrollbar]:hidden` mà `ol-timepicker`
 * đang lặp ở hai chỗ, và đặt tên cho ý định thay vì để chuỗi biến thể tuỳ ý
 * nằm rải rác.
 */
describe('ScrollAreaComponent — ol-scroll-area', () => {
  let fixture: ComponentFixture<ScrollAreaComponent>;
  let el: HTMLElement;

  const box = () => el.querySelector('div') as HTMLElement;
  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [ScrollAreaComponent] }).compileComponents();
    fixture = TestBed.createComponent(ScrollAreaComponent);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  it('mặc định cuộn dọc, thanh mảnh', () => {
    const classes = [...box().classList];
    expect(classes).toEqual(expect.arrayContaining(['overflow-y-auto', 'overflow-x-hidden']));
    expect(box().className).toContain('[scrollbar-width:thin]');
  });

  it('scrollbar=hidden giấu thanh cuộn ở cả hai họ trình duyệt', () => {
    setInputs({ scrollbar: 'hidden' });

    expect(box().className).toContain('[scrollbar-width:none]');
    expect(box().className).toContain('[&::-webkit-scrollbar]:hidden');
  });

  it('scrollbar=auto không thêm class nào về thanh cuộn', () => {
    setInputs({ scrollbar: 'auto' });
    expect(box().className).not.toContain('scrollbar');
  });

  it('trục ngang đổi đúng cặp overflow', () => {
    setInputs({ axis: 'horizontal' });

    const classes = [...box().classList];
    expect(classes).toEqual(expect.arrayContaining(['overflow-x-auto', 'overflow-y-hidden']));
    expect(classes).not.toContain('overflow-y-auto');
  });

  it('trục both dùng overflow-auto', () => {
    setInputs({ axis: 'both' });

    const classes = [...box().classList];
    expect(classes).toContain('overflow-auto');
    expect(classes).not.toContain('overflow-y-auto');
  });

  it('smooth thêm scroll-smooth, mặc định tắt', () => {
    expect([...box().classList]).not.toContain('scroll-smooth');

    setInputs({ smooth: true });
    expect([...box().classList]).toContain('scroll-smooth');
  });

  it('khớp đúng chuỗi mà ol-timepicker đang dùng tay', () => {
    setInputs({ scrollbar: 'hidden', smooth: true });

    const c = box().className;
    for (const phan of [
      'overflow-y-auto',
      '[scrollbar-width:none]',
      '[&::-webkit-scrollbar]:hidden',
      'scroll-smooth',
    ]) {
      expect({ phan, co: c.includes(phan) }).toEqual({ phan, co: true });
    }
  });
});
