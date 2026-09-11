import { ComponentFixture, TestBed } from '@angular/core/testing';
import { InputCounterComponent, type InputCounterSize } from './input-counter.component';

/**
 * Spec khoá hành vi đếm của `ol-input-counter`.
 *
 * Figma không có trục Size cho component này nên ba cỡ `sm/md/lg` là mở rộng
 * ngoài Figma — spec chỉ khoá kích thước hiện có để không trôi thêm, phần
 * chính là logic tăng giảm: chặn `disabled`, kẹp `min`/`max`, bước `step`.
 */
describe('InputCounterComponent', () => {
  let fixture: ComponentFixture<InputCounterComponent>;
  let el: HTMLElement;

  const nutGiam = () => el.querySelectorAll('button')[0] as HTMLButtonElement;
  const nutTang = () => el.querySelectorAll('button')[1] as HTMLButtonElement;
  const oNhap = () => el.querySelector('input') as HTMLInputElement;

  const dat = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [InputCounterComponent] }).compileComponents();
    fixture = TestBed.createComponent(InputCounterComponent);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  describe('tăng giảm', () => {
    it('tăng theo đúng bước', () => {
      dat({ value: 5, step: 3 });
      fixture.componentInstance.increment();

      expect(fixture.componentInstance.value()).toBe(8);
    });

    it('giảm theo đúng bước', () => {
      dat({ value: 5, step: 2 });
      fixture.componentInstance.decrement();

      expect(fixture.componentInstance.value()).toBe(3);
    });

    it('không vượt quá max — bước làm tràn thì giữ nguyên', () => {
      dat({ value: 9, max: 10, step: 5 });
      fixture.componentInstance.increment();

      expect(fixture.componentInstance.value()).toBe(9);
    });

    it('không xuống dưới min — bước làm tràn thì giữ nguyên', () => {
      dat({ value: 2, min: 0, step: 5 });
      fixture.componentInstance.decrement();

      expect(fixture.componentInstance.value()).toBe(2);
    });

    it('disabled thì cả tăng lẫn giảm đều không đổi giá trị', () => {
      dat({ value: 5, disabled: true });
      fixture.componentInstance.increment();
      fixture.componentInstance.decrement();

      expect(fixture.componentInstance.value()).toBe(5);
    });
  });

  describe('trạng thái nút', () => {
    it('chạm min thì khoá nút giảm, chạm max thì khoá nút tăng', () => {
      dat({ value: 0, min: 0, max: 10 });
      expect(nutGiam().disabled).toBe(true);
      expect(nutTang().disabled).toBe(false);

      dat({ value: 10 });
      expect(nutGiam().disabled).toBe(false);
      expect(nutTang().disabled).toBe(true);
    });

    it('disabled khoá cả hai nút và ô nhập', () => {
      dat({ value: 5, disabled: true });

      expect(nutGiam().disabled).toBe(true);
      expect(nutTang().disabled).toBe(true);
      expect(oNhap().disabled).toBe(true);
    });
  });

  describe('kích thước', () => {
    const BANG: Record<InputCounterSize, { nut: string; o: string; chu: string }> = {
      sm: { nut: 'w-9', o: 'w-14', chu: 'text-xs' },
      md: { nut: 'w-10', o: 'w-16', chu: 'text-sm' },
      lg: { nut: 'w-12', o: 'w-20', chu: 'text-base' },
    };

    for (const [size, mong] of Object.entries(BANG) as [InputCounterSize, (typeof BANG)['sm']][]) {
      it(`size=${size} — nút ${mong.nut}, ô ${mong.o}, chữ ${mong.chu}`, () => {
        dat({ size });

        expect(nutGiam().classList.contains(mong.nut)).toBe(true);
        expect(nutTang().classList.contains(mong.nut)).toBe(true);
        expect(oNhap().classList.contains(mong.o)).toBe(true);
        expect(oNhap().classList.contains(mong.chu)).toBe(true);
      });
    }
  });

  it('label nối với ô nhập qua id tự sinh', () => {
    dat({ label: 'Số lượng' });

    const label = el.querySelector('label') as HTMLLabelElement;
    expect(label.getAttribute('for')).toBe(oNhap().id);
    expect(oNhap().id).toBeTruthy();
  });
});
