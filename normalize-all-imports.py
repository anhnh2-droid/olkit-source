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

def normalize_imports(content):
    """Clean up and normalize import statements."""
    lines = content.split('\n')
    new_lines = []
    import_map = {}  # Track unique imports by (type, content)
    
    for i, line in enumerate(lines):
        # Track icon imports to remove duplicates
        is_icon_import = (line.strip().startswith('import {') and 
                         any(x in line for x in ('lucide_', 'solar_', 'mynaui_')) and 
                         'from' in line)
        
        if is_icon_import:
            if line not in import_map:
                import_map[line] = i
                new_lines.append(line)
            # Skip duplicate
        else:
            new_lines.append(line)
    
    return '\n'.join(new_lines)

def ensure_provideolicons_in_olicon_import(content):
    """Ensure provideOlIcons is imported in the OlIcon import line."""
    
    # Find the OlIcon import
    pattern = r'import\s*\{\s*OlIcon\s*([^}]*)\}\s*from\s*[\'"]@edmicro/olkit-icons[\'"]'
    match = re.search(pattern, content)
    
    if match:
        full_import = match.group(0)
        rest_of_import = match.group(1).strip()
        
        # Check if provideOlIcons is already there
        if 'provideOlIcons' in full_import:
            return content
        
        # Add provideOlIcons
        if rest_of_import and rest_of_import != ',':
            # There are other imports
            new_import = full_import.replace('OlIcon' + rest_of_import, 'OlIcon, provideOlIcons' + rest_of_import)
        else:
            # Only OlIcon is imported
            new_import = full_import.replace('OlIcon', 'OlIcon, provideOlIcons')
        
        content = content.replace(full_import, new_import)
    
    return content

def fix_component_file(filepath):
    """Fix a component file to have correct icon imports and providers."""
    content = read_file(filepath)
    if not content:
        return False
    
    original_content = content
    
    # Step 1: Normalize imports (remove duplicates)
    content = normalize_imports(content)
    
    # Step 2: Ensure provideOlIcons is in OlIcon import
    content = ensure_provideolicons_in_olicon_import(content)
    
    # Step 3: Clean up any leftover duplicate import lines
    lines = content.split('\n')
    seen = set()
    new_lines = []
    for line in lines:
        # Remove exact duplicate lines
        if line.strip() in seen and line.strip().startswith('import'):
            continue
        seen.add(line.strip())
        new_lines.append(line)
    
    content = '\n'.join(new_lines)
    
    if content != original_content:
        return write_file(filepath, content)
    
    return False

def process_all_files():
    """Process all component files that might need fixing."""
    
    # Read fix plan to get list of files
    try:
        with open('fix-plan.json', 'r', encoding='utf-8') as f:
            plan = json.load(f)
    except:
        print("❌ Could not read fix-plan.json")
        return []
    
    base_path = Path('src/app')
    results = []
    
    for entry in plan:
        file_path = entry['file'].replace('\\', '/')
        full_path = base_path / file_path
        
        if not full_path.exists():
            continue
        
        print(f"📝 Fixing: {file_path}")
        
        if fix_component_file(str(full_path)):
            results.append({'file': file_path, 'status': 'fixed'})
        else:
            results.append({'file': file_path, 'status': 'checked'})
    
    return results

if __name__ == '__main__':
    os.chdir('d:\\EDMICRO\\ONLUYEN-V4\\olkit-source')
    print("🚀 Normalizing all icon imports and fixing duplicates...\n")
    
    results = process_all_files()
    
    print("\n" + "="*60)
    print("SUMMARY")
    print("="*60)
    fixed = [r for r in results if r['status'] == 'fixed']
    
    print(f"✅ Fixed/Checked: {len(results)}")
    print(f"  - Modified: {len(fixed)}")
