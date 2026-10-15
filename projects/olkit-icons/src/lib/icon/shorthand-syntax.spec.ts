import { TestBed } from '@angular/core/testing';
import { Component } from '@angular/core';
import { OlIcon } from './icon.component';
import { OlIconService, provideOlIcons } from './icon.service';
import { solar_accessibility_outline } from '../../../solar/solar';

describe('Shorthand Syntax - Tree-shakeable imports', () => {
  it('should work with shorthand syntax: { solar_accessibility_outline }', () => {
    @Component({
      standalone: true,
      imports: [OlIcon],
      providers: [
        // ✅ Cách mới: Shorthand - tên biến trùng tên icon
        provideOlIcons({ solar_accessibility_outline })
      ],
      template: `<ol-icon name="solar_accessibility_outline" />`
    })
    class TestComponent {}

    TestBed.configureTestingModule({
      imports: [TestComponent]
    });

    const fixture = TestBed.createComponent(TestComponent);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const icon = compiled.querySelector('ol-icon');
    
    expect(icon).toBeTruthy();
    expect(icon?.querySelector('svg')).toBeTruthy();
  });

  it('should auto-infer icon name from constant name', () => {
    const service = TestBed.inject(OlIconService);
    
    // Đăng ký icon với shorthand
    service.register({ solar_accessibility_outline });
    
    // Service tự động suy luận: solar_accessibility_outline → solar:accessibility-outline
    const svg = service.getIconSync('solar:accessibility-outline');
    expect(svg).toBeTruthy();
  });

  it('should support both name formats: snake_case and kebab-case', () => {
    @Component({
      standalone: true,
      imports: [OlIcon],
      providers: [provideOlIcons({ solar_accessibility_outline })],
      template: `
        <ol-icon name="solar_accessibility_outline" />
        <ol-icon name="solar:accessibility-outline" />
      `
    })
    class TestComponent {}

    TestBed.configureTestingModule({
      imports: [TestComponent]
    });

    const fixture = TestBed.createComponent(TestComponent);
    fixture.detectChanges();

    const icons = fixture.nativeElement.querySelectorAll('ol-icon');
    expect(icons.length).toBe(2);
    expect(icons[0].querySelector('svg')).toBeTruthy();
    expect(icons[1].querySelector('svg')).toBeTruthy();
  });
});
