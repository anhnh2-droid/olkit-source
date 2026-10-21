#!/usr/bin/env python3
"""
Fix all remaining missing provideOlIcons imports
"""
import re
from pathlib import Path

src_app = Path('d:/EDMICRO/ONLUYEN-V4/olkit-source/src/app')

# List of all remaining files with build errors
fixes = [
    {
        'file': 'modules/onluyenv4/layouts/main-layout/pattern-picker/pattern-picker.ts',
        'old': "import { OlIcon } from '@edmicro/olkit-icons';;",
        'new': "import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';"
    },
    {
        'file': 'modules/onluyenv4/layouts/main-layout/headerbar/streak-menu/streak-menu.ts',
        'old': "import { OlIcon } from '@edmicro/olkit-icons';",
        'new': "import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';"
    },
    {
        'file': 'modules/onluyenv4/features/home/pages/home-student/home-hero/home-hero.ts',
        'old': "import { OlIcon } from '@edmicro/olkit-icons';",
        'new': "import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';"
    },
    {
        'file': 'modules/onluyenv4/features/home/pages/home-student/trending-tests/trending-tests.ts',
        'old': "import { OlIcon } from '@edmicro/olkit-icons';",
        'new': "import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';"
    },
    {
        'file': 'modules/onluyenv4/shared/components/page-state/page-state.ts',
        'old': "import { OlIcon } from '@edmicro/olkit-icons';",
        'new': "import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';"
    },
    {
        'file': 'modules/onluyenv4/features/streak/pages/streak/streak.ts',
        'old': "import { OlIcon } from '@edmicro/olkit-icons';",
        'new': "import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';"
    },
]

for fix in fixes:
    file_path = src_app / fix['file'].replace('/', '\\')
    
    if not file_path.exists():
        print(f"✗ File not found: {file_path}")
        continue
    
    content = file_path.read_text(encoding='utf-8')
    
    updated = content.replace(fix['old'], fix['new'])
    
    if updated != content:
        file_path.write_text(updated, encoding='utf-8')
        print(f"✓ Fixed: {fix['file']}")
    else:
        print(f"⚠ Could not fix: {fix['file']}")

print("\nDone!")
