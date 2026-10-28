import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { OlModal } from './modal.component';

/**
 * `showClose` TÁCH khỏi `dismissible`.
 *
 * Trước 2026-09-24 một input gánh BỐN việc: hiện nút X, đóng bằng Escape,
 * đóng khi bấm nền mờ, và quyết định có dựng phần đầu. Nên
 * `[dismissible]="false"` — vốn chỉ để chặn bấm-ra-ngoài — kéo theo MẤT nút X,
 * và người dùng phải tự lắp `ol-modal-header` để lấy lại nút, tức khai lại cả
 * tiêu đề vốn đã truyền qua `title`.
 *
 * Đo trước khi sửa: `[dismissible]="false"` + `title="Xác nhận xoá"` cho
 * header CÓ, tiêu đề CÓ, nút X MẤT.
 */
@Component({
  standalone: true,
  imports: [OlModal],
  template: `<ol-modal
    [isOpen]="true"
    [title]="title()"
    [dismissible]="dismissible()"
    [showClose]="showClose()"
    >Nội dung</ol-modal
  >`,
})
class Host {
  readonly title = signal('Xác nhận xoá');
  readonly dismissible = signal(true);
  readonly showClose = signal(true);
}

describe('OlModal — showClose tách khỏi dismissible', () => {
  let f: ReturnType<typeof TestBed.createComponent<Host>>;

  beforeEach(() => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ imports: [Host] });
    f = TestBed.createComponent(Host);
    f.detectChanges();
  });

  const el = () => f.nativeElement as HTMLElement;
  const closeBtn = () => el().querySelector('[aria-label="Đóng hộp thoại"]');
  const headingText = () => el().querySelector('h3')?.textContent?.trim();

  it('mặc định — có tiêu đề và nút X', () => {
    expect({ headingText: headingText(), hasCloseBtn: !!closeBtn() }).toEqual({
      headingText: 'Xác nhận xoá',
      hasCloseBtn: true,
    });
  });

  it('[dismissible]="false" — VẪN giữ nút X và tiêu đề', () => {
    f.componentInstance.dismissible.set(false);
    f.detectChanges();
    expect({ headingText: headingText(), hasCloseBtn: !!closeBtn() }).toEqual({
      headingText: 'Xác nhận xoá',
      hasCloseBtn: true,
    });
  });

  it('[showClose]="false" — giấu nút X nhưng giữ tiêu đề', () => {
    f.componentInstance.showClose.set(false);
    f.detectChanges();
    expect({ headingText: headingText(), hasCloseBtn: !!closeBtn() }).toEqual({
      headingText: 'Xác nhận xoá',
      hasCloseBtn: false,
    });
  });

  it('dismissible=false + showClose=false — không lối thoát mặc định nào', () => {
    f.componentInstance.dismissible.set(false);
    f.componentInstance.showClose.set(false);
    f.detectChanges();
    expect({ headingText: headingText(), hasCloseBtn: !!closeBtn() }).toEqual({
      headingText: 'Xác nhận xoá',
      hasCloseBtn: false,
    });
  });

  /**
   * Không tiêu đề, không nút X thì đừng dựng khung đầu rỗng — nó ăn 12px đệm
   * và đẩy nội dung xuống.
   */
  it('không title + showClose=false — không dựng phần đầu', () => {
    f.componentInstance.title.set('');
    f.componentInstance.showClose.set(false);
    f.detectChanges();
    expect({ hasHeading: !!el().querySelector('h3'), hasCloseBtn: !!closeBtn() }).toEqual({
      hasHeading: false,
      hasCloseBtn: false,
    });
  });

  /**
   * ĐỐI CHỨNG cho chiều ngược: `dismissible` KHÔNG còn ảnh hưởng nút X nữa.
   * Thiếu ca này thì một bản vá nối lại hai input vẫn làm mọi ca trên xanh.
   */
  it('dismissible bật/tắt — nút X không đổi theo', () => {
    for (const d of [true, false]) {
      f.componentInstance.dismissible.set(d);
      f.detectChanges();
      expect({ dismissible: d, hasCloseBtn: !!closeBtn() }).toEqual({
        dismissible: d,
        hasCloseBtn: true,
      });
    }
  });
});
