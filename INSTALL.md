# ScamShield Chrome Extension Installation Guide

## Prerequisites
- Google Chrome browser (latest version recommended)
- Basic computer knowledge
- Administrator access (for some systems)

## Method 1: Install Unpacked Extension (Development)

### Step 1: Download Extension Files
1. Download the ScamShield extension files
2. Extract the zip file to a folder (e.g., `scamshield/`)
3. Verify all files are present

### Step 2: Enable Developer Mode in Chrome
1. Open Chrome browser
2. Navigate to `chrome://extensions/`
3. Toggle **"Developer mode"** in the top right corner
4. The page will show additional options

### Step 3: Load the Extension
1. Click the **"Load unpacked"** button
2. Navigate to and select the `scamshield` folder
3. Click **"Select Folder"**
4. ScamShield should appear in your extensions list

### Step 4: Verify Installation
1. Look for ScamShield in the extensions list
2. Check that the extension is enabled (toggle is ON)
3. Look for the ScamShield icon (🛡️) in Chrome toolbar
4. Click the icon to open the popup

## Method 2: Install from Chrome Web Store

### Step 1: Find Extension
1. Open Chrome Web Store
2. Search for "ScamShield"
3. Look for the official ScamShield extension

### Step 2: Install Extension
1. Click **"Add to Chrome"**
2. Review permissions and click **"Add extension"**
3. Wait for installation to complete

### Step 3: Verify Installation
1. Check the Chrome toolbar for ScamShield icon
2. Open the popup to confirm it's working
3. Visit a test page to verify functionality

## Testing the Extension

### Test with Sample Pages
1. Open the provided test pages:
   - `test-pages/fake-job-scam.html` (should detect issues)
   - `test-pages/phishing-page.html` (should detect issues)
   - `test-pages/safe-website.html` (should show as safe)

2. Click the ScamShield icon to see results
3. Check that highlights appear on scam content
4. Verify trust score calculation

### Manual Testing Steps
1. Navigate to any website
2. Click the ScamShield icon
3. Click **"Rescan Page"** to trigger analysis
4. Review the results:
   - Trust score (0-100)
   - Risk level (Low/Medium/High)
   - Detected issues list
   - Explanation text

## Troubleshooting

### Extension Won't Load
**Problem**: Extension appears in list but doesn't work
**Solutions**:
- Refresh the page (F5)
- Restart Chrome browser
- Check Chrome console for errors (Ctrl+Shift+J)
- Verify manifest.json syntax

### Icon Not Visible
**Problem**: ScamShield icon not in toolbar
**Solutions**:
- Click the puzzle piece icon in Chrome toolbar
- Find ScamShield and click the pin icon
- Restart Chrome browser
- Check if extension is enabled

### Popup Not Working
**Problem**: Clicking icon shows blank popup
**Solutions**:
- Reload the extension (click reload button in extensions page)
- Check for JavaScript errors
- Verify popup.html and popup.js files exist
- Clear Chrome cache

### Scanning Not Working
**Problem**: Extension doesn't detect scam content
**Solutions**:
- Ensure scanning is enabled (toggle ON)
- Try rescanning the page
- Check console for debug messages
- Verify content.js is loaded

### Performance Issues
**Problem**: Extension slows down browser
**Solutions**:
- Disable on trusted sites
- Clear extension cache
- Reduce scan frequency in settings
- Report performance issues

## Reloading After Changes

### During Development
1. Make changes to extension files
2. Go to `chrome://extensions/`
3. Find ScamShield in the list
4. Click the reload button (circular arrow)
5. Refresh the webpage to test changes

### Automatic Reload
For frequent development:
1. Install Chrome Extension Reloader extension
2. Set up automatic reload
3. Changes will apply automatically

## Security Considerations

### Permissions Review
ScamShield requests:
- **storage**: Save settings and scan results
- **activeTab**: Access current tab content
- **scripting**: Inject content scripts

### Data Privacy
- All processing happens locally
- No data sent to external servers
- Scan history stored locally only
- Can be cleared at any time

## Uninstallation

### Remove Extension
1. Go to `chrome://extensions/`
2. Find ScamShield in the list
3. Click **"Remove"**
4. Confirm removal
5. Extension will be completely uninstalled

### Clear Data
Before uninstalling, you may want to:
1. Open ScamShield popup
2. Check if there's a clear data option
3. Manually clear Chrome storage if needed

## Getting Help

### Debug Mode
Enable debug logging:
1. Open `content.js`
2. Set `debugMode: true` (line 9)
3. Reload extension
4. Check browser console for detailed logs

### Report Issues
If you encounter problems:
1. Document the issue with screenshots
2. Check browser console for errors
3. Note the website where issue occurs
4. Report through GitHub issues or support email

### Community Support
- GitHub repository for bug reports
- Chrome Web Store reviews
- Developer documentation

## Advanced Configuration

### Custom Patterns
Advanced users can modify detection patterns:
1. Open `utils/patterns.js`
2. Add or modify regex patterns
3. Reload extension
4. Test on sample pages

### Performance Tuning
Adjust scan settings:
1. Modify scan delay in content.js
2. Change cache size limits
3. Adjust batch processing sizes
4. Monitor performance impact

## Keyboard Shortcuts

### Default Shortcuts
- **Ctrl+R** (or Cmd+R on Mac): Rescan current page
- **Ctrl+H** (or Cmd+H): Toggle highlights
- **Space**: Toggle scanning on/off

### Custom Shortcuts
1. Go to `chrome://extensions/shortcuts`
2. Find ScamShield
3. Customize keyboard shortcuts
4. Save changes

## Next Steps

After successful installation:
1. Test on various websites
2. Customize settings if needed
3. Enable automatic scanning
4. Check for updates regularly
5. Provide feedback for improvements

Enjoy safer browsing with ScamShield! 🛡️
