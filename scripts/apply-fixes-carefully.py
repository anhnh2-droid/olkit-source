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

def add_icon_imports_safely(filepath, imports):
    """Safely add icon imports after last import statement."""
    content = read_file(filepath)
    if not content:
        return False
    
    # Find the last import line
    lines = content.split('\n')
    last_import_idx = -1
    
    for i, line in enumerate(lines):
        if line.strip().startswith('import '):
            last_import_idx = i
    
    if last_import_idx == -1:
        return False
    
    # Check if imports already exist
    for imp in imports:
        if imp in content:
            return False  # Already imported
    
    # Insert after last import, before any blank lines or other code
    insert_pos = last_import_idx + 1
    
    # Insert new imports
    for imp_stmt in imports:
        lines.insert(insert_pos, imp_stmt)
        insert_pos += 1
    
    new_content = '\n'.join(lines)
    return write_file(filepath, new_content)

def ensure_provideolicons_import(filepath):
    """Ensure provideOlIcons is in the OlIcon import."""
    content = read_file(filepath)
    if not content:
        return False
    
    # Find the line with "import { OlIcon"
    pattern = r'import\s*\{\s*OlIcon([^}]*)\s*\}'
    match = re.search(pattern, content)
    
    if not match:
        return False
    
    full_match = match.group(0)
    
    # Check if provideOlIcons is already there
    if 'provideOlIcons' in full_match:
        return False
    
    # Add provideOlIcons
    new_match = full_match.replace('OlIcon', 'OlIcon, provideOlIcons')
    new_content = content.replace(full_match, new_match)
    
    return write_file(filepath, new_content)

def add_providers_to_component(filepath, providers_str):
    """Add or update providers in @Component decorator."""
    content = read_file(filepath)
    if not content:
        return False
    
    # Find @Component decorator
    component_match = re.search(r'@Component\s*\(\s*\{', content)
    if not component_match:
        return False
    
    # Check if providers already exists
    if 'providers:' in content:
        # Already has providers, skip
        return False
    
    # Find the closing brace of @Component
    start = component_match.start()
    open_braces = 0
    close_idx = -1
    
    for i in range(start, len(content)):
        if content[i] == '{':
            open_braces += 1
        elif content[i] == '}':
            open_braces -= 1
            if open_braces == 0:
                close_idx = i
                break
    
    if close_idx == -1:
        return False
    
    # Insert providers before closing brace
    new_content = (content[:close_idx] + 
                  f',\n  providers: [{providers_str}]' + 
                  content[close_idx:])
    
    return write_file(filepath, new_content)

def process_fix_plan():
    """Process fix-plan.json carefully."""
    
    with open('fix-plan.json', 'r', encoding='utf-8') as f:
        plan = json.load(f)
    
    base_path = Path('src/app')
    results = []
    
    for i, entry in enumerate(plan):
        file_path = entry['file'].replace('\\', '/')
        full_path = base_path / file_path
        
        if not full_path.exists():
            print(f"⚠️  File not found: {file_path}")
            continue
        
        print(f"\n[{i+1}/{len(plan)}] Processing: {file_path}")
        
        # Step 1: Add icon imports
        if entry['imports']:
            print(f"  ✓ Adding {len(entry['imports'])} icon imports")
            if not add_icon_imports_safely(str(full_path), entry['imports']):
                print(f"    (Already has imports or error)")
        
        # Step 2: Ensure provideOlIcons import
        if entry['imports']:
            print(f"  ✓ Ensuring provideOlIcons import")
            if not ensure_provideolicons_import(str(full_path)):
                print(f"    (Already imported or error)")
        
        # Step 3: Add providers
        if entry['providers']:
            print(f"  ✓ Adding providers")
            if not add_providers_to_component(str(full_path), entry['providers']):
                print(f"    (Already has providers or error)")
        
        results.append({'file': file_path, 'status': 'processed'})
    
    return results

if __name__ == '__main__':
    os.chdir('d:\\EDMICRO\\ONLUYEN-V4\\olkit-source')
    print("🚀 Carefully applying icon provider fixes...\n")
    
    results = process_fix_plan()
    
    print(f"\n✅ Processed: {len(results)} files")
