import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { OlChatBubble, type ChatSender } from '../chat-bubble/chat-bubble.component';
import { OlSidebarItem } from '../sidebar/sidebar-item.component';
import { OlTabs } from '../tabs/tabs.component';

/**
 * Một component chỉ được có MỘT `<ng-content>` không `select`. Khai nhiều cái —
 * kể cả trong các nhánh `@if` loại trừ nhau — thì nội dung lồng biến mất ở MỌI
 * nhánh. Hỏng im lặng: build xanh, khung vẫn vẽ, chỉ ruột trống.
 *
 * Spec này quét ba component còn lại mang cùng hình dạng lỗi với
 * `ol-device-mockup` đã sửa.
 */
describe('Nội dung lồng phải lọt qua mọi nhánh', () => {
  it('ol-chat-bubble — cả ba kiểu người gửi', async () => {
    @Component({
      standalone: true,
      imports: [OlChatBubble],
      template: `<ol-chat-bubble [sender]="sender"
        ><p class="slotted">Xin chào</p></ol-chat-bubble
      >`,
    })
    class Host {
      sender: ChatSender = 'user';
    }
    for (const sender of ['user', 'bot', 'other'] as ChatSender[]) {
      const h = TestBed.createComponent(Host);
      h.componentInstance.sender = sender;
      h.detectChanges();
      const slottedCount = (h.nativeElement as HTMLElement).querySelectorAll('.slotted').length;
      expect({ sender, slottedCount }).toEqual({ sender, slottedCount: 1 });
    }
  });

  it('ol-sidebar-item — cả ba kiểu liên kết', async () => {
    @Component({
      standalone: true,
      imports: [OlSidebarItem],
      template: `<ol-sidebar-item [routerLink]="rl" [href]="hr"
        ><span class="slotted">Lớp học</span></ol-sidebar-item
      >`,
    })
    class Host {
      rl: string | null = null;
      hr: string | null = null;
    }
    TestBed.configureTestingModule({ providers: [provideRouter([])] });

    const cases = [
      { name: 'routerLink', rl: '/lop', hr: null },
      { name: 'href', rl: null, hr: '#' },
      { name: 'khong-lien-ket', rl: null, hr: null },
    ];
    for (const t of cases) {
      const h = TestBed.createComponent(Host);
      h.componentInstance.rl = t.rl;
      h.componentInstance.hr = t.hr;
      h.detectChanges();
      const slottedCount = (h.nativeElement as HTMLElement).querySelectorAll('.slotted').length;
      expect({ linkKind: t.name, slottedCount }).toEqual({ linkKind: t.name, slottedCount: 1 });
    }
  });

  it('ol-tabs — cả bản thường lẫn bản chọn trên di động', async () => {
    @Component({
      standalone: true,
      imports: [OlTabs],
      template: `<ol-tabs [mobileDropdown]="md"><p class="slotted">Nội dung thẻ</p></ol-tabs>`,
    })
    class Host {
      md = false;
    }
    for (const md of [false, true]) {
      const h = TestBed.createComponent(Host);
      h.componentInstance.md = md;
      h.detectChanges();
      const slottedCount = (h.nativeElement as HTMLElement).querySelectorAll('.slotted').length;
      expect({ mobileDropdown: md, slottedCount }).toEqual({ mobileDropdown: md, slottedCount: 1 });
    }
  });
});
