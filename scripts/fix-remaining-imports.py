#!/usr/bin/env python3
import json
import os
import re
from pathlib import Path

def read_file(filepath):
    try:
        with open(filepath, 'r', encoding='utf-8') as f:
            return f.read()
    except Exception as e:
        print(f"Error reading {filepath}: {e}")
        return None

def write_file(filepath, content):
    try:
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(content)
        return True
    except Exception as e:
        print(f"Error writing {filepath}: {e}")
        return False

def fix_provideolicons_import(filepath):
    """Fix provideOlIcons import by ensuring it's in the OlIcon import line."""
    content = read_file(filepath)
    if not content:
        return False
    
    changed = False
    
    # Pattern 1: Find "import { OlIcon" and ensure provideOlIcons is there
    if "import { OlIcon" in content and "provideOlIcons" not in content:
        # Find the OlIcon import line(s)
        pattern = r'import \{ OlIcon([^}]*)\}'
        match = re.search(pattern, content)
        if match:
            # Replace with version that includes provideOlIcons
            old_import = match.group(0)
            new_import = old_import.replace('OlIcon,', 'OlIcon, provideOlIcons,').replace('OlIcon }', 'OlIcon, provideOlIcons }')
            if old_import != new_import:
                content = content.replace(old_import, new_import)
                changed = True
    
    # Remove duplicate icon imports
    lines = content.split('\n')
    seen_imports = {}
    new_lines = []
    
    for line in lines:
        # Check if this is an icon import line
        if 'import {' in line and ('lucide_', 'solar_', 'mynaui_') in line and 'from' in line:
            if line in seen_imports:
                # Skip duplicate
                continue
            seen_imports[line] = True
            new_lines.append(line)
        else:
            new_lines.append(line)
    
    new_content = '\n'.join(new_lines)
    
    if new_content != content:
        return write_file(filepath, new_content)
    
    return changed

def process_all_component_files():
    """Process all component files to fix remaining issues."""
    
    base_path = Path('src/app')
    ts_files = list(base_path.glob('**/*.ts'))
    
    results = []
    
    for ts_file in sorted(ts_files):
        # Only process actual component files (skip spec, module files)
        if '.spec.ts' in str(ts_file) or '.module.ts' in str(ts_file):
            continue
        
        # Check if file uses OlIcon
        content = read_file(str(ts_file))
        if not content or 'OlIcon' not in content or '@Component' not in content:
            continue
        
        # Check if file has providers but might be missing imports
        if 'providers:' in content or 'provideOlIcons' in content:
            print(f"📝 Fixing: {ts_file.relative_to(base_path)}")
            if fix_provideolicons_import(str(ts_file)):
                results.append({'file': str(ts_file.relative_to(base_path)), 'status': 'fixed'})
            else:
                results.append({'file': str(ts_file.relative_to(base_path)), 'status': 'checked'})
    
    return results

if __name__ == '__main__':
    os.chdir('d:\\EDMICRO\\ONLUYEN-V4\\olkit-source')
    print("🚀 Fixing remaining import issues...\n")
    
    results = process_all_component_files()
    
    print("\n" + "="*60)
    print("SUMMARY")
    print("="*60)
    fixed = [r for r in results if r['status'] == 'fixed']
    checked = [r for r in results if r['status'] == 'checked']
    
    print(f"✅ Fixed: {len(fixed)}")
    print(f"✓ Checked: {len(checked)}")
    print(f"Total processed: {len(results)}")
