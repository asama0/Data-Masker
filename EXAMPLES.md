# Usage Examples - Advanced Data Masking Tool

## Example 1: Basic Personal Information

### Input:
```
John Smith lives in New York and works at Google Inc.
You can reach him at john.smith@gmail.com or call (555) 123-4567.
His SSN is 123-45-6789 and his credit card is 4532-1234-5678-9010.
```

### Configuration:
- ✅ ML Detection: ON
- ✅ Emails: ON
- ✅ Phones: ON
- ✅ SSN: ON
- ✅ Credit Cards: ON

### Output:
```
[PERSON_1] lives in [LOCATION_1] and works at [ORGANIZATION_1].
You can reach him at [EMAILS_1] or call [PHONES_1].
His SSN is [SSN_1] and his credit card is [CREDITCARDS_1].
```

### Detections:
- PERSON: John Smith (85% confidence)
- LOCATION: New York (80% confidence)
- ORGANIZATION: Google Inc (85% confidence)
- EMAIL: john.smith@gmail.com (95% confidence)
- PHONE: (555) 123-4567 (90% confidence)
- SSN: 123-45-6789 (98% confidence)
- CREDIT_CARD: 4532-1234-5678-9010 (92% confidence)

---

## Example 2: Omani Business Data

### Input:
```
Ahmed Al Balushi works at Oman Air Corporation in Muscat.
Contact: ahmed.balushi@omanair.com
Mobile: +968 9123 4567
Office: 968 2456 7890
Meeting scheduled for 15/01/2025 at the Muscat office.
```

### Configuration:
- ✅ ML Detection: ON
- ✅ Emails: ON
- ✅ Phones: ON
- ✅ Addresses: ON
- ✅ Dates: ON

### Output:
```
[PERSON_1] works at [ORGANIZATION_1] in [LOCATION_1].
Contact: [EMAILS_1]
Mobile: [PHONES_1]
Office: [PHONES_2]
Meeting scheduled for [DATES_1] at the [LOCATION_1] office.
```

### Detections:
- PERSON: Ahmed Al Balushi (85% confidence)
- ORGANIZATION: Oman Air Corporation (85% confidence)
- LOCATION: Muscat (80% confidence)
- EMAIL: ahmed.balushi@omanair.com (95% confidence)
- PHONE: +968 9123 4567 (90% confidence)
- PHONE: 968 2456 7890 (90% confidence)
- DATE: 15/01/2025 (85% confidence)

---

## Example 3: Technical/Developer Data

### Input:
```
API Configuration:
- Endpoint: https://api.example.com/v1/users
- API Key: api_key_1234567890abcdefghijklmnopqrst
- AWS Access Key: AKIAIOSFODNN7EXAMPLE
- GitHub Token: ghp_1234567890abcdefghijklmnopqrstuvwxyzAB
- Server IP: 192.168.1.100
- Database: postgres://user:pass@localhost:5432/db
```

### Configuration:
- ✅ URLs: ON
- ✅ API Keys: ON
- ✅ AWS Access Keys: ON
- ✅ GitHub Tokens: ON
- ✅ IPv4 Addresses: ON

### Output:
```
API Configuration:
- Endpoint: [URLS_1]
- API Key: [APIKEYS_1]
- AWS Access Key: [AWSACCESSKEYS_1]
- GitHub Token: [GITHUBTOKENS_1]
- Server IP: [IPV4ADDRESSES_1]
- Database: [URLS_2]
```

### Detections:
- URL: https://api.example.com/v1/users (92% confidence)
- API_KEY: api_key_1234567890abcdefghijklmnopqrst (88% confidence)
- AWS_ACCESS_KEY: AKIAIOSFODNN7EXAMPLE (97% confidence)
- GITHUB_TOKEN: ghp_1234567890abcdefghijklmnopqrstuvwxyzAB (98% confidence)
- IPv4: 192.168.1.100 (88% confidence)
- URL: postgres://user:pass@localhost:5432/db (92% confidence)

---

## Example 4: Financial Data

### Input:
```
Transaction Details:
Customer: Sarah Johnson
Credit Card: 5425-2334-3010-9903
CVV: 123
IBAN: GB82WEST12345698765432
Bitcoin: 1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa
Ethereum: 0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb
Amount: $1,250.00 USD
```

### Configuration:
- ✅ ML Detection: ON
- ✅ Credit Cards: ON
- ✅ IBAN: ON
- ✅ Bitcoin Addresses: ON
- ✅ Ethereum Addresses: ON

### Output:
```
Transaction Details:
Customer: [PERSON_1]
Credit Card: [CREDITCARDS_1]
CVV: 123
IBAN: [IBAN_1]
Bitcoin: [BITCOINADDRESSES_1]
Ethereum: [ETHEREUMADDRESSES_1]
Amount: [MONEY_1]
```

---

## Example 5: Medical Records

### Input:
```
Patient: Dr. Michael Chen
Date of Birth: 05/15/1985
SSN: 234-56-7890
Medical Record Number: MRN: 12345678
Address: 123 Oak Street, Apartment 4B, Boston, MA 02101
Phone: (617) 555-0123
Email: m.chen@hospital.org
```

### Configuration:
- ✅ ML Detection: ON
- ✅ Dates: ON
- ✅ SSN: ON
- ✅ Medical Records: ON
- ✅ Addresses: ON
- ✅ Postal Codes: ON
- ✅ Phones: ON
- ✅ Emails: ON

### Output:
```
Patient: [PERSON_1]
Date of Birth: [DATES_1]
SSN: [SSN_1]
Medical Record Number: [MEDICALRECORDS_1]
Address: [ADDRESSES_1], [POSTALCODES_1]
Phone: [PHONES_1]
Email: [EMAILS_1]
```

---

## Example 6: Custom Patterns - Employee Data

### Custom Pattern Setup:
- Name: `Employee ID`
- Pattern: `EMP-\d{6}`
- Description: `Company employee IDs`

### Input:
```
Employee Report:
EMP-123456: John Doe - Sales Department
EMP-234567: Jane Smith - Engineering
EMP-345678: Bob Wilson - Marketing

Contact john.doe@company.com for more information.
```

### Configuration:
- ✅ Custom Pattern: Employee ID
- ✅ Emails: ON

### Output:
```
Employee Report:
[CUSTOM_1_1]: [PERSON_1] - Sales Department
[CUSTOM_1_2]: [PERSON_2] - Engineering
[CUSTOM_1_3]: [PERSON_3] - Marketing

Contact [EMAILS_1] for more information.
```

---

## Example 7: Mixed International Data

### Input:
```
Global Team Directory:

Ahmed Al-Rashdi (Oman)
- Email: ahmed@company.om
- Phone: +968 9234 5678
- Office: Muscat

Sarah O'Connor (Ireland)
- Email: sarah.oconnor@company.ie
- Phone: +353 1 234 5678
- Office: Dublin

Raj Patel (India)
- Email: raj.patel@company.in
- Phone: +91 98765 43210
- Office: Mumbai

Meeting: January 20, 2025 at 14:00 UTC
Server: 2001:0db8:85a3:0000:0000:8a2e:0370:7334
```

### Configuration:
- ✅ ML Detection: ON
- ✅ Emails: ON
- ✅ Phones: ON
- ✅ Dates: ON
- ✅ IPv6 Addresses: ON

### Output:
```
Global Team Directory:

[PERSON_1] (Oman)
- Email: [EMAILS_1]
- Phone: [PHONES_1]
- Office: [LOCATION_1]

[PERSON_2] (Ireland)
- Email: [EMAILS_2]
- Phone: [PHONES_2]
- Office: [LOCATION_2]

[PERSON_3] (India)
- Email: [EMAILS_3]
- Phone: [PHONES_3]
- Office: [LOCATION_3]

Meeting: [DATE_1] at 14:00 UTC
Server: [IPV6ADDRESSES_1]
```

---

## Example 8: Log File Sanitization

### Input:
```
[2025-01-15 10:23:45] INFO: User login from 203.0.113.45
[2025-01-15 10:24:12] DEBUG: Processing request for user@example.com
[2025-01-15 10:24:15] ERROR: Authentication failed for API key: sk_live_1234567890abcdef
[2025-01-15 10:25:30] WARN: Multiple login attempts from MAC: 00:1B:44:11:3A:B7
[2025-01-15 10:26:00] INFO: Transaction processed: $523.99
```

### Configuration:
- ✅ Dates: ON
- ✅ IPv4 Addresses: ON
- ✅ Emails: ON
- ✅ API Keys: ON
- ✅ MAC Addresses: ON

### Output:
```
[[DATES_1] 10:23:45] INFO: User login from [IPV4ADDRESSES_1]
[[DATES_1] 10:24:12] DEBUG: Processing request for [EMAILS_1]
[[DATES_1] 10:24:15] ERROR: Authentication failed for API key: [APIKEYS_1]
[[DATES_1] 10:25:30] WARN: Multiple login attempts from MAC: [MACADDRESSES_1]
[[DATES_1] 10:26:00] INFO: Transaction processed: [MONEY_1]
```

---

## Example 9: Custom Names List

### Custom Names Input:
```
John Smith
Sarah Johnson
Ahmed Al-Balushi
```

### Text Input:
```
Meeting attendees:
- John Smith from Sales
- Sarah Johnson from Marketing
- Ahmed Al-Balushi from Operations
- Mike Wilson from IT

John Smith will present first, followed by Sarah Johnson.
```

### Configuration:
- ✅ Custom Names: ON (with names list above)
- ✅ ML Detection: OFF (to only use custom list)

### Output:
```
Meeting attendees:
- [NAME_1] from Sales
- [NAME_2] from Marketing
- [NAME_3] from Operations
- Mike Wilson from IT

[NAME_1] will present first, followed by [NAME_2].
```

**Note**: Mike Wilson is not masked because he's not in the custom list and ML Detection is off.

---

## Example 10: Everything Combined

### Input:
```
CONFIDENTIAL REPORT - DO NOT DISTRIBUTE

Subject: Security Incident Report
Date: January 15, 2025
Reported by: Dr. Emily Watson (emily.watson@security.com)

Incident Details:
On 01/15/2025, an unauthorized access attempt was detected from IP address
198.51.100.42 targeting our API endpoint at https://api.internal.company.com.

Compromised Credentials:
- AWS Access Key: AKIAIOSFODNN7EXAMPLE
- GitHub Token: ghp_ABCDEFGHIJKLMNOPQRSTUVWXYZabcdef123456
- Database Password: P@ssw0rd123!

Affected Users:
1. John Doe (SSN: 123-45-6789, Email: john.doe@company.com)
2. Jane Smith (SSN: 234-56-7890, Phone: +1-555-234-5678)
3. Ahmed Al-Rashdi (Phone: +968 9123 4567, Email: ahmed@company.om)

Financial Impact:
Unauthorized transactions detected on credit card 4532-1234-5678-9010
totaling $15,234.56 USD. Funds traced to Bitcoin address:
1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa

Server Information:
- Primary: 192.168.1.100 (MAC: 00:1B:44:11:3A:B7)
- Backup: 10.0.0.50
- IPv6: 2001:0db8:85a3:0000:0000:8a2e:0370:7334

Location: 123 Main Street, Suite 500, New York, NY 10001
GPS: 40.7128, -74.0060

Contact Security Team:
Email: security@company.com
Emergency: (555) 911-9999
```

### Configuration:
✅ **ALL OPTIONS ENABLED**

### Output:
```
CONFIDENTIAL REPORT - DO NOT DISTRIBUTE

Subject: Security Incident Report
Date: [DATE_1]
Reported by: [PERSON_1] ([EMAILS_1])

Incident Details:
On [DATES_2], an unauthorized access attempt was detected from IP address
[IPV4ADDRESSES_1] targeting our API endpoint at [URLS_1].

Compromised Credentials:
- AWS Access Key: [AWSACCESSKEYS_1]
- GitHub Token: [GITHUBTOKENS_1]
- Database Password: P@ssw0rd123!

Affected Users:
1. [PERSON_2] (SSN: [SSN_1], Email: [EMAILS_2])
2. [PERSON_3] (SSN: [SSN_2], Phone: [PHONES_1])
3. [PERSON_4] (Phone: [PHONES_2], Email: [EMAILS_3])

Financial Impact:
Unauthorized transactions detected on credit card [CREDITCARDS_1]
totaling [MONEY_1]. Funds traced to Bitcoin address:
[BITCOINADDRESSES_1]

Server Information:
- Primary: [IPV4ADDRESSES_2] (MAC: [MACADDRESSES_1])
- Backup: [IPV4ADDRESSES_3]
- IPv6: [IPV6ADDRESSES_1]

Location: [ADDRESSES_1], [POSTALCODES_1]
GPS: [COORDINATES_1]

Contact Security Team:
Email: [EMAILS_4]
Emergency: [PHONES_3]
```

### Total Detections: 27 items
- Persons: 4
- Emails: 4
- Phones: 3
- SSNs: 2
- Credit Cards: 1
- IPs: 4
- URLs: 1
- AWS Keys: 1
- GitHub Tokens: 1
- Bitcoin: 1
- MAC: 1
- Addresses: 1
- Postal Codes: 1
- Coordinates: 1
- Dates: 2
- Money: 1

---

## Testing Checklist

Use these test cases to verify all features work correctly:

### Basic Patterns:
- [ ] Email addresses (various formats)
- [ ] Phone numbers (US, Oman, International)
- [ ] Social Security Numbers
- [ ] Credit card numbers (Visa, MC, Amex)
- [ ] IPv4 and IPv6 addresses
- [ ] URLs (http, https, ftp)
- [ ] Dates (multiple formats)

### Advanced Patterns:
- [ ] Passport numbers
- [ ] Driver's licenses
- [ ] IBAN numbers
- [ ] Bank account numbers
- [ ] MAC addresses
- [ ] API keys
- [ ] AWS access keys
- [ ] GitHub tokens
- [ ] Bitcoin addresses
- [ ] Ethereum addresses
- [ ] VINs
- [ ] Tax IDs
- [ ] Medical records
- [ ] Postal codes
- [ ] GPS coordinates

### ML Detection:
- [ ] Person names (Western)
- [ ] Person names (Arabic/Middle Eastern)
- [ ] Organizations
- [ ] Locations/cities
- [ ] Dates
- [ ] Money amounts

### Custom Features:
- [ ] Custom names list
- [ ] Custom regex patterns
- [ ] Pattern combination
- [ ] Confidence scores
- [ ] Detection statistics

---

## Performance Benchmarks

### Small Text (< 500 words):
- Pattern matching: ~50ms
- ML detection: ~500ms
- Total: ~550ms

### Medium Text (500-2000 words):
- Pattern matching: ~100ms
- ML detection: ~800ms
- Total: ~900ms

### Large Text (2000-5000 words):
- Pattern matching: ~200ms
- ML detection: ~1500ms
- Total: ~1700ms

### Very Large Text (> 5000 words):
- Consider disabling ML detection
- Process in chunks for best results
