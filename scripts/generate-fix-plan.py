#!/usr/bin/env python3
"""
Auto-fix icon providers for all components in src/app
"""
import os
import re
import json
from pathlib import Path

# Load scan results
with open('icon-scan-results.json', 'r') as f:
    results = json.load(f)

src_app = Path('d:/EDMICRO/ONLUYEN-V4/olkit-source/src/app')

def extract_icons_from_ts(ts_content):
    """Extract already imported icons from .ts file"""
    # Match: import { icon1, icon2 } from '@edmicro/olkit-icons/solar';
    pattern = r'from\s+[\'"]@edmicro/olkit-icons/(?:solar|lucide|mynaui)[\'"]'
    return bool(re.search(pattern, ts_content))

def generate_providers_line(icons_dict):
    """Generate provideOlIcons provider line"""
    all_icons = []
    
    if icons_dict.get('solar'):
        all_icons.extend(icons_dict['solar'])
    if icons_dict.get('lucide'):
        all_icons.extend(icons_dict['lucide'])
    if icons_dict.get('mynaui'):
        all_icons.extend(icons_dict['mynaui'])
    
    if not all_icons:
        return None
    
    # Remove duplicates and sort
    all_icons = sorted(set(all_icons))
    
    icons_param = ', '.join(all_icons)
    return f'provideOlIcons({{ {icons_param} }})'

def generate_imports(icons_dict):
    """Generate import statements for icons"""
    imports = []
    
    if icons_dict.get('solar'):
        icons = ', '.join(sorted(set(icons_dict['solar'])))
        imports.append(f"import {{ {icons} }} from '@edmicro/olkit-icons/solar';")
    
    if icons_dict.get('lucide'):
        icons = ', '.join(sorted(set(icons_dict['lucide'])))
        imports.append(f"import {{ {icons} }} from '@edmicro/olkit-icons/lucide';")
    
    if icons_dict.get('mynaui'):
        icons = ', '.join(sorted(set(icons_dict['mynaui'])))
        imports.append(f"import {{ {icons} }} from '@edmicro/olkit-icons/mynaui';")
    
    return imports

# Summary tracking
fixed_count = 0
skipped_count = 0
fixed_files = []

for idx, result in enumerate(results):
    if result['has_providers']:
        skipped_count += 1
        print(f"✓ Already has providers: {result['ts_file']}")
        continue
    
    if not result['icons']['solar'] and not result['icons']['lucide'] and not result['icons']['mynaui']:
        skipped_count += 1
        print(f"⊘ No icons from solar/lucide/mynaui: {result['ts_file']}")
        continue
    
    ts_path = src_app / result['ts_file']
    
    if not ts_path.exists():
        print(f"✗ File not found: {ts_path}")
        continue
    
    ts_content = ts_path.read_text(encoding='utf-8')
    
    # Generate imports
    icon_imports = generate_imports(result['icons'])
    if not icon_imports:
        skipped_count += 1
        continue
    
    # Generate providers line
    providers_line = generate_providers_line(result['icons'])
    if not providers_line:
        skipped_count += 1
        continue
    
    fixed_count += 1
    fixed_files.append({
        'file': result['ts_file'],
        'icons': result['icons'],
        'imports': icon_imports,
        'providers': providers_line
    })
    
    print(f"[{idx+1}] Will fix: {result['ts_file']}")
    print(f"    Icons: solar={len(result['icons']['solar'])} lucide={len(result['icons']['lucide'])} mynaui={len(result['icons']['mynaui'])}")

print(f"\n\nSummary:")
print(f"  Fixed: {fixed_count}")
print(f"  Skipped: {skipped_count}")
print(f"  Total: {len(results)}")

# Save the fix plan
with open('fix-plan.json', 'w') as f:
    json.dump(fixed_files, f, indent=2)

print(f"\nFix plan saved to fix-plan.json")
