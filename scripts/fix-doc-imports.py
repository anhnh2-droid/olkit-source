#!/usr/bin/env python3
"""
Fix all missing icon imports in docs components
"""
import re
import json
from pathlib import Path

src_app = Path('d:/EDMICRO/ONLUYEN-V4/olkit-source/src/app')

# Load fix plan to get icon information
with open('fix-plan.json', 'r') as f:
    fix_plan = json.load(f)

fixed_count = 0

for fix in fix_plan:
    file_path = src_app / fix['file'].replace('/', '\\')
    
    if not file_path.exists():
        continue
    
    content = file_path.read_text(encoding='utf-8')
    
    # Check if it already has all the imports
    has_solar = 'from \'@edmicro/olkit-icons/solar\'' in content or 'from "@edmicro/olkit-icons/solar"' in content
    has_lucide = 'from \'@edmicro/olkit-icons/lucide\'' in content or 'from "@edmicro/olkit-icons/lucide"' in content
    has_mynaui = 'from \'@edmicro/olkit-icons/mynaui\'' in content or 'from "@edmicro/olkit-icons/mynaui"' in content
    
    # Determine what imports are needed
    needs_solar = fix['icons']['solar'] and not has_solar
    needs_lucide = fix['icons']['lucide'] and not has_lucide
    needs_mynaui = fix['icons']['mynaui'] and not has_mynaui
    
    if not (needs_solar or needs_lucide or needs_mynaui):
        continue
    
    # Build the imports to add
    imports_to_add = fix['imports']
    
    # Find the insertion point - after OlIcon import or end of imports
    lines = content.split('\n')
    last_import_idx = -1
    
    for i, line in enumerate(lines):
        if line.strip().startswith('import '):
            last_import_idx = i
    
    if last_import_idx == -1:
        continue
    
    # Insert imports
    for icon_import in reversed(imports_to_add):
        lines.insert(last_import_idx + 1, icon_import)
    
    new_content = '\n'.join(lines)
    
    # Also ensure provideOlIcons is imported
    if 'provideOlIcons' not in new_content:
        # Add to OlIcon import line
        new_content = re.sub(
            r"from\s+['\"]@edmicro/olkit-icons['\"];",
            lambda m: m.group(0) if 'provideOlIcons' in new_content else m.group(0).replace(';', ', provideOlIcons };').replace('} }', '}'),
            new_content,
            count=1
        )
        
        # Alternative: try to add to import { OlIcon }
        new_content = re.sub(
            r"import\s*\{\s*OlIcon\s*\}\s*from\s+['\"]@edmicro/olkit-icons['\"];",
            "import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';",
            new_content,
            count=1
        )
    
    file_path.write_text(new_content, encoding='utf-8')
    fixed_count += 1
    print(f"✓ Fixed: {fix['file']}")

print(f"\nTotal fixed: {fixed_count}")
