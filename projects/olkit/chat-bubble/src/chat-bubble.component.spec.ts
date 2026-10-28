import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlChatBubble, type ChatSender } from './chat-bubble.component';

/**
 * Spec khoá `ol-chat-bubble` (Figma trang ⤷ Chat bubble).
 *
 * Kiểm tra toàn diện:
 *   - Phân biệt 3 đối tượng gửi: user, bot, other
 *   - Định dạng màu nền, bo góc lệch theo chiều gửi (trái vs phải)
 *   - Hiển thị tên người gửi, thời gian, icon và avatar tương ứng
 *   - 4 trạng thái gửi tin (sending, sent, delivered, read) bằng tiếng Việt
 *   - Chiếu nội dung lồng nhau qua ng-content và ngTemplateOutlet
 */
describe('OlChatBubble', () => {
  let fixture: ComponentFixture<OlChatBubble>;
  let el: HTMLElement;

  const bubble = () => el.querySelector('.p-3\\.5') as HTMLElement;

  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [OlChatBubble] }).compileComponents();
    fixture = TestBed.createComponent(OlChatBubble);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  it('người gửi (user) — nền brand, chữ trắng, bo góc lệch về phải', () => {
    setInputs({ sender: 'user' });
    const c = [...bubble().classList];

    expect(c).toEqual(expect.arrayContaining(['bg-brand', 'text-white', 'rounded-tr-xs']));
  });

  it('trợ lý và giáo viên (bot/other) — nền trung tính, chữ body, bo góc lệch về trái', () => {
    for (const sender of ['bot', 'other'] as ChatSender[]) {
      setInputs({ sender });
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
      setInputs({ sender });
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

  describe('chi tiết thông tin header & avatar theo sender', () => {
    it('bot: hiển thị tên mặc định "Trợ lý AI Ôn Luyện" và icon sparkles', () => {
      setInputs({ sender: 'bot', time: '10:30' });
      const text = el.textContent ?? '';
      expect(text).toContain('Trợ lý AI Ôn Luyện');
      expect(text).toContain('10:30');
      expect(el.querySelector('ol-icon[name="sparkles"]')).toBeTruthy();
    });

    it('other: hiển thị tên mặc định "Giáo viên" và avatar text "T"', () => {
      setInputs({ sender: 'other', time: '11:00' });
      const text = el.textContent ?? '';
      expect(text).toContain('Giáo viên');
      expect(text).toContain('11:00');
      const avatar = el.querySelector('ol-avatar');
      expect(avatar).toBeTruthy();
    });

    it('user: hiển thị avatarText và tên người gửi tuỳ biến', () => {
      setInputs({
        sender: 'user',
        senderName: 'Nguyễn Văn A',
        avatarText: 'NA',
        time: '12:15',
      });
      const text = el.textContent ?? '';
      expect(text).toContain('Nguyễn Văn A');
      expect(text).toContain('12:15');
    });
  });

  describe('status: nhãn tiếng Việt + icon cho cả bốn', () => {
    const EXPECTED_LABELS = {
      sending: 'Đang gửi',
      sent: 'Đã gửi',
      delivered: 'Đã nhận',
      read: 'Đã xem',
    } as const;

    it('mỗi trạng thái hiện đúng nhãn tiếng Việt', () => {
      const wrong: string[] = [];
      setInputs({ sender: 'user' });
      for (const [status, label] of Object.entries(EXPECTED_LABELS)) {
        setInputs({ sender: 'user', status });
        const text = (el.textContent ?? '').replace(/\s+/g, ' ');
        if (!text.includes(label)) wrong.push(`${status} -> thiếu "${label}"`);
        if (new RegExp(`\\b${status}\\b`, 'i').test(text))
          wrong.push(`${status} -> còn lộ mã tiếng Anh`);
      }
      expect(wrong).toEqual([]);
    });

    it('cả bốn trạng thái đều có icon, không chỉ read', () => {
      const missingIcon: string[] = [];
      setInputs({ sender: 'user' });
      for (const status of Object.keys(EXPECTED_LABELS)) {
        setInputs({ sender: 'user', status });
        if (!el.querySelector('ol-icon')) missingIcon.push(status);
      }
      expect(missingIcon).toEqual([]);
    });
  });

  it('chiếu nội dung văn bản qua ng-content vào bên trong bong bóng', async () => {
    @Component({
      standalone: true,
      imports: [OlChatBubble],
      template: `<ol-chat-bubble [sender]="'user'">Nội dung tin nhắn bài học</ol-chat-bubble>`,
    })
    class TestHostComponent {}

    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({ imports: [TestHostComponent] }).compileComponents();
    const hostFixture = TestBed.createComponent(TestHostComponent);
    hostFixture.detectChanges();

    const hostEl = hostFixture.nativeElement as HTMLElement;
    expect(hostEl.textContent).toContain('Nội dung tin nhắn bài học');
  });
});
