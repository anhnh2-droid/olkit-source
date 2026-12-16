import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { SubjectLockedModal } from './subject-locked-modal';

/**
 * `isOpen` là `model()` — bọc trong host giữ signal hai chiều, đúng cách
 * `tests.ts` dùng (ở đó là `[isOpen]` + `(isOpenChange)`, cùng một `model`).
 */
@Component({
  standalone: true,
  imports: [SubjectLockedModal],
  template: `
    <app-subject-locked-modal
      [(isOpen)]="open"
      [subjectName]="name()"
      (viewPackages)="views = views + 1"
    />
  `,
})
class Host {
  readonly open = signal(false);
  readonly name = signal('Tin học');
  views = 0;
}

describe('SubjectLockedModal', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;
  let el: HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [Host],
      providers: [provideZonelessChangeDetection()],
    });
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    el = fixture.nativeElement;
    fixture.detectChanges();
  });

  function open() {
    host.open.set(true);
    fixture.detectChanges();
  }

  const button = (label: string) =>
    [...el.querySelectorAll('button')].find((b) =>
      b.textContent?.includes(label),
    ) as HTMLButtonElement;

  it('mặc định đóng: không dựng hộp thoại nào', () => {
    expect(el.querySelector('[role="dialog"]')).toBeNull();
    expect(el.textContent).not.toContain('Môn học chưa được mở');
  });

  it('đối chứng dương: tiêu đề + tên môn + hai nút', () => {
    open();
    expect(el.querySelector('[role="dialog"]')).not.toBeNull();
    expect(el.textContent).toContain('Môn học chưa được mở');
    expect(el.textContent).toContain('Tin học');
    expect(button('Đóng')).toBeDefined();
    expect(button('Xem gói học tập')).toBeDefined();
  });

  /**
   * Hộp này nói về ĐỀ KIỂM TRA, không phải bài giảng — đó là chỗ nó khác
   * `app-course-locked-modal` của màn Bài giảng. Nhầm câu chữ thì người học
   * tưởng mình đang bị chặn ở màn khác.
   */
  it('lời hộp nói về đề kiểm tra, không nói về bài giảng', () => {
    open();
    expect(el.textContent).toContain('đề');
    expect(el.textContent).not.toContain('bài giảng');
    expect(el.textContent).not.toContain('vào học');
  });

  /**
   * Tiêu đề giữ nguyên cho mọi môn: tên dài nhất của màn ("Giáo dục quốc
   * phòng và an ninh") làm tiêu đề hộp `sm` (448px) tràn hai dòng và đẩy dòng
   * quan trọng nhất xuống dưới nếp gấp.
   */
  it('tên môn nằm ở phần thân, KHÔNG nhét vào tiêu đề', () => {
    host.name.set('Giáo dục quốc phòng và an ninh');
    open();
    const heading = el.querySelector('h3') as HTMLElement;
    expect(heading.textContent?.trim()).toBe('Môn học chưa được mở');
    expect(el.textContent).toContain('Giáo dục quốc phòng và an ninh');
  });

  it('không có tên môn thì nói chung chung, không in ra chỗ trống', () => {
    host.name.set('');
    open();
    expect(el.textContent).toContain('Môn học này');
    expect(el.textContent).not.toContain('""');
  });

  /**
   * Tên TRẦN `lock` tra được trong `CORE_ICONS` (ứng viên `lucide_lock`); tên
   * có tiền tố bộ phải chờ nạp cả gói icon của bộ đó rồi mới vẽ.
   *
   * Đo bằng SVG đã dựng chứ không bằng thuộc tính `name`: TestBed ở đây không
   * gắn `registryLoader` nên chỉ `CORE_ICONS` có mặt — có <svg> nghĩa là tên
   * tra được ngay từ bộ lõi.
   */
  it('ổ khoá ở phần đầu lấy được từ bộ icon lõi, không chờ nạp thêm bộ nào', () => {
    open();
    expect(el.querySelector('ol-modal')?.getAttribute('icon')).toBe('lock');
    expect(el.querySelector('ol-icon-shape ol-icon svg')).not.toBeNull();
  });

  /**
   * Hộp THÔNG BÁO chứ không báo lỗi: màu đỏ đọc như "bạn vừa làm hỏng cái
   * gì", mà người học chỉ đang chạm vào một môn chưa mua.
   */
  it('ổ khoá màu vàng, KHÔNG phải đỏ cảnh báo', () => {
    open();
    expect(el.querySelector('ol-modal')?.getAttribute('iconcolor')).toBe('yellow');
  });

  it('nút Đóng chỉ đóng hộp, không phát `viewPackages`', () => {
    open();
    button('Đóng').click();
    fixture.detectChanges();
    expect(host.open()).toBe(false);
    expect(host.views).toBe(0);
  });

  /**
   * Hộp KHÔNG tự đóng khi bấm "Xem gói học tập": màn ngoài còn phải xoá môn
   * đang giữ trước khi điều hướng, nên việc đóng để một chỗ lo (xem `Tests`).
   */
  it('nút "Xem gói học tập" phát `viewPackages` và để màn ngoài lo việc đóng', () => {
    open();
    button('Xem gói học tập').click();
    fixture.detectChanges();
    expect(host.views).toBe(1);
  });
});
