import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { OlFileDropzone } from './file-dropzone.component';

@Component({
  standalone: true,
  imports: [OlFileDropzone],
  template: `<ol-file-dropzone
    hint="Dung lượng tối đa: 30 MB"
    [ctaLabel]="cta()"
    [disabled]="disabled()"
    (pick)="picks = picks + 1"
    (filesDropped)="dropped = $event"
  />`,
})
class Host {
  cta = signal('Chọn tệp');
  disabled = signal(false);
  picks = 0;
  dropped: File[] = [];
}

describe('OlFileDropzone', () => {
  let host: Host;
  let el: HTMLElement;
  let fixture: ReturnType<typeof TestBed.createComponent<Host>>;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    el = fixture.nativeElement;
    fixture.detectChanges();
  });

  const zone = () => el.querySelector('button') as HTMLButtonElement;

  /** Bản cũ: input `display:none`, bàn phím không mở được hộp chọn tệp. */
  it('cả vùng là một <button> — Tab/Enter dùng được', () => {
    expect(zone().tagName).toBe('BUTTON');
    expect(zone().getAttribute('type')).toBe('button');
    zone().click();
    expect(host.picks).toBe(1);
  });

  it('nút "Chọn tệp" bên trong là HÌNH, không lồng <button> trong <button>', () => {
    expect(el.querySelectorAll('button')).toHaveLength(1);
    expect(el.textContent).toContain('Chọn tệp');
    expect(el.textContent).toContain('Dung lượng tối đa: 30 MB');
  });

  it('thả tệp thì phát (filesDropped)', () => {
    const f = new File(['x'], 'a.pdf');
    const ev = new Event('drop', { bubbles: true, cancelable: true }) as DragEvent;
    Object.defineProperty(ev, 'dataTransfer', { value: { files: [f] } });
    zone().dispatchEvent(ev);
    expect(host.dropped.map((x) => x.name)).toEqual(['a.pdf']);
    expect(ev.defaultPrevented).toBe(true);
  });

  it('disabled: nút bị khoá, thả tệp không phát', () => {
    host.disabled.set(true);
    fixture.detectChanges();
    expect(zone().disabled).toBe(true);
    const ev = new Event('drop', { bubbles: true, cancelable: true }) as DragEvent;
    Object.defineProperty(ev, 'dataTransfer', { value: { files: [new File(['x'], 'a.pdf')] } });
    zone().dispatchEvent(ev);
    expect(host.dropped).toHaveLength(0);
  });
});
