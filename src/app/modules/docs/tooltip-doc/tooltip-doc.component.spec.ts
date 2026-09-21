import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TooltipDocComponent } from './tooltip-doc.component';

/**
 * Trang `/tooltip` trưng bày TOOLTIP, không trưng bày nút. Nút chỉ là chỗ để rê
 * chuột vào, nên phải là `ol-button` chuẩn thư viện chứ không phải `<button>`
 * viết tay.
 *
 * Đo ngày 2026-09-15 trước khi sửa: nút tay cao 42px, bo 16px, chữ 16px/400 —
 * lệch `ol-button` (36px, 12px, 14px/500) ở cả bốn trục, dù màu viền và màu chữ
 * trùng khít. Tệ hơn: khối MÃ MẪU cho người đọc chép lại ghi `px-3 py-2` trong
 * khi DOM thật là `px-4 py-2`, nên chép ra được cái nút thứ ba khác cả hai.
 *
 * Ba mục dưới khoá đúng ba thứ đó lại.
 */
describe('TooltipDocComponent — nút kích hoạt dùng ol-button', () => {
  let fixture: ComponentFixture<TooltipDocComponent>;
  let el: HTMLElement;
  let ins: TooltipDocComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TooltipDocComponent],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(TooltipDocComponent);
    el = fixture.nativeElement as HTMLElement;
    ins = fixture.componentInstance;
    fixture.detectChanges();
  });

  /** `olTooltip` là thuộc tính thường, trình duyệt hạ về chữ thường khi đọc DOM. */
  const hasTooltipAttr = (btn: Element) =>
    btn.getAttributeNames().some((a) => a.toLowerCase() === 'oltooltip');

  it('7 nút demo vị trí và độ trễ đều là ol-button mang olTooltip', () => {
    const olb = [...el.querySelectorAll('ol-button')].filter(hasTooltipAttr);
    expect(olb.length).toBe(7);
  });

  it('không còn nút viết tay nào nhại hình dạng ol-button', () => {
    // Đối chứng âm cho mục trên: thay hụt một thẻ thì mục trên vẫn đếm đủ 7
    // (trang còn nhiều nút khác) mà chỗ sót không ai biết.
    //
    // KHÔNG lọc theo "nút thô có olTooltip" — năm nút demo cố ý giữ lại
    // (Hover vào đây, ba nút Theme, nút icon xoá) đều mang olTooltip, đó là
    // thứ chúng đang minh hoạ. Dấu hiệu của nút nhại là bộ class tự dựng
    // viền, bo góc và đệm: lớp border-default-medium nằm ngay trên thẻ button.
    const nhai = [...el.querySelectorAll('button')].filter(
      (b) => !b.closest('ol-button') && b.className.includes('border-default-medium'),
    );
    expect(nhai.map((b) => b.textContent?.trim())).toEqual([]);
  });

  it('mã mẫu positions/delay khớp thẻ thật, không còn class nút viết tay', () => {
    for (const ma of [ins.positionsHtml, ins.delayHtml]) {
      expect(ma).toContain('<ol-button color="secondary" size="sm"');
      expect(ma).not.toContain('border-default-medium');
      expect(ma).not.toContain('<button');
    }
  });

  it('mã TS của hai khối đó khai OlButton trong imports', () => {
    // Angular standalone BỎ QUA thẻ lạ mà không cảnh báo gì — thiếu dòng này
    // thì người chép mã ra được một khoảng trống, build vẫn xanh.
    for (const ts of [ins.positionsTs, ins.delayTs]) {
      expect(ts).toContain('OlButton');
      expect(ts).toContain('imports: [CommonModule, OlTooltipDirective, OlButton]');
    }
  });

  it('ba khối còn lại vẫn giữ nút riêng — không thay máy móc', () => {
    // basic (nền brand), themes (dark/light/brand) và realWorld (nút icon
    // danger) trưng bày chính hình dạng nút đó, thay sang ol-button là đổi thứ
    // đang minh hoạ. Khoá lại để lượt quét sau không "dọn nốt".
    for (const ts of [ins.basicTs, ins.themesTs]) {
      expect(ts).not.toContain('OlButton');
    }
    expect(ins.themesHtml).toContain('<button');
  });
});
