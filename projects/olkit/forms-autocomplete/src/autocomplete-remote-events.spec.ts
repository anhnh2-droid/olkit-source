import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { OlAutocomplete } from './autocomplete.component';

/**
 * Hai nhóm tính năng học từ `ng-select` 24.1.2 (đọc `.d.ts` tải từ npm), viết
 * lại theo lối olkit — KHÔNG thêm dependency nào.
 *
 * 1. LỌC TỪ XA (`remoteSearch`). Trước đây `ol-autocomplete` chỉ lọc mảng có
 *    sẵn trong bộ nhớ, nên không dùng được với API. Nay bật `remoteSearch` thì
 *    component NGỪNG tự lọc và chỉ phát `search`.
 *
 *    Khác `ng-select` ở chỗ nó nhận một `Subject` để nơi gọi tự nối toán tử
 *    RxJS; ở đây là `output` + `minTermLength` + `debounceMs`, nơi gọi chỉ cần
 *    một hàm bắt sự kiện. Hợp lối signal của olkit và không kéo RxJS vào.
 *
 * 2. BẢY OUTPUT còn thiếu. Trước đây chỉ có `createOption` — nơi dùng không
 *    biết lúc nào danh sách mở/đóng, một thẻ bị gỡ, hay người dùng xoá trắng.
 *    ng-select có 16 output; ở đây lấy 7 cái thật sự dùng tới.
 */
@Component({
  standalone: true,
  imports: [OlAutocomplete],
  template: `
    <ol-autocomplete
      [options]="opts()"
      [multiple]="true"
      [remoteSearch]="remote()"
      [minTermLength]="minLen()"
      [debounceMs]="debounce()"
      (search)="searchTerms.push($event)"
      (opened)="openCount = openCount + 1"
      (closed)="closeCount = closeCount + 1"
      (cleared)="clearCount = clearCount + 1"
      (added)="addedValues.push($event)"
      (removed)="removedValues.push($event)"
      (selectionChange)="selectionChanges.push($event)"
    />
  `,
})
class Host {
  opts = signal<{ label: string; value: string }[]>([
    { label: 'Toán học 12', value: 'toan' },
    { label: 'Vật lý 12', value: 'ly' },
  ]);
  remote = signal(false);
  minLen = signal(0);
  debounce = signal(300);

  searchTerms: string[] = [];
  addedValues: unknown[] = [];
  removedValues: unknown[] = [];
  selectionChanges: unknown[] = [];
  openCount = 0;
  closeCount = 0;
  clearCount = 0;
}

describe('OlAutocomplete — lọc từ xa và các output mới', () => {
  let f: ComponentFixture<Host>;
  let cmp: OlAutocomplete;

  beforeEach(async () => {
    // Repo chạy ZONELESS nên `fakeAsync`/`tick` của Angular KHÔNG dùng được
    // ("zone-testing.js is needed"). Dùng hẹn giờ giả của Vitest thay thế.
    vi.useFakeTimers();
    await TestBed.configureTestingModule({ imports: [Host] }).compileComponents();
    f = TestBed.createComponent(Host);
    f.detectChanges();
    cmp = f.debugElement.children[0].componentInstance as OlAutocomplete;
  });

  afterEach(() => vi.useRealTimers());

  const h = () => f.componentInstance;

  describe('lọc từ xa', () => {
    it('đối chứng dương: TẮT remoteSearch thì vẫn tự lọc như cũ', () => {
      cmp.onSearchChange('vật');
      f.detectChanges();
      expect(cmp.filteredOptions().length).toBe(1);
      expect(cmp.filteredOptions()[0].label).toBe('Vật lý 12');
    });

    /**
     * Điểm mấu chốt: nơi gọi tìm theo MÃ học sinh mà nhãn hiện TÊN. Lọc lại
     * phía client sẽ cắt sạch kết quả hợp lệ mà server vừa trả về.
     */
    it('BẬT remoteSearch thì KHÔNG tự lọc — giữ nguyên options nhận được', () => {
      h().remote.set(true);
      f.detectChanges();
      cmp.onSearchChange('chuỗi không khớp nhãn nào');
      f.detectChanges();
      expect(cmp.filteredOptions().length).toBe(2);
    });

    it('phát `search` sau khi ngừng gõ, gộp nhiều phím thành MỘT lượt', () => {
      h().remote.set(true);
      f.detectChanges();
      for (const t of ['n', 'ng', 'ngu', 'nguy']) cmp.onSearchChange(t);
      expect(h().searchTerms).toEqual([]); // chưa hết thời gian chờ
      vi.advanceTimersByTime(300);
      expect(h().searchTerms).toEqual(['nguy']); // 4 phím -> 1 lượt gọi
    });

    it('debounceMs = 0 thì phát ngay từng phím', () => {
      h().remote.set(true);
      h().debounce.set(0);
      f.detectChanges();
      cmp.onSearchChange('a');
      cmp.onSearchChange('ab');
      expect(h().searchTerms).toEqual(['a', 'ab']);
      vi.advanceTimersByTime(0);
    });

    it('dưới minTermLength thì KHÔNG phát và danh sách để trống', () => {
      h().remote.set(true);
      h().minLen.set(3);
      f.detectChanges();
      cmp.onSearchChange('ab');
      vi.advanceTimersByTime(300);
      expect(h().searchTerms).toEqual([]);
      expect(cmp.waitingForTerm()).toBe(true);
      expect(cmp.filteredOptions().length).toBe(0);

      cmp.onSearchChange('abc');
      vi.advanceTimersByTime(300);
      expect(h().searchTerms).toEqual(['abc']);
      expect(cmp.waitingForTerm()).toBe(false);
    });

    /**
     * Gõ xong rồi rời trang: hẹn giờ còn treo phải bị GỠ, không để nó chạy
     * trên một component đã chết.
     *
     * Đếm HẸN GIỜ CÒN TREO chứ không kiểm "có phát hay không" — bản đầu của
     * test này kiểm `tuKhoa` rỗng, và đối chứng âm cho thấy nó VẪN XANH khi
     * gỡ hẳn phần dọn dẹp: `emit` trên một `output` đã huỷ thì Angular tự
     * nuốt, chẳng tới được host. Test đó không khoá được gì.
     *
     * Đo thật (probe riêng): `destroy()` đưa số hẹn giờ treo từ 3 xuống 2 —
     * đúng một cái của component này.
     */
    it('huỷ component thì GỠ hẹn giờ đang chờ', () => {
      h().remote.set(true);
      f.detectChanges();
      cmp.onSearchChange('abc');

      const timersBefore = vi.getTimerCount();
      f.destroy();
      const timersAfter = vi.getTimerCount();

      expect(timersAfter).toBe(timersBefore - 1);
      vi.advanceTimersByTime(300);
      expect(h().searchTerms).toEqual([]);
    });
  });

  describe('các output mới', () => {
    it('opened/closed phát đúng một lần mỗi lần ĐỔI trạng thái', () => {
      cmp.onInputFocus();
      f.detectChanges();
      expect(h().openCount).toBe(1);

      // set lại CÙNG giá trị không được phát thêm
      cmp.isOpen.set(true);
      f.detectChanges();
      expect(h().openCount).toBe(1);

      cmp.isOpen.set(false);
      f.detectChanges();
      expect(h().closeCount).toBe(1);
    });

    it('chọn một mục phát added + selectionChange', () => {
      cmp.selectOption(h().opts()[0]);
      f.detectChanges();
      expect(h().addedValues).toEqual(['toan']);
      expect(h().selectionChanges).toEqual([['toan']]);
      expect(h().removedValues).toEqual([]);
    });

    /** Bấm lại mục ĐÃ chọn là GỠ — không phải thêm lần nữa. */
    it('bấm lại mục đã chọn phát removed, không phát added', () => {
      cmp.selectOption(h().opts()[0]);
      f.detectChanges();
      h().addedValues = [];
      cmp.selectOption(h().opts()[0]);
      f.detectChanges();
      expect(h().removedValues).toEqual(['toan']);
      expect(h().addedValues).toEqual([]);
    });

    it('gỡ thẻ phát removed + selectionChange', () => {
      cmp.selectOption(h().opts()[0]);
      cmp.selectOption(h().opts()[1]);
      f.detectChanges();
      h().removedValues = [];
      h().selectionChanges = [];

      cmp.removeTag('toan', new MouseEvent('click'));
      f.detectChanges();
      expect(h().removedValues).toEqual(['toan']);
      expect(h().selectionChanges).toEqual([['ly']]);
    });

    it('xoá trắng phát cleared + selectionChange', () => {
      cmp.selectOption(h().opts()[0]);
      f.detectChanges();
      h().selectionChanges = [];

      cmp.clearAll(new MouseEvent('click'));
      f.detectChanges();
      expect(h().clearCount).toBe(1);
      expect(h().selectionChanges).toEqual([[]]);
    });
  });
});
