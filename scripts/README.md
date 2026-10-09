# Scripts

## convert-icons-to-json.js

Converts TypeScript icon files to consolidated JSON format to improve ng-packagr build performance.

### Usage

```bash
# Convert all collections (production mode)
node scripts/convert-icons-to-json.js

# Dry run - preview without writing files
node scripts/convert-icons-to-json.js --dry-run

# Test mode - process only first 5 files per collection
node scripts/convert-icons-to-json.js --test
```

### What it does

1. Reads all TypeScript icon files from `projects/olkit/src/lib/icon/collections/{collection}/`
2. Extracts SVG strings from each file
3. Creates consolidated JSON files: `{collection}.json`
4. Reduces 13,847+ TypeScript files → 4 JSON files

### Results

- **solar.json**: 8,931 icons
- **mynaui.json**: 2,660 icons
- **lucide.json**: 1,847 icons
- **olkit.json**: 453 icons
- **Total size**: ~14.5 MB (all 4 JSON files combined)

### Benefits

- Significantly reduces ng-packagr memory usage
- Faster build times (23s vs previous timeout issues)
- Cleaner repository structure
- Same runtime performance with lazy-loaded JSON
