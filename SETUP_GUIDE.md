# Setup Guide - Advanced Data Masking Tool

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

This will install:
- TensorFlow.js (for ML capabilities)
- Compromise NLP library
- React and required UI libraries

### 2. Run the Development Server

```bash
npm run dev
```

The application will start at `http://localhost:5173` (or another port if 5173 is busy).

### 3. Build for Production

```bash
npm run build
```

This creates an optimized production build in the `dist` folder.

## First Time Setup

### Testing the ML Model

1. Open the application
2. Click the **ML-Powered Detection** checkbox
3. Wait for "ML model ready" message (2-5 seconds)
4. Paste the example text:

```
John Smith works at Google Inc in New York.
Contact him at john.smith@gmail.com or +1-555-123-4567.
Meeting on January 15, 2025.
SSN: 123-45-6789
```

5. Click "Mask Sensitive Data"
6. You should see all entities detected and masked!

### Understanding the Output

After masking, you'll see:
- **Detection Statistics**: Total detections, confidence score, breakdown by type
- **Masking Reference**: List of all masked items with:
  - Placeholder (e.g., `[PERSON_1]`)
  - Type (e.g., `PERSON`)
  - Confidence percentage (e.g., `85%`)
  - Original value (blur by default, toggle with "Show Original")

## Configuration Options

### Quick Options (Always Visible)
These are the most commonly used patterns:
- ✅ Emails
- ✅ Phones
- ✅ SSN
- ✅ Credit Cards
- ✅ Addresses
- ✅ Dates
- ✅ API Keys
- ✅ Custom Names

### Advanced Options (Click "Show Advanced Options")
Additional 25+ detection types including:
- IPv4/IPv6 addresses
- Passports, Driver's Licenses
- Bank accounts, IBAN
- MAC addresses
- AWS/GitHub tokens
- Cryptocurrency addresses
- And more...

### ML-Powered Detection
When enabled, automatically detects:
- Person names (John Smith, Ahmed Al-Balushi, etc.)
- Organizations (Google Inc, Microsoft Corp, etc.)
- Locations (New York, Muscat, Dubai, etc.)
- Dates (multiple formats)
- Money amounts ($100, 50 OMR, etc.)

## Creating Custom Patterns

### Example 1: Employee IDs

1. Click "Show Advanced Options"
2. Find "Custom Regex Patterns" section
3. Click "+ Add Pattern"
4. Enter:
   - Name: `Employee ID`
   - Pattern: `EMP-\d{6}`
   - Description: `Company employee IDs`

Now text like `EMP-123456` will be detected and masked as `[CUSTOM_1_1]`

### Example 2: Project Codes

- Name: `Project Code`
- Pattern: `PROJ-[A-Z]{3}-\d{4}`
- Description: `Internal project codes`

Matches: `PROJ-ABC-1234`, `PROJ-XYZ-5678`

### Example 3: Custom Phone Format

- Name: `Custom Phone`
- Pattern: `\(\d{3}\) \d{3}-\d{4}`
- Description: `US phone format with parentheses`

Matches: `(555) 123-4567`

## Regex Pattern Tips

### Common Regex Elements

| Pattern | Meaning | Example |
|---------|---------|---------|
| `\d` | Any digit (0-9) | `\d{3}` matches `123` |
| `\d{n}` | Exactly n digits | `\d{4}` matches `1234` |
| `\d{n,m}` | Between n and m digits | `\d{3,5}` matches `123` or `12345` |
| `[A-Z]` | Uppercase letter | `[A-Z]{2}` matches `AB` |
| `[a-z]` | Lowercase letter | `[a-z]+` matches `abc` |
| `[0-9]` | Same as `\d` | `[0-9]{3}` matches `123` |
| `\w` | Word character (a-z, A-Z, 0-9, _) | `\w+` matches `user_123` |
| `\s` | Whitespace | `\d\s\d` matches `1 2` |
| `+` | One or more | `\d+` matches `1` or `123456` |
| `*` | Zero or more | `\d*` matches `` or `123` |
| `?` | Optional | `\d?` matches `` or `1` |
| `\b` | Word boundary | `\bcat\b` matches `cat` not `category` |
| `^` | Start of string | `^abc` matches `abc...` |
| `$` | End of string | `xyz$` matches `...xyz` |
| `\|` | OR operator | `cat\|dog` matches `cat` or `dog` |
| `()` | Grouping | `(abc)+` matches `abc` or `abcabc` |
| `[^]` | NOT | `[^0-9]` matches any non-digit |

### Example Patterns

**Serial Numbers:**
```regex
SN-[A-Z0-9]{8}
```
Matches: `SN-ABC12345`, `SN-XYZ98765`

**License Plates (US):**
```regex
[A-Z]{3}-\d{4}
```
Matches: `ABC-1234`

**Order Numbers:**
```regex
ORD\d{10}
```
Matches: `ORD1234567890`

**Custom Email Domain:**
```regex
\b[A-Za-z0-9._%+-]+@company\.com\b
```
Matches: `user@company.com` (only company.com domain)

**Reference Numbers:**
```regex
REF-\d{4}-\d{4}
```
Matches: `REF-1234-5678`

## Troubleshooting

### ML Model Won't Load

**Issue**: "Error loading model" message

**Solutions**:
1. Check browser console for specific errors
2. Ensure stable internet connection (first load downloads models)
3. Try refreshing the page
4. Clear browser cache
5. Use a supported browser (Chrome, Firefox, Edge)

### Pattern Not Detecting

**Issue**: Your custom pattern isn't finding matches

**Debug Steps**:
1. Test your regex at [regex101.com](https://regex101.com)
2. Enable JavaScript flavor
3. Use `g` flag for global matching
4. Check for escaped special characters
5. Verify word boundaries (`\b`) if needed

### Performance Issues

**Issue**: Slow detection on large texts

**Solutions**:
1. Disable ML Detection for very large texts (>10,000 words)
2. Reduce number of enabled pattern types
3. Process text in smaller chunks
4. Close other browser tabs to free memory

### False Positives

**Issue**: Non-sensitive data being masked

**Solutions**:
1. Use more specific patterns
2. Add word boundaries `\b` around patterns
3. Disable overly broad detection types
4. Use ML detection which has context awareness

### False Negatives

**Issue**: Sensitive data not being detected

**Solutions**:
1. Enable ML Detection for better coverage
2. Add custom patterns for your specific data format
3. Check if pattern type is enabled
4. Verify data format matches expected patterns

## Performance Tips

### For Large Documents (>5000 words):

1. **Disable ML Detection**: Pattern matching is much faster
2. **Select Only Needed Types**: Uncheck unnecessary detection types
3. **Process in Chunks**: Break large documents into sections
4. **Close Other Tabs**: Free up browser memory

### For Maximum Accuracy:

1. **Enable ML Detection**: Best entity recognition
2. **Use Custom Names List**: For known sensitive names
3. **Add Custom Patterns**: For domain-specific data
4. **Review Output**: Check masking reference for accuracy

### For Best User Experience:

1. **Start Simple**: Enable only common types (emails, phones, SSN)
2. **Progressive Enhancement**: Add more types as needed
3. **Test with Examples**: Use provided sample text first
4. **Save Configurations**: Note which patterns work for your use case

## Browser DevTools

### Checking ML Model Status

Open browser console (F12) and look for:
- `Loading Compromise NLP...` - Model loading started
- `Compromise NLP ready` - Model loaded successfully
- `Hybrid model loaded successfully` - Full system ready

### Debugging Pattern Matches

Console will show:
- Number of entities detected
- Detection errors (if any)
- Custom pattern errors

### Memory Usage

In Chrome DevTools:
1. Open Performance tab
2. Click "Garbage collect"
3. Check Memory usage
4. Should be < 200MB with ML loaded

## Advanced Usage

### Chaining Multiple Masks

For multi-stage masking:
1. Mask with ML Detection first
2. Copy output
3. Create custom patterns for specific format
4. Mask again with custom patterns

### Export Configuration

To save your settings:
1. Note which checkboxes are enabled
2. Save custom patterns (write them down)
3. Create a preset list for your use case

### Integration Tips

To integrate into your workflow:
1. Use as pre-processing step before sharing logs
2. Mask data before posting to forums/support
3. Sanitize test data for demonstrations
4. Clean datasets for analysis

## Security Best Practices

1. **Always Review Output**: Check masking reference before sharing
2. **Test with Known Data**: Verify accuracy with sample data
3. **Layer Protection**: Use multiple detection types
4. **Manual Check**: Review final output visually
5. **Context Matters**: Some data needs domain knowledge to identify

## Need Help?

### Common Questions

**Q: Can I undo masking?**
A: Yes, if you keep the masking reference. Toggle "Show Original" to see mapping.

**Q: Is my data sent anywhere?**
A: No, all processing is client-side in your browser.

**Q: Can I use this offline?**
A: After first load (which downloads ML models), most functionality works offline.

**Q: How accurate is ML detection?**
A: 75-95% depending on entity type. Always review output.

**Q: Can I add my own ML model?**
A: Advanced users can modify `ml-detector.ts` to integrate custom models.

---

**Ready to Start?**

Run `npm run dev` and open http://localhost:5173

Try the example text and explore the features!
