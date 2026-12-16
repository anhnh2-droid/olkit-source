import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { OlSelect } from '@edmicro/olkit/select';
import { beforeEach, describe, expect, it } from 'vitest';
import type { TestSubject } from '../../../../../shared/models/subject.types';
import { SubjectList } from './subject-list';

const subject = (id: string, name: string, count: number, isAccess = true): TestSubject => ({
  id,
  name,
  gradeId: '12',
  count,
  order: 0,
  isAccess,
});

/** Ba môn ĐÃ CÓ GÓI + một môn CHƯA CÓ GÓI (`TINTHPT`) — đủ cả hai nhánh vẽ. */
const SUBJECTS: TestSubject[] = [
  subject('TOANTHPT', 'Toán', 12),
  subject('LYTHPT', 'Vật lí', 5),
  subject('KTPLTHPT', 'Giáo dục kinh tế và Pháp luật', 3),
  subject('TINTHPT', 'Tin học', 7, false),
];

/**
 * Cột "MÔN HỌC" — hai hình dạng.
 *
 * `list`: mỗi môn ĐÃ CÓ GÓI là một liên kết thật (Tab tới được, mở tab mới
 * được), tên đầy đủ nằm trong `title` vì `ol-sidebar-item` cắt một dòng.
 * `select`: chọn môn khác thì phát `subjectChange`, chọn lại môn đang mở thì
 * KHÔNG phát.
 *
 * Môn CHƯA CÓ GÓI đi nhánh riêng ở cả hai hình dạng — xem `describe` cuối file.
 */
describe('SubjectList', () => {
  let fixture: ComponentFixture<SubjectList>;

  const el = () => fixture.nativeElement as HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SubjectList],
      providers: [provideRouter([{ path: '**', children: [] }])],
    }).compileComponents();

    fixture = TestBed.createComponent(SubjectList);
    fixture.componentRef.setInput('subjects', SUBJECTS);
    fixture.componentRef.setInput('activeId', 'LYTHPT');
  });

  it('đối chứng dương: dạng list vẽ mỗi môn một dòng, không kèm số đề', () => {
    fixture.detectChanges();

    // 3 môn mở là `ol-sidebar-item`, môn khoá là <button> — cộng lại đủ 4 dòng.
    const items = el().querySelectorAll('nav ol-sidebar-item');
    expect(items.length).toBe(3);
    expect(el().querySelectorAll('nav > *')).toHaveLength(SUBJECTS.length);
    expect(items[0].textContent).toContain('Toán');
    expect(items[0].textContent).not.toContain('12');
    expect(el().querySelector('ol-select')).toBeNull();
  });

  it('mỗi môn đã có gói là liên kết tới trang đề của môn đó', () => {
    fixture.detectChanges();

    const links = Array.from(el().querySelectorAll('nav a')).map((a) => a.getAttribute('href'));
    expect(links).toEqual([
      '/onluyenv4/self-study/tests/TOANTHPT',
      '/onluyenv4/self-study/tests/LYTHPT',
      '/onluyenv4/self-study/tests/KTPLTHPT',
    ]);
  });

  it('chỉ môn trùng activeId được đánh dấu đang mở', () => {
    fixture.detectChanges();

    const links = el().querySelectorAll('nav a');
    expect(links[1].classList.contains('active')).toBe(true);
    expect(links[0].classList.contains('active')).toBe(false);
    expect(links[2].classList.contains('active')).toBe(false);
  });

  it('tên đầy đủ nằm trong title để rê chuột đọc được tên bị cắt', () => {
    fixture.detectChanges();

    const items = el().querySelectorAll('nav ol-sidebar-item');
    expect(items[2].getAttribute('title')).toBe('Giáo dục kinh tế và Pháp luật');
  });

  it('dạng select: nhãn tuỳ chọn chỉ gồm tên môn, không vẽ cột list', () => {
    fixture.componentRef.setInput('layout', 'select');
    fixture.detectChanges();

    expect(el().querySelector('nav')).toBeNull();
    const select = fixture.debugElement.query(By.directive(OlSelect)).componentInstance as OlSelect;
    expect(select.options().map((o) => o.label)).toEqual([
      'Toán',
      'Vật lí',
      'Giáo dục kinh tế và Pháp luật',
      'Tin học',
    ]);
    expect(select.value()).toBe('LYTHPT');
  });

  it('dạng select: chọn môn khác thì phát, chọn lại môn đang mở thì không', () => {
    fixture.componentRef.setInput('layout', 'select');
    fixture.detectChanges();

    const emitted: string[] = [];
    fixture.componentInstance.subjectChange.subscribe((id) => emitted.push(id));

    const select = fixture.debugElement.query(By.directive(OlSelect)).componentInstance as OlSelect;
    // `value` là `model()` — `.set()` phát `valueChange`, đúng đường người dùng chọn.
    select.value.set('LYTHPT');
    select.value.set('TOANTHPT');

    expect(emitted).toEqual(['TOANTHPT']);
  });

  /**
   * Môn CHƯA CÓ GÓI (quyết 2026-12-15, người dùng): tên môn nhạt đi một bậc,
   * ổ khoá ở mép phải, bấm vào thì mở hộp thông báo thay vì đi tới danh sách
   * đề. Ô nền để TRỐNG như mọi dòng khác.
   *
   * Ở đây chỉ khoá được TÊN CLASS và CẤU TRÚC — jsdom không tính CSS nên màu
   * đã dựng, vị trí ổ khoá và việc chữ có thật sự nhạt hơn phải đo bằng
   * Playwright (`e2e/onluyenv4-self-study-tests.spec.ts`).
   */
  describe('môn chưa có gói', () => {
    const lockedRow = () => el().querySelector('nav button') as HTMLButtonElement;

    it('đối chứng dương: môn khoá vẫn đứng đúng chỗ trong cột, không bị giấu', () => {
      fixture.detectChanges();

      const rows = [...el().querySelectorAll('nav > *')];
      expect(rows).toHaveLength(SUBJECTS.length);
      // Đúng vị trí thứ tư — không bị lọc đi, cũng không bị dồn xuống cuối
      // (ở đây nó vốn là môn cuối, nên phép đo thật là: thứ tự không đổi).
      expect(rows[3].textContent).toContain('Tin học');
      expect(rows[3].tagName.toLowerCase()).toBe('button');
    });

    /**
     * Liên kết chết vẫn hiện địa chỉ ở thanh trạng thái và vẫn mở được bằng
     * chuột giữa — tức người học vẫn vào được danh sách đề bằng đường vòng.
     * <button> không có đường vòng nào.
     */
    it('KHÔNG phải liên kết: không có <a>, không có href nào trỏ tới môn khoá', () => {
      fixture.detectChanges();

      expect(lockedRow().querySelector('a')).toBeNull();
      const hrefs = [...el().querySelectorAll('nav a')].map((a) => a.getAttribute('href'));
      expect(hrefs.some((h) => h?.includes('TINTHPT'))).toBe(false);
    });

    it('ổ khoá đứng ở MÉP PHẢI, sau tên môn', () => {
      fixture.detectChanges();

      const children = [...lockedRow().children];
      expect(children).toHaveLength(2);
      expect(children[0].textContent).toContain('Tin học');
      expect(children[1].tagName.toLowerCase()).toBe('ol-icon');
      expect(children[1].getAttribute('name')).toBe('lock');
    });

    /**
     * Tên TRẦN `lock` tra được trong `CORE_ICONS` (ứng viên `lucide_lock`) nên
     * vẽ ngay; tên có tiền tố bộ phải chờ nạp cả gói icon của bộ đó.
     *
     * Đo bằng SVG đã dựng: TestBed ở đây không gắn `registryLoader` nên chỉ
     * `CORE_ICONS` có mặt — có <svg> nghĩa là tên tra được ngay từ bộ lõi.
     */
    it('ổ khoá lấy được từ bộ icon lõi, không chờ nạp thêm bộ nào', () => {
      fixture.detectChanges();

      expect(lockedRow().querySelector('ol-icon[name="lock"] svg')).not.toBeNull();
    });

    /**
     * Icon môn là hình NHIỀU MÀU xuất từ Figma, mỗi môn chỉ có một bản — không
     * có bản xám để đổi sang (quyết 2026-12-15, người dùng). Làm mờ nó thì
     * hình nhoè thành một vệt khó nhận ra môn.
     */
    it('icon môn GIỮ NGUYÊN màu: không mờ, không xám hoá', () => {
      fixture.detectChanges();

      // Icon môn nhận tên qua binding `[name]` nên KHÔNG đọc được bằng
      // `[name="…"]` trong DOM — lấy theo vị trí: icon đầu dòng là icon môn,
      // icon cuối dòng là ổ khoá (ca "ổ khoá đứng ở MÉP PHẢI" đã khoá thứ tự).
      const icons = [...lockedRow().querySelectorAll('ol-icon')];
      expect(icons).toHaveLength(2);
      const icon = icons[0];
      const classes = `${icon.className} ${(icon.parentElement as HTMLElement).className}`;
      expect(classes).not.toMatch(/opacity-/);
      expect(classes).not.toContain('grayscale');
    });

    /**
     * Chữ nhạt một bậc, nhưng vẫn là bậc ĐỌC ĐƯỢC (gray-500) — và ô nền để
     * TRỐNG (quyết 2026-12-15, người dùng): bốn môn khoá nằm liền nhau ở cuối
     * cột nên nền xám gộp chúng thành một mảng đặc, trông như một nhóm riêng.
     */
    it('chữ nhạt một bậc, KHÔNG tô nền và KHÔNG rơi xuống bậc disabled', () => {
      fixture.detectChanges();

      const classes = lockedRow().className;
      expect(classes).toContain('text-body-subtle');
      expect(classes).not.toContain('text-fg-disabled');
      // Không một lớp nền nào — kể cả lớp nền chỉ hiện khi rê chuột.
      expect(classes).not.toMatch(/(^|:)bg-/);
      // Rê chuột thì chữ đậm lại, chứ không đổi sang màu thương hiệu: brand
      // hứa một đường vào không có thật.
      expect(classes).toContain('hover:text-body');
      expect(classes).not.toContain('text-fg-brand');
    });

    /**
     * Ổ khoá `aria-hidden`, chữ nhạt chỉ là màu — trình đọc màn hình không thấy
     * cái nào. Chữ "chưa có gói" phải nằm ngay sau tên môn trong nhãn.
     */
    it('nhãn trợ năng nói "chưa có gói" ngay sau tên môn', () => {
      fixture.detectChanges();

      expect(lockedRow().getAttribute('aria-label')).toBe('Tin học, chưa có gói');
    });

    it('bấm vào thì phát `lockedSubject` kèm cả bản ghi môn', () => {
      fixture.detectChanges();

      const locked: TestSubject[] = [];
      const navigated: string[] = [];
      fixture.componentInstance.lockedSubject.subscribe((s) => locked.push(s));
      fixture.componentInstance.subjectChange.subscribe((id) => navigated.push(id));

      lockedRow().click();
      fixture.detectChanges();

      expect(locked).toHaveLength(1);
      expect(locked[0].id).toBe('TINTHPT');
      expect(locked[0].name).toBe('Tin học');
      expect(navigated).toEqual([]);
    });

    /**
     * `isAccess` vắng mặt (bản ghi API cũ, dữ liệu còn trong cache) phải rơi về
     * phía KHOÁ: đoán sai theo hướng mở thì người học làm được đề của môn chưa
     * trả tiền.
     */
    it('thiếu hẳn trường `isAccess` thì vẫn coi là chưa có gói', () => {
      const missingFlag = { id: 'XTHPT', name: 'Môn lạ', gradeId: '12', count: 1, order: 0 };
      fixture.componentRef.setInput('subjects', [missingFlag as TestSubject]);
      fixture.detectChanges();

      expect(el().querySelector('nav button')).not.toBeNull();
      expect(el().querySelector('nav a')).toBeNull();
    });

    /**
     * Mục khoá ở `ol-select` KHÔNG đặt `disabled`: `OlSelect.selectItem()` bỏ
     * qua hẳn mục disabled nên người học bấm vào mà màn hình đứng im, không có
     * chỗ nào nói vì sao.
     */
    it('dạng select: mục khoá mang ổ khoá và vẫn chọn được (không `disabled`)', () => {
      fixture.componentRef.setInput('layout', 'select');
      fixture.detectChanges();

      const select = fixture.debugElement.query(By.directive(OlSelect))
        .componentInstance as OlSelect;
      const options = select.options();
      expect(options[3].icon).toBe('lock');
      expect(options[3].disabled).toBeFalsy();
      // Môn mở không đeo ổ khoá.
      expect(options[0].icon).toBeUndefined();
    });

    it('dạng select: chọn môn khoá thì phát `lockedSubject`, KHÔNG điều hướng', () => {
      fixture.componentRef.setInput('layout', 'select');
      fixture.detectChanges();

      const locked: TestSubject[] = [];
      const navigated: string[] = [];
      fixture.componentInstance.lockedSubject.subscribe((s) => locked.push(s));
      fixture.componentInstance.subjectChange.subscribe((id) => navigated.push(id));

      const select = fixture.debugElement.query(By.directive(OlSelect))
        .componentInstance as OlSelect;
      select.value.set('TINTHPT');
      fixture.detectChanges();

      expect(locked.map((s) => s.id)).toEqual(['TINTHPT']);
      expect(navigated).toEqual([]);
    });

    /**
     * Ô chọn phải TRỞ LẠI môn đang xem: `[value]="activeId()"` không đổi nên
     * binding không tự đẩy giá trị cũ xuống — thiếu bước này thì ô chọn hiện
     * "Tin học" trong khi màn vẫn đứng ở "Vật lí".
     */
    it('dạng select: ô chọn trở lại môn đang xem sau khi chạm phải môn khoá', () => {
      fixture.componentRef.setInput('layout', 'select');
      fixture.detectChanges();

      const select = fixture.debugElement.query(By.directive(OlSelect))
        .componentInstance as OlSelect;
      select.value.set('TINTHPT');
      fixture.detectChanges();

      expect(select.value()).toBe('LYTHPT');
    });
  });
});
