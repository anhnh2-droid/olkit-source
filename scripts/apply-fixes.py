#!/usr/bin/env python3
"""
Auto-apply icon provider fixes to all components
"""
import os
import re
import json
from pathlib import Path

# Load fix plan
with open('fix-plan.json', 'r') as f:
    fix_plan = json.load(f)

src_app = Path('d:/EDMICRO/ONLUYEN-V4/olkit-source/src/app')

def find_import_insertion_point(content):
    """Find where to insert icon imports (after OlIcon import or at end of imports)"""
    # Find the last import line
    lines = content.split('\n')
    last_import_idx = -1
    
    for i, line in enumerate(lines):
        if line.strip().startswith('import '):
            last_import_idx = i
    
    return last_import_idx

def add_icon_imports(content, icon_imports):
    """Add icon collection imports to the file"""
    lines = content.split('\n')
    last_import_idx = find_import_insertion_point(content)
    
    if last_import_idx == -1:
        return content
    
    # Insert icon imports after last import
    for icon_import in reversed(icon_imports):
        lines.insert(last_import_idx + 1, icon_import)
    
    return '\n'.join(lines)

def find_providers_insertion_point(content):
    """Find where to add providers in @Component decorator"""
    # Look for @Component( or @Component({
    # Then find the closing })
    # We need to add providers before the closing
    
    # Match @Component( ... })
    pattern = r'@Component\s*\(\s*\{([^}]*)\}\s*\)'
    match = re.search(pattern, content, re.DOTALL)
    
    if not match:
        return None
    
    decorator_start = match.start(1)
    decorator_content = match.group(1)
    decorator_end = match.end(1)
    
    return {
        'start': decorator_start,
        'end': decorator_end,
        'content': decorator_content,
        'full_start': match.start(),
        'full_end': match.end()
    }

def has_providers_already(decorator_content):
    """Check if providers already exists in decorator"""
    return 'providers:' in decorator_content

def add_providers(content, providers_line):
    """Add providers to @Component decorator"""
    info = find_providers_insertion_point(content)
    if not info:
        return content
    
    # If already has providers, skip
    if has_providers_already(info['content']):
        return content
    
    # Add providers before the closing brace
    # Find a good insertion point - usually after changeDetection or templateUrl
    decorator_content = info['content']
    lines = decorator_content.split('\n')
    
    # Find the last non-empty line
    insert_idx = len(lines) - 1
    for i in range(len(lines) - 1, -1, -1):
        if lines[i].strip():
            insert_idx = i
            break
    
    # Add comma if needed
    if lines[insert_idx].strip() and not lines[insert_idx].rstrip().endswith(','):
        lines[insert_idx] += ','
    
    # Insert new providers line
    indent = len(lines[insert_idx]) - len(lines[insert_idx].lstrip())
    lines.insert(insert_idx + 1, ' ' * indent + f'providers: [{providers_line}],')
    
    new_decorator_content = '\n'.join(lines)
    return content[:info['start']] + new_decorator_content + content[info['end']:]

# Apply fixes
fixed_count = 0
failed_count = 0
fixed_details = []

for fix in fix_plan:
    ts_path = src_app / fix['file']
    
    if not ts_path.exists():
        print(f"✗ File not found: {ts_path}")
        failed_count += 1
        continue
    
    try:
        content = ts_path.read_text(encoding='utf-8')
        
        # Add icon imports
        content = add_icon_imports(content, fix['imports'])
        
        # Add providers
        content = add_providers(content, fix['providers'])
        
        # Write back
        ts_path.write_text(content, encoding='utf-8')
        
        fixed_count += 1
        fixed_details.append({
            'file': fix['file'],
            'status': 'fixed',
            'icons': fix['icons']
        })
        
        print(f"✓ Fixed: {fix['file']}")
        
    except Exception as e:
        failed_count += 1
        print(f"✗ Error fixing {fix['file']}: {e}")
        fixed_details.append({
            'file': fix['file'],
            'status': 'error',
            'error': str(e)
        })

print(f"\n\nSummary:")
print(f"  Fixed: {fixed_count}")
print(f"  Failed: {failed_count}")
print(f"  Total: {len(fix_plan)}")

# Save results
with open('fix-results.json', 'w') as f:
    json.dump(fixed_details, f, indent=2)

print(f"\nResults saved to fix-results.json")
