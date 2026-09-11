import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CollapseComponent } from './collapse.component';

/**
 * Spec khoá hành vi gập của `ol-collapse`.
 *
 * `toggle()` từng có thân RỖNG (chỉ chú thích "Logic to be implemented") nên
 * gọi nó không đổi gì, dù `collapsed` là `model()` và template đã bind
 * `[class.hidden]`. Không có trang docs nào cho component này nên không đo
 * được trên DOM thật — spec là chốt chặn duy nhất.
 */
describe('CollapseComponent — gập mở', () => {
  let fixture: ComponentFixture<CollapseComponent>;
  let el: HTMLElement;

  const khung = () => el.querySelector('div') as HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [CollapseComponent] }).compileComponents();
    fixture = TestBed.createComponent(CollapseComponent);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  it('mặc định đang gập — nội dung bị ẩn', () => {
    expect(fixture.componentInstance.collapsed()).toBe(true);
    expect(khung().classList.contains('hidden')).toBe(true);
  });

  it('toggle mở ra — nội dung hiện', () => {
    fixture.componentInstance.toggle();
    fixture.detectChanges();

    expect(fixture.componentInstance.collapsed()).toBe(false);
    expect(khung().classList.contains('hidden')).toBe(false);
  });

  it('toggle hai lần quay lại trạng thái đầu', () => {
    fixture.componentInstance.toggle();
    fixture.componentInstance.toggle();
    fixture.detectChanges();

    expect(fixture.componentInstance.collapsed()).toBe(true);
    expect(khung().classList.contains('hidden')).toBe(true);
  });

  it('đặt collapsed từ ngoài cũng đổi được hiển thị', () => {
    fixture.componentRef.setInput('collapsed', false);
    fixture.detectChanges();

    expect(khung().classList.contains('hidden')).toBe(false);
  });
});
