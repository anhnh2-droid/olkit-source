import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlChatBubble, type ChatSender } from './chat-bubble.component';

/**
 * Spec khoá `ol-chat-bubble` (Figma trang ⤷ Chat bubble).
 *
 * Đã đo trên DOM: bóng người gửi nền #2B4182 (bg-brand) chữ trắng; bóng trợ lý
 * và giáo viên nền #F3F4F6 (bg-neutral-tertiary) chữ #4A5565.
 *
 * ĐÃ HẾT LỆCH. Trước đây Figma bind CẢ HAI hướng vào `bg-neutral-tertiary`,
 * tức không phân biệt ai gửi. Đã sửa trên Figma (component set #1149:35687,
 * variant `Orientation=Right, Clean=False`): khung bóng sang
 * `colors/background/bg-brand`, bốn text node bên trong sang
 * `colors/text/text-white` — đổi nền mà không đổi chữ thì mất tương phản.
 * Hai variant `Clean=True` không có nền nên giữ nguyên.
 */
describe('OlChatBubble', () => {
  let fixture: ComponentFixture<OlChatBubble>;
  let el: HTMLElement;

  // Neo theo `p-3.5` — lớp riêng của bong bóng. Neo theo `rounded-md` thì ở
  // nhánh `bot` sẽ bắt nhầm ảnh đại diện đứng trước, vì nó cũng bo 12px.
  const bubble = () => el.querySelector('.p-3\\.5') as HTMLElement;

  const setInputs = (sender: ChatSender) => {
    fixture.componentRef.setInput('sender', sender);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [OlChatBubble] }).compileComponents();
    fixture = TestBed.createComponent(OlChatBubble);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  it('người gửi — nền brand, chữ trắng, bo góc lệch về phải', () => {
    setInputs('user');
    const c = [...bubble().classList];

    expect(c).toEqual(expect.arrayContaining(['bg-brand', 'text-white', 'rounded-tr-xs']));
  });

  it('trợ lý và giáo viên — nền trung tính, chữ body, bo góc lệch về trái', () => {
    for (const sender of ['bot', 'other'] as ChatSender[]) {
      setInputs(sender);
      const c = [...bubble().classList];
      expect({
        sender,
        hasBg: c.includes('bg-neutral-tertiary'),
        text: c.includes('text-body'),
      }).toEqual({ sender, hasBg: true, text: true });
      expect({ sender, leTrai: c.includes('rounded-tl-xs') }).toEqual({ sender, leTrai: true });
    }
  });

  it('không hướng nào còn tên màu thô', () => {
    for (const sender of ['user', 'bot', 'other'] as ChatSender[]) {
      setInputs(sender);
      const rawColors = [...el.querySelectorAll('*')]
        .flatMap((n) => [...n.classList])
        .filter((c) =>
          /^(?:(?:dark|hover|focus):)*(?:bg|text|border)-(?:gray|red|green|yellow|blue|slate|amber|purple|indigo)-\d{2,3}$/.test(
            c,
          ),
        );
      expect({ sender, mauTho: [...new Set(rawColors)] }).toEqual({ sender, mauTho: [] });
    }
  });
  /**
   * Bốn trạng thái gửi phải có nhãn TIẾNG VIỆT và icon riêng.
   *
   * Trước đây template chỉ có nhánh `@if (status() === 'read')` cho icon, còn
   * nhãn in thẳng mã qua `{{ status() }}` + `capitalize` — giữa một trang tiếng
   * Việt thì hiện ra "Sending", "Sent", "Delivered".
   *
   * Figma #1149:35687 khai `Status` là **TEXT property** (chuỗi tự do), không
   * phải variant, nên không có nguồn chuẩn cho nhãn; bốn giá trị này là vòng
   * đời có thật của một tin nhắn nên giữ union và đặt nhãn trong mã.
   */
  describe('status: nhãn tiếng Việt + icon cho cả bốn', () => {
    const EXPECTED_LABELS = {
      sending: 'Đang gửi',
      sent: 'Đã gửi',
      delivered: 'Đã nhận',
      read: 'Đã xem',
    } as const;

    it('mỗi trạng thái hiện đúng nhãn tiếng Việt', () => {
      const wrong: string[] = [];
      // Khối trạng thái chỉ render ở nhánh người gửi (`sender='user'`).
      fixture.componentRef.setInput('sender', 'user');
      for (const [status, label] of Object.entries(EXPECTED_LABELS)) {
        fixture.componentRef.setInput('status', status);
        fixture.detectChanges();
        const text = (el.textContent ?? '').replace(/\s+/g, ' ');
        if (!text.includes(label)) wrong.push(`${status} -> thiếu "${label}"`);
        // và KHÔNG được lộ mã tiếng Anh ra giao diện
        if (new RegExp(`\\b${status}\\b`, 'i').test(text))
          wrong.push(`${status} -> còn lộ mã tiếng Anh`);
      }
      expect(wrong).toEqual([]);
    });

    it('cả bốn trạng thái đều có icon, không chỉ read', () => {
      const missingIcon: string[] = [];
      fixture.componentRef.setInput('sender', 'user');
      for (const status of Object.keys(EXPECTED_LABELS)) {
        fixture.componentRef.setInput('status', status);
        fixture.detectChanges();
        if (!el.querySelector('ol-icon')) missingIcon.push(status);
      }
      expect(missingIcon).toEqual([]);
    });
  });
});
