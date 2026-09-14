import { ComponentFixture, TestBed } from '@angular/core/testing';
import { IconComponent } from './icon.component';

describe('IconComponent — icon nhiều màu', () => {
  let fixture: ComponentFixture<IconComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [IconComponent] }).compileComponents();
    fixture = TestBed.createComponent(IconComponent);
  });

  // 11 icon theo catalog.json olkit (metadata.isMulticolor)
  const MULTICOLOR = [
    '3d',
    'audio',
    'docx',
    'onluyen-ai',
    'onluyen-logo',
    'pdf',
    'photo',
    'pptx',
    'video',
    'xlsx',
    'zip',
  ];

  for (const name of MULTICOLOR) {
    it(`${name} — giữ nhiều màu, KHÔNG bị class text-* ép`, () => {
      fixture.componentRef.setInput('name', name);
      fixture.detectChanges();
      const c = fixture.componentInstance;
      expect(c.isMulticolor()).toBe(true);
      expect(c.colorClasses()).toBe('');
    });
  }

  it('icon đơn sắc vẫn được áp màu', () => {
    fixture.componentRef.setInput('name', 'menu');
    fixture.detectChanges();
    const c = fixture.componentInstance;
    expect(c.isMulticolor()).toBe(false);
    expect(c.colorClasses()).not.toBe('');
  });

  it('có tiền tố olkit: vẫn nhận đúng', () => {
    fixture.componentRef.setInput('name', 'olkit:pdf');
    fixture.detectChanges();
    expect(fixture.componentInstance.isMulticolor()).toBe(true);
  });
});
