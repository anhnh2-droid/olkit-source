"""
Replace all inline SVG in buttons-doc with ol-icon
"""

import re

# Read file
with open('src/app/modules/docs/buttons-doc/buttons-doc.component.html', 'r', encoding='utf-8') as f:
    content = f.read()

# Track replacements
replacements = 0

# Arrow left (multiple sizes)
patterns = [
    (r'<svg leftIcon class="w-[\d.]+ h-[\d.]+" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"/></svg>',
     '<ol-icon leftIcon name="arrow-left" />'),
    
    # Arrow right
    (r'<svg rightIcon class="w-[\d.]+ h-[\d.]+" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>',
     '<ol-icon rightIcon name="arrow-right" />'),
    
    # Arrow down
    (r'<svg leftIcon class="w-[\d.]+ h-[\d.]+" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 14l-7 7m0 0l-7-7m7 7V3"/></svg>',
     '<ol-icon leftIcon name="arrow-down" />'),
    
    # Heart (multiple sizes)
    (r'<svg class="w-[\d.]+ h-[\d.]+" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4\.318 6\.318a4\.5 4\.5 0 000 6\.364L12 20\.364l7\.682-7\.682a4\.5 4\.5 0 00-6\.364-6\.364L12 7\.636l-1\.318-1\.318a4\.5 4\.5 0 00-6\.364 0z"/></svg>',
     '<ol-icon name="heart" />'),
    
    # Document
    (r'<svg (leftIcon|rightIcon) class="w-[\d.]+ h-[\d.]+" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5\.586a1 1 0 01\.707\.293l5\.414 5\.414a1 1 0 01\.293\.707V19a2 2 0 01-2 2z"/></svg>',
     r'<ol-icon \1 name="document-text" />'),
    
    # Refresh
    (r'<svg rightIcon class="w-[\d.]+ h-[\d.]+" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h\.582m15\.356 2A8\.001 8\.001 0 004\.582 9m0 0H9m11 11v-5h-\.581m0 0a8\.003 8\.003 0 01-15\.357-2m15\.357 2H15"/></svg>',
     '<ol-icon rightIcon name="refresh" />'),
    
    # Fullscreen/expand
    (r'<svg leftIcon class="w-[\d.]+ h-[\d.]+" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4"/></svg>',
     '<ol-icon leftIcon name="fullscreen" />'),
    
    # Close X
    (r'<svg leftIcon class="w-[\d.]+ h-[\d.]+" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>',
     '<ol-icon leftIcon name="x" />'),
    
    # Plus
    (r'<svg class="w-[\d.]+ h-[\d.]+" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>',
     '<ol-icon name="plus" />'),
    
    # HTML5/shield logo (use code icon)
    (r'<svg class="(w-[\d.]+ h-[\d.]+) text-orange-500" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L2 5v6c0 5\.55 3\.84 10\.74 9 12 5\.16-1\.26 9-6\.45 9-12V5l-10-3z"/></svg>',
     r'<ol-icon name="code" class="\1 text-orange-500" />')
]

for pattern, replacement in patterns:
    matches = re.findall(pattern, content)
    if matches:
        replacements += len(matches)
        content = re.sub(pattern, replacement, content)

# Write back
with open('src/app/modules/docs/buttons-doc/buttons-doc.component.html', 'w', encoding='utf-8') as f:
    f.write(content)

print(f'Replaced {replacements} inline SVG instances with <ol-icon>')
print('Updated: buttons-doc.component.html')
