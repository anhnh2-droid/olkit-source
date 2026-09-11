import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { ButtonComponent, IconComponent } from '@edmicro/olkit';

export interface CodeLine {
  number: number;
  html: SafeHtml;
}

@Component({
  selector: 'app-doc-example',
  standalone: true,
  imports: [CommonModule, ButtonComponent, IconComponent],
  templateUrl: './doc-example.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DocExampleComponent {
  private readonly sanitizer = inject(DomSanitizer);

  readonly title = input<string>('');
  readonly description = input<string>('');
  readonly htmlCode = input<string>('');
  readonly tsCode = input<string>('');
  readonly code = input<string>(''); // Alias for backward compatibility
  readonly language = input<'html' | 'typescript'>('html');

  readonly enableViewport = input<boolean>(true);
  readonly viewport = signal<'desktop' | 'tablet' | 'mobile'>('desktop');
  readonly showCode = signal<boolean>(false);
  readonly activeTab = signal<'html' | 'ts'>('html');
  readonly copied = signal<boolean>(false);

  readonly previewContainerClass = computed<string>(() => {
    const mode = this.viewport();
    if (mode === 'mobile') {
      return '@container max-w-[375px] mx-auto p-4 rounded-2xl border border-default shadow-md bg-neutral-secondary transition-all duration-300';
    }
    if (mode === 'tablet') {
      return '@container max-w-[768px] mx-auto p-4 rounded-2xl border border-default shadow-md bg-neutral-secondary transition-all duration-300';
    }
    return '@container w-full transition-all duration-300';
  });

  setViewport(mode: 'desktop' | 'tablet' | 'mobile'): void {
    this.viewport.set(mode);
  }

  readonly effectiveTsCode = computed<string>(() => {
    const custom = this.tsCode();
    if (custom && custom.trim()) return custom;

    const codeInput = this.code();
    if (codeInput && codeInput.trim() && this.language() === 'typescript') return codeInput;

    return `import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-example',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './example.component.html',
})
export class ExampleComponent {
  // Logic component
}`;
  });

  readonly effectiveHtmlCode = computed<string>(() => {
    const custom = this.htmlCode();
    if (custom && custom.trim()) return custom;

    const codeInput = this.code();
    if (codeInput && codeInput.trim() && this.language() === 'html') return codeInput;

    return '';
  });

  readonly codeLines = computed<CodeLine[]>(() => {
    const tab = this.activeTab();
    const raw = (tab === 'html' ? this.effectiveHtmlCode() : this.effectiveTsCode()) || '';
    if (!raw.trim()) return [];

    const lines = raw.trim().split('\n');
    return lines.map((line: string, index: number) => {
      const formatted = tab === 'html' ? this.formatHtml(line) : this.formatTs(line);
      return {
        number: index + 1,
        html: this.sanitizer.bypassSecurityTrustHtml(formatted || '&nbsp;'),
      };
    });
  });

  toggleCode(): void {
    this.showCode.update((v) => !v);
  }

  setTab(tab: 'html' | 'ts'): void {
    this.activeTab.set(tab);
  }

  copyCode(): void {
    const code = this.activeTab() === 'html' ? this.effectiveHtmlCode() : this.effectiveTsCode();
    if (!code) return;
    navigator.clipboard.writeText(code.trim());
    this.copied.set(true);
    setTimeout(() => {
      this.copied.set(false);
    }, 2000);
  }

  private formatHtml(code: string): string {
    const escape = (s: string) =>
      s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

    let res = escape(code);

    res = res.replace(/(&lt;\/?)([\w-]+)/g, '$1<span class="text-rose-400 font-semibold">$2</span>');
    res = res.replace(
      /([@#\(\)\[\]\w-]+)=(&quot;.*?&quot;)/g,
      '<span class="text-amber-300">$1</span>=<span class="text-emerald-300">$2</span>'
    );
    res = res.replace(/(&quot;.*?&quot;)/g, '<span class="text-emerald-300">$1</span>');
    res = res.replace(/(&lt;!--.*?--&gt;)/g, '<span class="text-slate-500 italic">$1</span>');

    return res;
  }

  private formatTs(code: string): string {
    const escape = (s: string) =>
      s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

    let res = escape(code);

    const keywords = [
      'import',
      'from',
      'export',
      'class',
      'const',
      'let',
      'readonly',
      'function',
      'return',
      'interface',
      'type',
      'boolean',
      'string',
      'number',
      'void',
    ];
    const kwRegex = new RegExp(`\\b(${keywords.join('|')})\\b`, 'g');
    res = res.replace(kwRegex, '<span class="text-purple-400 font-semibold">$1</span>');

    res = res.replace(/(@[\w]+)/g, '<span class="text-amber-400 font-semibold">$1</span>');
    res = res.replace(/(&quot;.*?&quot;|&#39;.*?&#39;|`.*?`)/g, '<span class="text-emerald-300">$1</span>');
    res = res.replace(/(\/\/.*$)/g, '<span class="text-slate-500 italic">$1</span>');

    return res;
  }
}
