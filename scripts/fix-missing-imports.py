#!/usr/bin/env python3
"""
Fix missing provideOlIcons imports
"""
import re
from pathlib import Path

src_app = Path('d:/EDMICRO/ONLUYEN-V4/olkit-source/src/app')

# List of files that need fixing based on build errors
files_to_fix = [
    'modules/onluyenv4/layouts/main-layout/pattern-picker/pattern-picker.ts',
    'modules/onluyenv4/layouts/main-layout/headerbar/streak-menu/streak-menu.ts',
    'modules/onluyenv4/layouts/main-layout/headerbar/headerbar.ts',
    'modules/onluyenv4/features/home/pages/home-student/home-hero/home-hero.ts',
    'modules/onluyenv4/features/home/pages/home-student/trending-tests/trending-tests.ts',
    'modules/onluyenv4/shared/components/page-state/page-state.ts',
    'modules/onluyenv4/features/streak/pages/streak/streak.ts',
]

for file_path in files_to_fix:
    full_path = src_app / file_path.replace('/', '\\')
    
    if not full_path.exists():
        print(f"✗ File not found: {full_path}")
        continue
    
    content = full_path.read_text(encoding='utf-8')
    
    # Check if already has provideOlIcons
    if 'provideOlIcons' in content:
        print(f"✓ Already has provideOlIcons: {file_path}")
        continue
    
    # Add provideOlIcons to the import from @edmicro/olkit-icons
    # Pattern: import { OlIcon } from '@edmicro/olkit-icons';
    # Replace with: import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
    
    updated = re.sub(
        r"import\s*\{\s*OlIcon\s*\}\s*from\s*['\"]@edmicro/olkit-icons['\"];",
        "import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';",
        content
    )
    
    if updated != content:
        full_path.write_text(updated, encoding='utf-8')
        print(f"✓ Fixed: {file_path}")
    else:
        print(f"⚠ Could not fix: {file_path}")

print("\nDone!")
