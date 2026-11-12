import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { PageHeader } from './page-header';

/** Vỏ thử slot: `[breadcrumb]`, `[badge]` và `[actions]` phải rơi đúng chỗ. */
@Component({
  standalone: true,
  imports: [PageHeader],
  template: `
    <app-page-header title="Lớp học số" description="Các lớp bạn đang tham gia">
      <nav breadcrumb class="crumb">Trang chủ / Lớp học</nav>
      <span badge class="beta">BETA</span>
      <button actions class="join">Tham gia lớp</button>
    </app-page-header>
  `,
})
class HostComponent {}

/**
 * Đầu trang dùng chung.
 *
 * Khoá ba điều: tiêu đề là `<h1>` (mỗi màn đúng một), mô tả rỗng thì KHÔNG để
 * lại thẻ `<p>` trống ăn khoảng cách, và ba slot chiếu đúng vị trí.
 */
describe('PageHeader', () => {
  let fixture: ComponentFixture<PageHeader>;

  const el = () => fixture.nativeElement as HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PageHeader, HostComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(PageHeader);
  });

  it('đối chứng dương: tiêu đề vẽ thành h1', () => {
    fixture.componentRef.setInput('title', 'Lớp học số');
    fixture.detectChanges();

    const heading = el().querySelector('h1');
    expect(heading).toBeTruthy();
    expect(heading!.textContent?.trim()).toBe('Lớp học số');
  });

  it('có mô tả thì vẽ dòng mô tả', () => {
    fixture.componentRef.setInput('title', 'Lớp học số');
    fixture.componentRef.setInput('description', 'Các lớp bạn đang tham gia');
    fixture.detectChanges();

    const description = el().querySelector('p');
    expect(description).toBeTruthy();
    expect(description!.textContent?.trim()).toBe('Các lớp bạn đang tham gia');
  });

  it('mô tả rỗng thì không để lại thẻ p trống', () => {
    fixture.componentRef.setInput('title', 'Lớp học số');
    fixture.detectChanges();

    expect(el().querySelector('p')).toBeNull();
  });

  it('đổi tiêu đề sau khi dựng thì chữ đổi theo', () => {
    fixture.componentRef.setInput('title', 'Lớp học số');
    fixture.detectChanges();
    fixture.componentRef.setInput('title', 'Bài tập');
    fixture.detectChanges();

    expect(el().querySelector('h1')!.textContent?.trim()).toBe('Bài tập');
  });

  /**
   * Nhãn trạng thái màn ("BETA") đứng BÊN TRÁI tiêu đề, cùng một hàng — không
   * phải trên nó như breadcrumb, cũng không sang hộp nút bên phải.
   */
  it('slot badge đứng trước tiêu đề và CÙNG hàng với tiêu đề', () => {
    fixture.destroy();
    const hostFixture = TestBed.createComponent(HostComponent);
    hostFixture.detectChanges();
    const root = hostFixture.nativeElement as HTMLElement;

    const beta = root.querySelector('.beta')!;
    const heading = root.querySelector('h1')!;

    expect(beta).toBeTruthy();
    expect(beta.compareDocumentPosition(heading) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    // Cùng cha, tức cùng một hàng ngang — không bị đẩy xuống dòng riêng
    expect(beta.parentElement).toBe(heading.parentElement);
  });

  /**
   * Không chiếu gì vào `[badge]` thì hàng tiêu đề KHÔNG được đội thêm phần tử
   * rỗng: `gap-2` sẽ chừa khoảng trống bên trái tiêu đề ở mọi màn còn lại.
   */
  it('màn không có nhãn thì hàng tiêu đề chỉ có đúng h1', () => {
    fixture.componentRef.setInput('title', 'Lớp học số');
    fixture.detectChanges();

    const heading = el().querySelector('h1')!;

    expect(heading.parentElement!.children).toHaveLength(1);
  });

  it('slot breadcrumb nằm trên tiêu đề, slot actions nằm ngoài khối tiêu đề', () => {
    // Huỷ fixture dựng sẵn ở `beforeEach`: nó chưa có `title` (input bắt buộc),
    // và ở chế độ zoneless lần kiểm của host kéo cả nó vào → NG0950.
    fixture.destroy();
    const hostFixture = TestBed.createComponent(HostComponent);
    hostFixture.detectChanges();
    const root = hostFixture.nativeElement as HTMLElement;

    const crumb = root.querySelector('.crumb')!;
    const heading = root.querySelector('h1')!;
    const join = root.querySelector('.join')!;

    expect(crumb).toBeTruthy();
    expect(join).toBeTruthy();
    // Breadcrumb đứng TRƯỚC tiêu đề trong thứ tự tài liệu.
    expect(crumb.compareDocumentPosition(heading) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    // Hàng nút là hộp không co, tách khỏi khối chứa tiêu đề.
    expect(join.parentElement!.className).toContain('shrink-0');
    expect(join.parentElement!.contains(heading)).toBe(false);
  });
});
