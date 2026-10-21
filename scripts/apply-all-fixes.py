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

def find_last_import_line(content):
    """Find the line number of the last import statement."""
    lines = content.split('\n')
    last_import_idx = -1
    
    for i, line in enumerate(lines):
        if line.strip().startswith('import '):
            last_import_idx = i
    
    return last_import_idx

def add_imports_to_file(filepath, imports):
    """Add icon imports after the last import statement."""
    content = read_file(filepath)
    if not content:
        return False
    
    last_import_idx = find_last_import_line(content)
    if last_import_idx == -1:
        print(f"  No import found in {filepath}")
        return False
    
    lines = content.split('\n')
    
    # Insert new imports after the last import
    for import_stmt in reversed(imports):
        lines.insert(last_import_idx + 1, import_stmt)
    
    new_content = '\n'.join(lines)
    return write_file(filepath, new_content)

def ensure_provideolicons_import(filepath):
    """Ensure provideOlIcons is imported from @edmicro/olkit-icons."""
    content = read_file(filepath)
    if not content:
        return False
    
    # Check if provideOlIcons is already imported
    if 'provideOlIcons' in content and "import {" in content.split("from '@edmicro/olkit-icons")[0].split('\n')[-1]:
        return True
    
    # Find OlIcon import line and add provideOlIcons
    lines = content.split('\n')
    for i, line in enumerate(lines):
        if "import {" in line and "@edmicro/olkit-icons" in content[content.find(line):content.find(line)+500]:
            # This is likely the OlIcon import
            if 'OlIcon' in line and 'provideOlIcons' not in line:
                # Find the closing brace
                j = i
                while j < len(lines) and '}' not in lines[j]:
                    j += 1
                
                if j < len(lines):
                    # Add provideOlIcons before the closing brace
                    closing_line = lines[j]
                    if '} from' in closing_line:
                        lines[j] = closing_line.replace('} from', ', provideOlIcons } from')
                    new_content = '\n'.join(lines)
                    return write_file(filepath, new_content)
    
    return False

def update_providers_in_file(filepath, providers_str):
    """Update or add the providers array in @Component decorator."""
    content = read_file(filepath)
    if not content:
        return False
    
    # Find @Component decorator
    component_match = re.search(r'@Component\s*\(\s*\{', content)
    if not component_match:
        print(f"  No @Component decorator found in {filepath}")
        return False
    
    # Check if providers already exists
    if 'providers:' in content:
        # Replace existing providers
        # Match: providers: [...]
        pattern = r'providers:\s*\[[^\]]*\]'
        replacement = f'providers: [{providers_str}]'
        new_content = re.sub(pattern, replacement, content, count=1)
    else:
        # Add providers before the closing brace of @Component
        # Find the @Component closing brace
        decorator_start = component_match.start()
        content_after = content[decorator_start:]
        
        # Find the matching closing brace
        brace_count = 0
        closing_brace_idx = -1
        for i, char in enumerate(content_after):
            if char == '{':
                brace_count += 1
            elif char == '}':
                brace_count -= 1
                if brace_count == 0:
                    closing_brace_idx = i
                    break
        
        if closing_brace_idx == -1:
            print(f"  Could not find closing brace in {filepath}")
            return False
        
        insert_pos = decorator_start + closing_brace_idx
        providers_line = f',\n  providers: [{providers_str}]'
        new_content = content[:insert_pos] + providers_line + content[insert_pos:]
    
    return write_file(filepath, new_content)

def process_fix_plan():
    """Process the fix-plan.json and apply fixes to all files."""
    
    # Read fix plan
    with open('fix-plan.json', 'r', encoding='utf-8') as f:
        plan = json.load(f)
    
    base_path = Path('src/app')
    results = []
    
    for entry in plan:
        file_path = entry['file'].replace('\\', '/')
        full_path = base_path / file_path
        
        if not full_path.exists():
            print(f"❌ File not found: {full_path}")
            results.append({
                'file': file_path,
                'status': 'not_found',
                'error': 'File does not exist'
            })
            continue
        
        print(f"\n📝 Processing: {file_path}")
        
        # Step 1: Add imports
        if entry['imports']:
            print(f"  ✓ Adding {len(entry['imports'])} import(s)")
            if not add_imports_to_file(str(full_path), entry['imports']):
                print(f"    Warning: Could not add imports")
        
        # Step 2: Ensure provideOlIcons is imported
        if entry['imports']:  # Only if there are imports to add
            print(f"  ✓ Ensuring provideOlIcons import")
            ensure_provideolicons_import(str(full_path))
        
        # Step 3: Update providers
        if entry['providers']:
            print(f"  ✓ Adding providers statement")
            if not update_providers_in_file(str(full_path), entry['providers']):
                print(f"    Warning: Could not update providers")
        
        results.append({
            'file': file_path,
            'status': 'fixed',
            'icons': entry['icons'],
            'imports_count': len(entry['imports'])
        })
    
    return results

if __name__ == '__main__':
    os.chdir('d:\\EDMICRO\\ONLUYEN-V4\\olkit-source')
    print("🚀 Starting comprehensive icon provider fixes...\n")
    
    results = process_fix_plan()
    
    # Summary
    print("\n" + "="*60)
    print("SUMMARY")
    print("="*60)
    fixed = [r for r in results if r['status'] == 'fixed']
    not_found = [r for r in results if r['status'] == 'not_found']
    
    print(f"✅ Fixed: {len(fixed)}")
    print(f"❌ Not found: {len(not_found)}")
    
    if not_found:
        print("\nFiles not found:")
        for r in not_found:
            print(f"  - {r['file']}")
    
    # Save results
    with open('apply-all-fixes-results.json', 'w', encoding='utf-8') as f:
        json.dump(results, f, indent=2)
    
    print(f"\nResults saved to: apply-all-fixes-results.json")
