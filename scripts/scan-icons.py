#!/usr/bin/env python3
import os
import re
import json
from pathlib import Path

# Find all .ts files with OlIcon
src_app = Path('d:/EDMICRO/ONLUYEN-V4/olkit-source/src/app')
ts_files = list(src_app.glob('**/*.ts'))

results = []

for ts_file in ts_files:
    ts_content = ts_file.read_text(encoding='utf-8', errors='ignore')
    
    # Skip if not a component file or doesn't import OlIcon
    if 'import' not in ts_content or '@Component' not in ts_content:
        continue
    if 'OlIcon' not in ts_content:
        continue
    
    # Find corresponding HTML file
    html_file = ts_file.with_suffix('.html')
    if not html_file.exists():
        continue
    
    html_content = html_file.read_text(encoding='utf-8', errors='ignore')
    
    # Extract icons from HTML: name="solar_xxx" or icon="solar_xxx"
    icon_matches = re.findall(r'(?:name|icon)="([a-z_0-9]+)"', html_content)
    
    if not icon_matches:
        continue
    
    # Categorize icons by prefix
    icons = {
        'solar': [],
        'lucide': [],
        'mynaui': [],
        'olkit': [],
        'other': []
    }
    
    for icon in set(icon_matches):
        if icon.startswith('solar_'):
            icons['solar'].append(icon)
        elif icon.startswith('lucide_'):
            icons['lucide'].append(icon)
        elif icon.startswith('mynaui_'):
            icons['mynaui'].append(icon)
        elif icon.startswith('olkit_'):
            icons['olkit'].append(icon)
        else:
            icons['other'].append(icon)
    
    # Check if already has provideOlIcons
    has_providers = 'provideOlIcons' in ts_content
    
    results.append({
        'ts_file': str(ts_file.relative_to(src_app)),
        'html_file': str(html_file.relative_to(src_app)),
        'icons': icons,
        'has_providers': has_providers,
        'total_icons': len(icon_matches),
    })

# Sort by total_icons desc
results.sort(key=lambda x: x['total_icons'], reverse=True)

# Print results
print(f"Total components: {len(results)}\n")

for r in results[:20]:  # First 20
    print(f"File: {r['ts_file']}")
    print(f"  Has providers: {r['has_providers']}")
    print(f"  Total icons: {r['total_icons']}")
    for prefix in ['solar', 'lucide', 'mynaui', 'olkit', 'other']:
        if r['icons'][prefix]:
            print(f"  {prefix}: {', '.join(r['icons'][prefix][:5])}")
    print()

# Save full results to JSON
with open('icon-scan-results.json', 'w') as f:
    json.dump(results, f, indent=2)

print(f"\nFull results saved to icon-scan-results.json")
