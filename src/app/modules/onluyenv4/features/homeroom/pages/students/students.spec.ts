import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter, type Params } from '@angular/router';
import { of } from 'rxjs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { homeroomStudents } from '../../../../core/data/homeroom-builder';
import { NotifyService } from '../../../../core/services/notify.service';
import { Students } from './students';

/**
 * Tab Danh sách học sinh — dữ liệu thật từ `homeroom-builder` (6A1 có 37 học
 * sinh, 12-CP có 12), lớp đọc từ `?class=`.
 *
 * Khoá: 10 dòng một trang và STT nối tiếp qua trang, tìm theo tài khoản HOẶC
 * tên không dấu, mật khẩu che mặc định, sao chép gọi clipboard + báo, đổi mật
 * khẩu mở popup và mật khẩu mới đè mật khẩu mẫu.
 */
describe('Students', () => {
  let fixture: ComponentFixture<Students>;
  let component: Students;
  let el: HTMLElement;
  let notify: { success: ReturnType<typeof vi.fn>; error: ReturnType<typeof vi.fn> };

  const AN = homeroomStudents('6A1')[0];

  async function setup(queryParams: Params = {}) {
    const paramMap = convertToParamMap(queryParams);
    notify = { success: vi.fn(), error: vi.fn() };
    TestBed.configureTestingModule({
      imports: [Students],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([{ path: '**', children: [] }]),
        {
          provide: ActivatedRoute,
          useValue: { queryParamMap: of(paramMap), snapshot: { queryParamMap: paramMap } },
        },
        { provide: NotifyService, useValue: { ...notify, info: vi.fn(), warning: vi.fn() } },
      ],
    });
    fixture = TestBed.createComponent(Students);
    component = fixture.componentInstance;
    el = fixture.nativeElement;
    fixture.detectChanges();
    // `ngModel` trong `ol-input` ghi giá trị đầu bằng microtask — chờ xong rồi mới gõ.
    await fixture.whenStable();
  }

  afterEach(() => {
    document.querySelector('.ol-overlay-container')?.remove();
  });

  const rows = () => [...el.querySelectorAll<HTMLTableRowElement>('tbody tr')];
  const sttOf = (row: HTMLTableRowElement) => row.querySelector('td')?.textContent?.trim();
  const byLabel = (label: string) =>
    el.querySelector(`button[aria-label="${label}"]`) as HTMLButtonElement;

  function search(text: string) {
    const input = el.querySelector(
      'input[aria-label="Tìm theo tài khoản học sinh"]',
    ) as HTMLInputElement;
    input.value = text;
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  }

  it('đối chứng dương: lớp mặc định 6A1, trang 1 có 10 dòng, STT 1–10, dòng đầu là Nguyễn Văn An', async () => {
    await setup();

    expect(component.classId()).toBe('6A1');
    expect(component.filtered()).toHaveLength(37);
    expect(rows()).toHaveLength(10);
    expect(rows().map(sttOf)).toEqual(['1', '2', '3', '4', '5', '6', '7', '8', '9', '10']);
    expect(rows()[0].textContent).toContain('Nguyễn Văn An');
    expect(rows()[0].textContent).toContain('nguyenvanan.6a1@onluyen.vn');
    expect(el.querySelector('ol-pagination')).toBeTruthy();
  });

  it('lớp lấy từ ?class=12-CP: 12 học sinh, trang 2 có 2 dòng với STT nối tiếp 11–12', async () => {
    await setup({ class: '12-CP' });

    expect(component.classId()).toBe('12-CP');
    expect(component.filtered()).toHaveLength(12);
    expect(rows()).toHaveLength(10);

    component.page.set(2);
    fixture.detectChanges();

    expect(rows().map(sttOf)).toEqual(['11', '12']);
    expect(rows()[0].textContent).toContain('Lý Thị Mai');
    expect(rows()[1].textContent).toContain('Đặng Quốc Bảo');
  });

  it('tìm không dấu theo tên hoặc tài khoản; từ khoá không khớp thì hiện trạng thái rỗng', async () => {
    await setup();

    search('giang');
    expect(rows()).toHaveLength(1);
    expect(rows()[0].textContent).toContain('Đặng Minh Giang');

    search('Đặng Minh');
    expect(rows()).toHaveLength(1);
    expect(rows()[0].textContent).toContain('Đặng Minh Giang');

    search('nguyenvanan.6a1');
    expect(rows()).toHaveLength(1);
    expect(rows()[0].textContent).toContain('Nguyễn Văn An');

    search('khongcoai');
    expect(el.querySelector('table')).toBeNull();
    expect(el.querySelector('app-page-state')?.textContent).toContain('Không có học sinh khớp');
  });

  it('không hiện mật khẩu; có cột "Đăng nhập gần nhất" ở bảng và ở thẻ', async () => {
    await setup();

    expect(el.querySelector('thead')?.textContent).toContain('Đăng nhập gần nhất');
    expect(el.querySelector('thead')?.textContent).not.toContain('Mật khẩu');
    expect(el.textContent).not.toContain('••••••••');
    expect(el.querySelector('[aria-label*="mật khẩu của"]')).toBeNull();

    const card = el.querySelector('ul[aria-label="Danh sách học sinh"] li')!;
    expect(card.textContent).toContain('Đăng nhập gần nhất');
    expect(card.textContent).not.toContain('Mật khẩu');
  });

  it('ô đăng nhập gần nhất khớp dữ liệu từng em; em chưa đăng nhập ghi "Chưa đăng nhập"', async () => {
    await setup();

    const cells = rows().map((r) => r.querySelectorAll('td')[4].textContent!.trim());
    rows().forEach((_, i) => {
      const s = component.rows()[i];
      expect(cells[i]).toBe(component.lastLogin(s));
    });
    expect(component.lastLogin({ ...AN, lastLoginMinutesAgo: null })).toBe('Chưa đăng nhập');
    expect(component.lastLogin({ ...AN, lastLoginMinutesAgo: 7 })).toBe('7 phút trước');
  });

  it('nút sao chép ghi tài khoản vào clipboard rồi báo thành công', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
    await setup();

    byLabel(`Sao chép tài khoản ${AN.account}`).click();

    expect(writeText).toHaveBeenCalledWith(AN.account);
    await vi.waitFor(() =>
      expect(notify.success).toHaveBeenCalledWith(`Đã sao chép tài khoản: ${AN.account}`),
    );
    expect(notify.error).not.toHaveBeenCalled();
  });

  it('bấm "Đổi mật khẩu" mở popup cho đúng học sinh; cập nhật xong thì báo thành công', async () => {
    await setup();
    expect(component.modalOpen()).toBe(false);

    const change = [...rows()[0].querySelectorAll('button')].find((b) =>
      b.textContent?.includes('Đổi mật khẩu'),
    ) as HTMLButtonElement;
    change.click();
    fixture.detectChanges();

    expect(component.modalOpen()).toBe(true);
    expect(component.editing()?.id).toBe(AN.id);
    expect(el.querySelector('[role="dialog"]')?.textContent).toContain('Học sinh Nguyễn Văn An');

    component.onPasswordChanged();

    expect(notify.success).toHaveBeenCalledWith('Đã đổi mật khẩu cho Nguyễn Văn An.');
  });
});
