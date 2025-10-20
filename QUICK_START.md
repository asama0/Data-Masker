# Quick Start Guide

## 🚀 Get Started in 3 Steps

### 1. Install Dependencies
```bash
npm install
```

### 2. Run the Application
```bash
npm run dev
```

### 3. Open in Browser
Navigate to: `http://localhost:5173`

---

## ⚡ First Test

1. Enable **ML-Powered Detection** (checkbox at top)
2. Wait for "ML model ready" (2-5 seconds)
3. Paste this example:

```
Contact Ahmed Al Balushi at ahmed@email.com
He works at Oman Air Corporation in Muscat.
Call +968 9123 4567
Meeting on January 15, 2025
SSN: 123-45-6789
Credit Card: 4532-1234-5678-9010
API Key: AKIAIOSFODNN7EXAMPLE
```

4. Click **"Mask Sensitive Data"**
5. See all data masked automatically! 🎉

---

## 📊 What You'll See

**Detection Statistics:**
- Total Detections: ~10+
- Confidence: 85-98%
- Types: Person, Email, Phone, Location, etc.

**Masked Output:**
```
Contact [PERSON_1] at [EMAILS_1]
He works at [ORGANIZATION_1] in [LOCATION_1].
Call [PHONES_1]
Meeting on [DATE_1]
SSN: [SSN_1]
Credit Card: [CREDITCARDS_1]
API Key: [AWSACCESSKEYS_1]
```

---

## 🎯 Key Features

### Real ML Detection
- ✅ Automatically finds names, companies, locations
- ✅ Uses TensorFlow.js + NLP
- ✅ 75-95% accuracy

### 40+ Pattern Types
- Emails, Phones, SSN
- Credit Cards, IBAN, Crypto
- API Keys, AWS, GitHub Tokens
- IPs, MAC, URLs
- And more!

### Custom Patterns
- Add your own regex
- Domain-specific data
- Easy configuration

### Privacy First
- 100% client-side
- No data sent to servers
- Works offline (after first load)

---

## 🛠️ Common Tasks

### Mask Personal Data
Enable: Emails, Phones, SSN, Addresses, Dates

### Mask Financial Data
Enable: Credit Cards, IBAN, Bank Accounts, Crypto

### Mask Technical Secrets
Enable: API Keys, AWS Keys, GitHub Tokens, IPs

### Use ML for Names
Enable: ML-Powered Detection

### Add Custom Pattern
1. Click "Show Advanced Options"
2. Find "Custom Regex Patterns"
3. Click "+ Add Pattern"

---

## 📖 Full Documentation

- **[README.md](README.md)** - Complete feature list
- **[SETUP_GUIDE.md](SETUP_GUIDE.md)** - Detailed setup and troubleshooting
- **[EXAMPLES.md](EXAMPLES.md)** - 10+ real-world examples

---

## 🆘 Need Help?

### ML Model Won't Load?
- Check internet connection
- Refresh the page
- Check browser console (F12)

### Pattern Not Working?
- Verify pattern is enabled (checkbox)
- Test regex at regex101.com
- Check EXAMPLES.md for format

### Slow Performance?
- Disable ML for large texts
- Reduce enabled patterns
- Process in smaller chunks

---

## 🎨 Pro Tips

1. **Start Simple**: Enable only what you need
2. **Test First**: Use example text to verify
3. **Review Output**: Check masking reference
4. **Layer Protection**: Use multiple pattern types
5. **Save Config**: Note which settings work for you

---

**Ready?** Run `npm run dev` and start masking! 🔒
