import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlButtonGroup } from './button-group.component';

/**
 * Spec khoá bố cục của `ol-button-group` (Figma trang ⤷ Button group).
 *
 * Phần dễ sai lặng lẽ là bảng bo góc: nút đầu bo một bên, nút cuối bo bên kia,
 * nút giữa vuông — và bảng này ĐẢO khi đổi sang chiều dọc. Sai thì nhóm nút vỡ
 * hình mà không có lỗi nào báo.
 *
 * Lưu ý: trục Size của component này dùng `l` (không phải `lg`) theo Figma
 * `ol-button-group`, khác `ol-button` đã chuyển sang `base`/`lg` — chênh lệch
 * nằm ở Figma, đã ghi vào danh sách cần thiết kế thống nhất.
 */
describe('OlButtonGroup', () => {
  let fixture: ComponentFixture<OlButtonGroup>;

  const classes = () => fixture.componentInstance.containerClasses().split(/\s+/);

  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [OlButtonGroup] }).compileComponents();
    fixture = TestBed.createComponent(OlButtonGroup);
    fixture.detectChanges();
  });

  it('mặc định — nằm ngang, các nút chồng mép, có đổ bóng', () => {
    expect(classes()).toEqual(
      expect.arrayContaining(['inline-flex', 'flex-row', '-space-x-px', 'rounded-md', 'shadow-xs']),
    );
  });

  it('orientation=vertical — đổi trục và đảo bảng bo góc', () => {
    setInputs({ orientation: 'vertical' });
    const c = classes();

    expect(c).toEqual(expect.arrayContaining(['flex-col', '-space-y-px']));
    expect(c).toContain('[&>*:first-child]:rounded-t-md');
    expect(c).toContain('[&>*:last-child]:rounded-b-md');
    // bảng ngang phải biến mất, nếu không hai bảng chồng nhau
    expect(c).not.toContain('[&>*:first-child]:rounded-s-md');
  });

  it('nút giữa luôn vuông, nút đơn lẻ bo cả bốn góc', () => {
    for (const orientation of ['horizontal', 'vertical']) {
      setInputs({ orientation });
      const c = classes();
      expect({
        orientation,
        middle: c.includes('[&>*:not(:first-child):not(:last-child)]:rounded-none'),
      }).toEqual({ orientation, middle: true });
      expect({ orientation, singleItem: c.includes('[&>*:only-child]:rounded-md') }).toEqual({
        orientation,
        singleItem: true,
      });
    }
  });

  it('shadow=false thì bỏ đổ bóng', () => {
    setInputs({ shadow: false });
    expect(classes()).not.toContain('shadow-xs');
  });

  it('fullWidth=true đổi từ inline-flex sang flex chiếm hết bề ngang', () => {
    setInputs({ fullWidth: true });
    const c = classes();
    expect(c).toEqual(expect.arrayContaining(['flex', 'w-full']));
    expect(c).not.toContain('inline-flex');
  });

  it('không tổ hợp nào còn tên màu thô', () => {
    for (const orientation of ['horizontal', 'vertical']) {
      for (const fullWidth of [false, true]) {
        setInputs({ orientation, fullWidth });
        const rawColors = classes().filter((c) =>
          /^(?:(?:dark|hover|focus):)*(?:bg|text|border)-(?:gray|red|green|yellow|blue|slate|amber|purple|indigo)-\d{2,3}$/.test(
            c,
          ),
        );
        expect({ orientation, fullWidth, rawColors: rawColors }).toEqual({
          orientation,
          fullWidth,
          rawColors: [],
        });
      }
    }
  });

  /**
   * `size` và `color` phải thực sự đổi class — chúng từng là **input chết**.
   *
   * Cả hai được khai ra, có type export, được bảng API docs công bố, và trang
   * `/button-group` còn trưng bày đủ bốn cỡ `xs|sm|base|l`… nhưng
   * `containerClasses()` **không đọc chúng lần nào**, nên bốn khối đó render
   * giống hệt nhau. Cùng loại lỗi với `ol-footer.container` (lô 16): docs hứa
   * một đằng, mã làm một nẻo, build và test đều xanh.
   *
   * Figma `ol-button-group` #1149:31694 khai đúng hai trục này, đo ra thang đầy
   * đủ và nhất quán:
   *
   *   xs   cao 28  đệm 6/12   chữ 12
   *   sm   cao 36  đệm 8/12   chữ 14
   *   base cao 40  đệm 10/16  chữ 14
   *   l    cao 48  đệm 12/20  chữ 16
   *
   *   Color=Gray  -> bg-neutral-secondary-medium + border-default-medium
   *   Color=White -> bg-neutral-primary-soft     + border-default
   *
   * Nút con trong nhóm là `<button>` trần (docs dựng vậy, không phải `ol-button`)
   * nên nhóm tự áp kiểu xuống con qua biến thể `[&>*]`, cùng lối phần bo góc.
   */
  describe('size và color phải nối dây thật', () => {
    const classesFor = (props: Record<string, unknown>): string[] => {
      setInputs(props);
      return classes();
    };

    it('bốn cỡ cho ra bốn tập class KHÁC NHAU', () => {
      const bySize = ['xs', 'sm', 'base', 'l'].map((size) => classesFor({ size }).join(' '));

      // ĐỐI CHỨNG DƯƠNG: phép đo phải thấy được khác biệt đã biết chắc là có.
      expect(classesFor({ orientation: 'vertical' }).join(' ')).not.toBe(
        classesFor({ orientation: 'horizontal' }).join(' '),
      );

      expect(new Set(bySize).size).toBe(4);
    });

    it('mỗi cỡ mang đúng chiều cao Figma', () => {
      const heights: Record<string, string> = {
        xs: 'h-7', // 28px
        sm: 'h-9', // 36px
        base: 'h-10', // 40px
        l: 'h-12', // 48px
      };
      for (const [size, h] of Object.entries(heights)) {
        const c = classesFor({ size });
        expect({ size, hasHeight: c.some((x) => x.includes(`]:${h}`)) }).toEqual({
          size,
          hasHeight: true,
        });
      }
    });

    it('hai màu cho ra hai tập class khác nhau, dùng token không dùng màu thô', () => {
      const gray = classesFor({ color: 'gray' }).join(' ');
      const white = classesFor({ color: 'white' }).join(' ');
      expect(gray).not.toBe(white);
      expect(gray).toContain('bg-neutral-secondary-medium');
      expect(white).toContain('bg-neutral-primary-soft');
    });
  });
  /**
   * `ol-button` đặt trong nhóm phải nhận kích thước của nhóm.
   *
   * Biến thể `[&>*]` và `[&>*_button]` không thắng được class của `ol-button`:
   * nó tự dựng `h-*`/`px-*` trong `computed()` riêng. Đo trên DOM thật —
   * `size="l"` đáng ra 48px, nhưng `ol-button` bên trong ra **32px** trong khi
   * nút trần anh em ra **48px**.
   *
   * Hậu quả: trang `/button-group` phải dựng 28/28 nhóm bằng `<button>` thô,
   * tức docs không dùng được chính component của thư viện.
   */
  describe('ol-button trong nhóm nhận kích thước của nhóm', () => {
    it('mỗi cỡ có biến thể nhắm đúng nút bên trong ol-button', () => {
      // ĐỐI CHỨNG DƯƠNG: biến thể cho nút trần đã có sẵn.
      setInputs({ size: 'l' });
      expect(classes().some((c) => c.includes(']:h-12'))).toBe(true);

      const missing: string[] = [];
      for (const [size, h] of Object.entries({ xs: 'h-7', sm: 'h-9', base: 'h-10', l: 'h-12' })) {
        setInputs({ size });
        const c = classes();
        // phải có biến thể nhắm `ol-button > button`, không chỉ `> button`
        if (!c.some((x) => x.includes('ol-button') && x.includes(h)))
          missing.push(`${size} -> ${h}`);
      }
      expect(missing).toEqual([]);
    });

    /**
     * Giá trị ngoài union KHÔNG được làm sập trang.
     *
     * `docs` bind `[size]="pgState()['size']"` vào một state chưa có khoá đó ->
     * `undefined` -> `SIZE_CLASSES[undefined]` -> `is not iterable`, và **cả
     * trang `/button-group` trắng xoá**. TypeScript không chặn được vì giá trị
     * đi qua `$any()` trong template.
     */
    it('giá trị ngoài union rơi về mặc định, không ném lỗi', () => {
      for (const badValue of [undefined, null, '', 'khong-co-that']) {
        expect(() => {
          setInputs({ size: badValue, color: badValue });
          classes();
        }).not.toThrow();
      }

      // rơi về mặc định: sm (h-9) và white
      setInputs({ size: undefined, color: undefined });
      const c = classes();
      expect(c.some((x) => x.includes(']:h-9'))).toBe(true);
      expect(c.some((x) => x.includes('bg-neutral-primary-soft'))).toBe(true);

      // ĐỐI CHỨNG DƯƠNG: giá trị hợp lệ vẫn ra đúng cỡ của nó.
      setInputs({ size: 'l', color: 'gray' });
      const d = classes();
      expect(d.some((x) => x.includes(']:h-12'))).toBe(true);
    });
  });
});

/**
 * `fullWidth` chỉ đặt `flex w-full` trên NHÓM mà không cho con giãn — nhóm
 * rộng ra nhưng nút giữ nguyên bề rộng theo nội dung, chừa một khoảng trống
 * bên phải. Đo `/button-group` ở 768px: nhóm 259 -> 303px trong khi tổng bề
 * rộng con vẫn 260px, dư **43px**.
 *
 * Bảng API công bố *"Dãn rộng toàn bộ 100% chiều ngang thẻ cha"*, nên phải cho
 * con chia đều phần dư.
 *
 * Figma #1149:31694 KHÔNG có trục full-width (mọi con `HUG`, `layoutGrow: 0`,
 * `primaryAxisSizingMode: AUTO`) — đây là API riêng của code, mã là nguồn.
 */
describe('OlButtonGroup — fullWidth giãn cả con', () => {
  const cls = (inputs: Record<string, unknown> = {}) => {
    const f = TestBed.createComponent(OlButtonGroup);
    for (const [k, v] of Object.entries(inputs)) f.componentRef.setInput(k, v);
    f.detectChanges();
    return f.componentInstance.containerClasses();
  };

  it('fullWidth=false: nhóm co theo nội dung, con KHÔNG giãn', () => {
    const c = cls({ fullWidth: false });
    expect(c).toContain('inline-flex');
    expect(c).not.toContain('[&>*]:flex-1');
  });

  it('fullWidth=true: nhóm rộng 100% VÀ con chia đều phần dư', () => {
    const c = cls({ fullWidth: true });
    expect(c).toContain('w-full');
    // Không có luật này thì nhóm rộng ra mà nút vẫn co — đúng lỗi đã đo.
    expect(c).toContain('[&>*]:flex-1');
    // nút bên trong `ol-button` cũng phải giãn theo, như lối SIZE_CLASSES
    expect(c).toContain('[&>ol-button]:flex-1');
  });

  it('fullWidth dọc cũng giãn, nhưng theo trục dọc', () => {
    const c = cls({ fullWidth: true, orientation: 'vertical' });
    expect(c).toContain('w-full');
    expect(c).toContain('[&>*]:flex-1');
  });
});

describe('OlButtonGroup — không nở quá khung cha', () => {
  /**
   * Đo /button-group ở 360px trước khi sửa: nhóm 11 nút phân trang rộng 386px
   * trong cha 306px — vượt 80px, tràn khỏi thẻ demo. Ở 768px, nhóm
   * `orientation="vertical"` rộng 192px trong cha 130px và ra NGOÀI màn hình
   * (right 773 > khung 768).
   *
   * KHÔNG dùng `flex-wrap`: `-space-x-px` gặp wrap là hỏng bo góc (BUG-004) —
   * hàng thứ hai vẫn bị kéo âm 1px trong khi bo góc tính theo
   * `:first-child`/`:last-child` của CẢ nhóm. Thử cả hai cách trên DOM: cuộn
   * giữ nguyên bề rộng nút (147/102/102) và bo góc đúng, còn wrap làm nhóm
   * cao gấp đôi.
   *
   * Figma `ol-button-group` là NO_WRAP và không có trục Breakpoint — thiết kế
   * không quy định hành vi khi hẹp, nên đây là lựa chọn của mã.
   */
  const hostClassesFor = (inputs: Record<string, unknown> = {}) => {
    const f = TestBed.createComponent(OlButtonGroup);
    for (const [k, v] of Object.entries(inputs)) f.componentRef.setInput(k, v);
    f.detectChanges();
    return (f.nativeElement as HTMLElement).className.split(/\s+/);
  };

  it('cả hai hướng đều có max-w-full', () => {
    expect(hostClassesFor()).toContain('max-w-full');
    expect(hostClassesFor({ orientation: 'vertical' })).toContain('max-w-full');
  });

  it('hướng ngang cuộn được; hướng dọc KHÔNG cần cuộn', () => {
    expect(hostClassesFor({ orientation: 'horizontal' })).toContain('overflow-x-auto');
    expect(hostClassesFor({ orientation: 'vertical' })).not.toContain('overflow-x-auto');
  });

  it('KHÔNG cho xuống dòng — wrap phá bo góc của -space-x-px', () => {
    for (const h of ['horizontal', 'vertical']) {
      const cls = hostClassesFor({ orientation: h });
      expect(cls).not.toContain('flex-wrap');
      expect(cls).not.toContain('wrap');
    }
  });
});

describe('OlButtonGroup — bo góc phải THẮNG rounded-md của ol-button', () => {
  /**
   * `ol-button` tự dựng `rounded-md` trong `computed()` riêng của nó. Luật bo
   * góc của nhóm nhắm vào hậu duệ (`[&>*:first-child_button]:…`) nên CÙNG độ
   * đặc hiệu — class trực tiếp trên phần tử thắng.
   *
   * Đo /buttons trước khi thêm `!`: nhóm đặt đúng `12px 0 0 12px` trên thẻ
   * `<ol-button>`, nhưng `<button>` bên trong vẫn `12px` bốn phía — cả ba nút
   * tròn đều, không ra hình nhóm liền như Figma `ol-button-group-examples`
   * biến thể `Type=Tab button` (itemSpacing −1, bo 12px hai đầu).
   *
   * SIZE_CLASSES đã dùng `!` từ trước vì đúng lý do này; luật bo góc thì chưa.
   */
  const classesFor = (inputs: Record<string, unknown> = {}) => {
    const f = TestBed.createComponent(OlButtonGroup);
    for (const [k, v] of Object.entries(inputs)) f.componentRef.setInput(k, v);
    f.detectChanges();
    return (f.nativeElement as HTMLElement).className.split(/\s+/);
  };

  it('ĐỐI CHỨNG DƯƠNG: luật bo góc cho thẻ bọc vẫn còn', () => {
    const c = classesFor();
    expect(c).toContain('[&>*:first-child]:rounded-s-md');
    expect(c).toContain('[&>*:last-child]:rounded-e-md');
  });

  it('mọi luật bo góc nhắm _button đều mang dấu !', () => {
    for (const direction of ['horizontal', 'vertical']) {
      const missing = classesFor({ orientation: direction })
        .filter((c) => c.includes('_button]:rounded'))
        .filter((c) => !c.endsWith('!'));
      expect(missing).toEqual([]);
    }
  });

  /**
   * `[&>*]:px-N` áp đệm lên MỌI con — kể cả thẻ bọc `<ol-button>`, trong khi
   * `[&>ol-button>button]:px-N!` đã lo nút thật bên trong. Thẻ bọc bị đệm 12px
   * mỗi bên nên hai nút liền kề HỞ 23px (24 đệm − 1 chồng mép), mất hẳn hình
   * khối liền.
   *
   * Đo /button-group (2026-09-16) trước khi sửa: nút "Ngày" mép phải 488, nút
   * "Tuần" mép trái 511. Phép đo ĐẦU TIÊN của tôi đo `g.children` (thẻ bọc) ra
   * −1px nên kết luận "liền khít" — sai. Phải đo `<button>` BÊN TRONG mới thấy.
   *
   * `h-N` và `text-*` thì giữ `[&>*]`: thẻ bọc là `inline-flex` nên con giãn
   * theo, không đẩy ngang.
   */
  it('đệm ngang chỉ nhắm nút TRẦN, không nhắm thẻ bọc ol-button', () => {
    for (const size of ['xs', 'sm', 'base', 'l'] as const) {
      const c = classesFor({ size });
      // không luật px nào dùng `[&>*]` — nó sẽ đệm cả thẻ bọc
      expect(c.filter((x) => /^\[&>\*\]:px-/.test(x))).toEqual([]);
      // phải có luật cho nút trần và cho nút trong ol-button
      expect(c.some((x) => /^\[&>button\]:px-\d/.test(x))).toBe(true);
      expect(c.some((x) => /^\[&>ol-button>button\]:px-\d!$/.test(x))).toBe(true);
    }
  });

  it('chiều cao vẫn áp cho MỌI con — thẻ bọc phải cao bằng nút', () => {
    for (const size of ['xs', 'sm', 'base', 'l'] as const) {
      const c = classesFor({ size });
      expect(c.some((x) => /^\[&>\*\]:h-\d/.test(x))).toBe(true);
    }
  });

  it('cả hai hướng đều có đủ luật cho đầu, giữa, cuối và con duy nhất', () => {
    for (const direction of ['horizontal', 'vertical']) {
      const c = classesFor({ orientation: direction }).filter((x) =>
        x.includes('_button]:rounded'),
      );
      expect(c.some((x) => x.includes(':first-child_button'))).toBe(true);
      expect(c.some((x) => x.includes(':last-child_button'))).toBe(true);
      expect(c.some((x) => x.includes('not(:first-child)'))).toBe(true);
      expect(c.some((x) => x.includes(':only-child_button'))).toBe(true);
    }
  });
});
