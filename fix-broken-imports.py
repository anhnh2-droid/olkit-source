#!/usr/bin/env python3
import re
import os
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

def fix_broken_imports(content):
    """Fix broken import statements where 'import {' is missing."""
    
    # Pattern: closing brace followed by items on next line(s) that should be part of import
    # Example:
    #   import {
    #     DocApiTableComponent} from '...';
    #     DocPlaygroundComponent,
    #     PlaygroundControl} from '...';
    
    # Look for lines that start with identifiers/types but should be part of an import
    lines = content.split('\n')
    new_lines = []
    i = 0
    
    while i < len(lines):
        line = lines[i]
        
        # Check if this is a closing brace with semicolon at end
        if '}' in line and 'from' in line and '};' not in line and 'from' in line:
            # This line properly closes an import
            new_lines.append(line)
            i += 1
            
            # Check if next line starts with something that looks like part of import
            if i < len(lines):
                next_line = lines[i]
                # Check if next line has identifiers followed by } and from
                if (next_line.strip() and 
                    not next_line.strip().startswith('import') and 
                    not next_line.strip().startswith('export') and
                    not next_line.strip().startswith('@') and
                    '}' in next_line and 'from' in next_line):
                    # This looks like a broken import - it should have "import {" prefix
                    new_lines.append('import {\n  ' + next_line.strip())
                    i += 1
                    continue
        
        new_lines.append(line)
        i += 1
    
    return '\n'.join(new_lines)

def process_all_ts_files():
    """Process all TypeScript component files to fix broken imports."""
    
    base_path = Path('src/app')
    ts_files = sorted(base_path.glob('**/*.ts'))
    
    results = []
    
    for ts_file in ts_files:
        # Skip spec and module files
        if '.spec.ts' in str(ts_file) or '.module.ts' in str(ts_file):
            continue
        
        content = read_file(str(ts_file))
        if not content:
            continue
        
        # Only process files with imports
        if 'import' not in content:
            continue
        
        original = content
        fixed = fix_broken_imports(content)
        
        if fixed != original:
            if write_file(str(ts_file), fixed):
                rel_path = ts_file.relative_to(base_path)
                print(f"✅ Fixed: {rel_path}")
                results.append({'file': str(rel_path), 'status': 'fixed'})
            else:
                results.append({'file': str(ts_file.relative_to(base_path)), 'status': 'failed'})
    
    return results

if __name__ == '__main__':
    os.chdir('d:\\EDMICRO\\ONLUYEN-V4\\olkit-source')
    print("🚀 Fixing all broken import statements...\n")
    
    results = process_all_ts_files()
    
    print(f"\n✅ Total fixed: {len(results)}")
