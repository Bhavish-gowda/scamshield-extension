# ScamShield Extension Packaging Guide

## Step 1: Clean and Prepare Files

### Remove Unnecessary Files
```bash
# Remove development files
rm -rf test-pages/
rm -rf node_modules/
rm *.log
rm .DS_Store

# Remove backup files
rm *~
rm *.bak
```

### Required File Structure
```
scamshield/
├── manifest.json
├── content.js
├── background.js
├── popup.html
├── popup.css
├── popup.js
├── utils/
│   ├── patterns.js
│   ├── scoring.js
│   └── explainer.js
├── icons/
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── README.md
```

## Step 2: Verify File Integrity

### Check All Required Files
- [ ] `manifest.json` - Extension manifest
- [ ] `content.js` - Content script
- [ ] `background.js` - Service worker
- [ ] `popup.html` - Popup interface
- [ ] `popup.css` - Popup styles
- [ ] `popup.js` - Popup functionality
- [ ] `utils/patterns.js` - Detection patterns
- [ ] `utils/scoring.js` - Score calculation
- [ ] `utils/explainer.js` - Explanation generator
- [ ] `icons/icon16.png` - 16x16 icon
- [ ] `icons/icon48.png` - 48x48 icon
- [ ] `icons/icon128.png` - 128x128 icon

### Validate JSON Files
```bash
# Check manifest.json syntax
python -m json.tool manifest.json

# Or use node
node -e "console.log(JSON.parse(require('fs').readFileSync('manifest.json', 'utf8')))"
```

## Step 3: Create Extension Package

### Method A: Using Command Line
```bash
# Navigate to extension directory
cd scamshield/

# Create zip package (exclude unnecessary files)
zip -r scamshield-v1.0.0.zip . -x "*.DS_Store" "*.log" "test-pages/*"

# Verify zip contents
unzip -l scamshield-v1.0.0.zip
```

### Method B: Using File Manager
1. Select all required files and folders
2. Right-click → Compress/Zip
3. Name it `scamshield-v1.0.0.zip`
4. Verify the zip contains the correct structure

## Step 4: Final Validation

### Check Zip Structure
The zip should extract to:
```
scamshield/
├── manifest.json
├── content.js
├── background.js
├── popup.html
├── popup.css
├── popup.js
├── utils/
│   ├── patterns.js
│   ├── scoring.js
│   └── explainer.js
└── icons/
    ├── icon16.png
    ├── icon48.png
    └── icon128.png
```

### File Size Check
- Total package size: < 5MB (Chrome Web Store limit)
- Individual files: < 1MB each
- Icons: Optimized PNG format

## Step 5: Test Package

### Local Testing
1. Unzip the package to a test location
2. Load in Chrome Developer Mode
3. Verify all functionality works
4. Check console for errors

### Cross-browser Testing
- [ ] Chrome (primary target)
- [ ] Edge (Chromium-based)
- [ ] Opera (Chromium-based)

## Step 6: Prepare for Distribution

### Version Management
- Update version in `manifest.json`
- Update changelog
- Tag release in Git (if applicable)

### Documentation
- Update README.md
- Prepare screenshots
- Write release notes

## Common Issues and Solutions

### Issue: Extension won't load
**Solution**: Check manifest.json syntax and permissions

### Issue: Icons not displaying
**Solution**: Verify icon paths and file formats

### Issue: Popup not working
**Solution**: Check for JavaScript errors in popup

### Issue: Content script not injecting
**Solution**: Verify match patterns in manifest

## Final Checklist Before Upload

- [ ] All files included in zip
- [ ] Correct file structure maintained
- [ ] No development files included
- [ ] JSON files are valid
- [ ] Icons are optimized
- [ ] Extension works in test environment
- [ ] Version number updated
- [ ] Documentation updated

## Package Naming Convention

```
scamshield-v[version].zip
Example: scamshield-v1.0.0.zip
```

## Storage Locations

### Development
- Local development folder
- Git repository

### Distribution
- Chrome Web Store Developer Dashboard
- GitHub Releases
- Backup storage (Google Drive, Dropbox)
