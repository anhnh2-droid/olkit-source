import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';
import { EXPLORE_DEFAULT_ITEMS, ExploreGrid } from './explore-grid';

/**
 * Spec lưới sáu thẻ.
 *
 * Khoá ba thứ:
 *   1. mặc định đúng sáu thẻ, đúng thứ tự Figma — thiếu một thẻ thì lưới 3 cột
 *      hụt một ô, trông như lỗi bố cục chứ không như thiếu dữ liệu
 *   2. ghim đẩy thẻ lên đầu mà KHÔNG đảo thứ tự các thẻ còn lại
 *   3. sắp xếp không sửa mảng của trang cha — `sort` sửa tại chỗ, và với
 *      OnPush thì trang cha không hay biết để vẽ lại
 */
describe('ExploreGrid', () => {
  let fixture: ComponentFixture<ExploreGrid>;
  let el: HTMLElement;

  /**
   * Tiêu đề của từng thẻ theo đúng thứ tự đang hiện trên màn.
   *
   * Neo vào `data-testid` chứ không vào vị trí thẻ `p`: thẻ có BA thẻ `p`
   * (nhãn nhóm, tiêu đề, mô tả) nằm ở hai khối cha khác nhau, nên
   * `p:first-of-type` khớp CẢ nhãn nhóm lẫn tiêu đề — đo lần đầu ra 12 chuỗi
   * cho 6 thẻ, và mọi phép so thứ tự thành vô nghĩa.
   */
  const titles = () =>
    [...el.querySelectorAll('li [data-testid="explore-card-title"]')].map((p) =>
      (p.textContent ?? '').trim(),
    );

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ExploreGrid],
      providers: [provideZonelessChangeDetection(), provideRouter([{ path: '**', children: [] }])],
    }).compileComponents();
    fixture = TestBed.createComponent(ExploreGrid);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  /**
   * ĐỐI CHỨNG DƯƠNG.
   *
   * Đòi thấy đủ sáu ô VÀ đủ sáu tiêu đề khác nhau. Một template hỏng sẽ cho 0
   * ô, và mọi ca so thứ tự bên dưới sẽ so hai mảng rỗng với nhau — xanh giả.
   */
  it('đối chứng dương: mặc định vẽ đủ sáu thẻ, sáu tiêu đề khác nhau', () => {
    expect(el.querySelectorAll('li').length).toBe(6);
    expect(new Set(titles()).size).toBe(6);
  });

  /** Thứ tự mặc định phải khớp Figma node 161:1965. */
  it('thứ tự mặc định khớp Figma', () => {
    expect(titles()).toEqual([
      'Bài tập Nhiệm vụ',
      'Bài giảng tương tác',
      'Luyện theo chuyên đề',
      'Đề thi thử',
      'Khóa học mở rộng',
      'Phòng thí nghiệm',
    ]);
  });

  /**
   * Ghim đẩy lên đầu, phần còn lại GIỮ NGUYÊN thứ tự.
   *
   * Ghim thẻ thứ sáu ("Phòng thí nghiệm") chứ không phải thẻ thứ hai: ghim thẻ
   * gần đầu thì kết quả của một phép sắp ổn định và một phép sắp hỏng có thể
   * trùng nhau, không phân biệt được.
   */
  it('thẻ đã ghim lên đầu, năm thẻ kia giữ nguyên thứ tự', () => {
    fixture.componentRef.setInput('pinnedIds', ['lab']);
    fixture.detectChanges();

    expect(titles()).toEqual([
      'Phòng thí nghiệm',
      'Bài tập Nhiệm vụ',
      'Bài giảng tương tác',
      'Luyện theo chuyên đề',
      'Đề thi thử',
      'Khóa học mở rộng',
    ]);
  });

  /** Ghim hai thẻ thì cả hai lên đầu, vẫn theo thứ tự Figma giữa chúng. */
  it('ghim hai thẻ thì cả hai lên đầu', () => {
    fixture.componentRef.setInput('pinnedIds', ['lab', 'test']);
    fixture.detectChanges();

    expect(titles().slice(0, 2)).toEqual(['Đề thi thử', 'Phòng thí nghiệm']);
  });

  /**
   * Không sửa mảng của trang cha.
   *
   * Chụp bản sao trước, so sau. Nếu `orderedItems` gọi `sort` thẳng trên giá
   * trị `input()` thì mảng hằng `EXPLORE_DEFAULT_ITEMS` bị đảo vĩnh viễn và ca
   * này đỏ — mà trên màn hình thì không thấy gì bất thường.
   */
  it('sắp xếp không đụng mảng truyền vào', () => {
    const before = EXPLORE_DEFAULT_ITEMS.map((i) => i.id);

    fixture.componentRef.setInput('pinnedIds', ['lab']);
    fixture.detectChanges();

    expect(EXPLORE_DEFAULT_ITEMS.map((i) => i.id)).toEqual(before);
    // Đối chứng: lưới ĐÃ thật sự đổi thứ tự, nên phép so trên không xanh suông.
    expect(titles()[0]).toBe('Phòng thí nghiệm');
  });

  /** Trang cha bớt thẻ được — học sinh lẻ không có "Bài tập Nhiệm vụ". */
  it('nhận danh sách rút gọn từ trang cha', () => {
    fixture.componentRef.setInput(
      'items',
      EXPLORE_DEFAULT_ITEMS.filter((i) => i.id !== 'assignment'),
    );
    fixture.detectChanges();

    expect(el.querySelectorAll('li').length).toBe(5);
    expect(titles()).not.toContain('Bài tập Nhiệm vụ');
  });

  /** Sự kiện ghim đi xuyên từ thẻ con lên trang cha. */
  it('chuyển tiếp sự kiện ghim của thẻ con', () => {
    const seen: string[] = [];
    fixture.componentInstance.pinToggle.subscribe((id) => seen.push(id));

    (el.querySelectorAll('li button')[1] as HTMLButtonElement).click();

    expect(seen).toEqual(['learn']);
  });

  /** Nút góc phải là text "Xem hướng dẫn", không dấu "?", không nền nút. */
  it('nút góc phải là text "Xem hướng dẫn", không dấu "?"', () => {
    const button = el.querySelector('.onboarding-guide-button') as HTMLButtonElement;
    expect(button).toBeTruthy();
    expect(button.textContent?.trim()).toBe('Xem hướng dẫn');
    expect(button.querySelector('.onboarding-guide-mark')).toBeNull();
    expect(button.textContent).not.toContain('?');
  });

  /** Bấm "Xem hướng dẫn" phát guideClick cho trang chủ mở pop-up. */
  it('bấm "Xem hướng dẫn" phát guideClick', () => {
    let count = 0;
    fixture.componentInstance.guideClick.subscribe(() => count++);
    (el.querySelector('.onboarding-guide-button') as HTMLButtonElement).click();
    expect(count).toBe(1);
  });

  /** Sáu thẻ là một danh sách thật để trình đọc màn hình báo độ dài. */
  it('sáu thẻ nằm trong một danh sách', () => {
    const list = el.querySelector('ul');
    expect(list).toBeTruthy();
    expect(list?.querySelectorAll('li').length).toBe(6);
  });
});
