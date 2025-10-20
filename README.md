# Advanced Data Masking Tool

An AI-powered, privacy-focused data masking tool that uses **real machine learning models** and **advanced regex patterns** to detect and mask sensitive information in text.

## Features

### 🤖 Real Machine Learning Detection
- **TensorFlow.js Integration**: Uses actual ML models for Named Entity Recognition (NER)
- **Compromise NLP**: Lightweight but powerful NLP library for entity extraction
- **Hybrid Approach**: Combines multiple ML techniques for best accuracy
- **Entity Types Detected**:
  - Person names (with support for Arabic, Western naming conventions)
  - Organizations and companies
  - Locations and cities
  - Dates in multiple formats
  - Money and currency amounts

### 🔍 40+ Advanced Regex Patterns
Comprehensive detection for:

**Personal Information:**
- Social Security Numbers (US)
- Passport numbers (international patterns)
- Driver's licenses
- National ID numbers
- Medical record numbers
- Tax ID numbers

**Contact Information:**
- Email addresses (RFC-compliant)
- Phone numbers (Oman: +968, US, International)
- Street addresses (US/UK patterns)
- GPS coordinates
- Postal codes (US ZIP, UK, Canada)

**Financial Data:**
- Credit cards (Visa, Mastercard, Amex, Discover)
- IBAN numbers
- Bank account numbers
- CVV codes
- Bitcoin addresses
- Ethereum addresses

**Technical Data:**
- IPv4 addresses
- IPv6 addresses
- MAC addresses
- URLs
- API keys (generic patterns)
- AWS access keys
- GitHub tokens

**Other:**
- Dates (multiple formats)
- Vehicle Identification Numbers (VIN)

### 🎨 Advanced Features

1. **Confidence Scores**: Each detection includes a confidence score (60-98%)
2. **Custom Regex Patterns**: Add your own patterns for domain-specific data
3. **Detection Statistics**: View analytics on what was detected
4. **Privacy-First**: All processing happens client-side
5. **Flexible Configuration**: Toggle individual detection types
6. **Custom Names List**: Manually specify names to mask

## Installation

```bash
# Install dependencies
npm install
```

### Dependencies:
- `@tensorflow/tfjs`: ^4.15.0 - Machine learning framework
- `@tensorflow-models/universal-sentence-encoder`: ^1.3.3 - Sentence embedding model
- `compromise`: ^14.10.0 - Lightweight NLP library
- `react`: ^18.2.0
- `lucide-react`: ^0.263.1 - Icons

## Usage

### Basic Usage

1. Enable the detection types you want (emails, phones, etc.)
2. Optionally enable **ML-Powered Detection** for intelligent entity recognition
3. Paste your text into the input field
4. Click "Mask Sensitive Data"
5. Copy the masked output

### ML Detection

When you enable ML Detection:
- The tool loads TensorFlow.js models (first time may take a few seconds)
- It uses Compromise NLP for fast, accurate entity detection
- Detects names, organizations, locations, and dates automatically
- Provides confidence scores for each detection

### Custom Patterns

1. Click "Show Advanced Options"
2. Scroll to "Custom Regex Patterns"
3. Click "+ Add Pattern"
4. Enter:
   - Pattern name (e.g., "Employee IDs")
   - Regex pattern (e.g., `EMP-\d{6}`)
   - Description

### Example Input

```
Contact Ahmed Al Balushi at ahmed@email.com
He works at Oman Air Corporation in Muscat.
Call +968 9123 4567 or email support@company.om
Meeting scheduled for January 15, 2025
SSN: 123-45-6789
Credit Card: 4532-1234-5678-9010
AWS Key: AKIAIOSFODNN7EXAMPLE
Bitcoin: 1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa
```

### Example Output

```
Contact [PERSON_1] at [EMAILS_1]
He works at [ORGANIZATION_1] in [LOCATION_1].
Call [PHONES_1] or email [EMAILS_2]
Meeting scheduled for [DATE_1]
SSN: [SSN_1]
Credit Card: [CREDITCARDS_1]
AWS Key: [AWSACCESSKEYS_1]
Bitcoin: [BITCOINADDRESSES_1]
```

## Architecture

### File Structure

```
maskin info/
├── data-masker.tsx          # Main React component
├── regex-patterns.ts        # Advanced regex pattern definitions
├── ml-detector.ts          # ML-based entity detection
├── package.json            # Dependencies
└── README.md              # This file
```

### How It Works

1. **Pattern-Based Detection**:
   - Uses optimized regex patterns for known data types
   - Each pattern has a confidence score based on reliability
   - Patterns are applied in order of specificity

2. **ML-Based Detection**:
   - Loads Compromise NLP library for lightweight NER
   - Can optionally load Universal Sentence Encoder for deeper analysis
   - Hybrid approach combines both methods
   - Removes duplicates and overlapping detections

3. **Masking Process**:
   - ML entities detected first
   - Custom names applied second
   - Regex patterns applied third
   - Custom regex patterns applied last
   - Each match is replaced with a placeholder like `[TYPE_N]`

4. **Confidence Scoring**:
   - High confidence (90-98%): Specific patterns like AWS keys, IBAN
   - Medium confidence (75-89%): Standard patterns like emails, credit cards
   - Lower confidence (60-74%): Generic patterns like passport numbers

## Pattern Confidence Scores

| Pattern Type | Confidence | Notes |
|-------------|-----------|-------|
| GitHub Tokens | 98% | Very specific format |
| AWS Access Keys | 97% | Unique prefix patterns |
| SSN (US) | 98% | Validated format |
| Ethereum Addresses | 95% | Checksummed format |
| Emails | 95% | RFC-compliant |
| IPv6 | 95% | Strict format |
| Credit Cards | 92% | Luhn validation possible |
| URLs | 92% | Well-defined format |
| IBAN | 90% | Country-specific validation |
| Bitcoin | 90% | Base58 encoding |
| MAC Addresses | 93% | Fixed format |
| Phone Numbers | 90% | International patterns |
| IPv4 | 88% | Common format |
| Dates | 85% | Multiple formats |
| Addresses | 75% | Contextual |
| Passports | 75% | Varies by country |
| VIN | 75% | 17-character format |
| Driver's Licenses | 70% | State-specific |
| Bank Accounts | 65% | Generic number patterns |
| Custom Patterns | 60% | User-defined |

## Security Considerations

### Privacy
- **Client-side only**: No data is sent to servers
- **No logging**: Nothing is stored or tracked
- **Browser-based**: Models and processing run entirely in your browser

### Use Cases
- Preparing data for sharing or testing
- Sanitizing logs before posting to forums
- Anonymizing documents
- GDPR/CCPA compliance preparation
- Security research and education

### Limitations
- Pattern-based detection can have false positives
- Context-dependent data may be missed
- Custom patterns require regex knowledge
- ML models need time to load initially

## Advanced Configuration

### Customizing Patterns

Edit `regex-patterns.ts` to add or modify patterns:

```typescript
export const advancedPatterns = {
  // Add your pattern
  myPattern: {
    pattern: /your-regex-here/g,
    description: "Description",
    examples: ["example1", "example2"],
    confidence: 0.85
  }
};
```

### Tuning ML Detection

Edit `ml-detector.ts` to adjust:
- Entity confidence thresholds
- Common word filters
- Pattern specificity
- Overlap resolution logic

## Browser Compatibility

- Chrome/Edge: ✅ Full support
- Firefox: ✅ Full support
- Safari: ✅ Full support (TensorFlow.js may be slower)
- Mobile browsers: ⚠️ Limited (memory constraints for ML models)

## Performance

- **Pattern matching**: Instant (< 100ms for typical text)
- **ML detection**: 500ms - 2s (depends on text length)
- **Initial model load**: 2-5s (cached after first load)
- **Memory usage**: ~50-200MB (with ML models loaded)

## Future Enhancements

- [ ] Export/import custom pattern configurations
- [ ] Batch processing for multiple files
- [ ] PDF and document format support
- [ ] More language support (Arabic, Chinese, etc.)
- [ ] Fine-tuned BERT models for better accuracy
- [ ] Browser extension version
- [ ] API mode for server-side deployment
- [ ] Pattern testing and validation UI

## Contributing

To add new detection patterns:
1. Add pattern to `regex-patterns.ts`
2. Test with various inputs
3. Determine appropriate confidence score
4. Add to options in `data-masker.tsx`

## License

This is a defensive security tool for protecting sensitive data. Use responsibly and ethically.

## Support

For issues or questions:
- Check the console for ML loading errors
- Ensure patterns are valid regex
- Test with example data first
- Verify browser compatibility

---

**Built with:**
- React + TypeScript
- TensorFlow.js
- Compromise NLP
- Tailwind CSS
- Lucide Icons

**Version:** 2.0.0 (Advanced ML + Regex Edition)
