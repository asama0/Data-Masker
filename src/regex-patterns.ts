/**
 * Advanced Regex Patterns for Sensitive Data Detection
 * Comprehensive patterns for various types of sensitive information
 */

export interface PatternConfig {
  pattern: RegExp;
  description: string;
  examples: string[];
  confidence: number; // 0-1 score for pattern reliability
}

export const advancedPatterns: Record<string, PatternConfig> = {
  // Email Patterns (Enhanced)
  emails: {
    pattern: /\b[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?\.)+[A-Za-z]{2,}\b/g,
    description: "Email addresses",
    examples: ["user@example.com", "john.doe@company.org"],
    confidence: 0.95
  },

  // Phone Numbers (International + Regional)
  phones: {
    pattern: /(?:\+?968[-.\s]?)?(?:\d{4}[-.\s]?\d{4}|\d{8})|(?:\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}|(?:\+?\d{1,3}[-.\s]?)?\(?\d{2,4}\)?[-.\s]?\d{3,4}[-.\s]?\d{3,4}\b/g,
    description: "Phone numbers (Oman, US, International)",
    examples: ["+968 9123 4567", "(555) 123-4567", "+44 20 7123 4567"],
    confidence: 0.90
  },

  // Social Security Numbers (US)
  ssn: {
    pattern: /\b(?!000|666|9\d{2})\d{3}-(?!00)\d{2}-(?!0000)\d{4}\b/g,
    description: "US Social Security Numbers",
    examples: ["123-45-6789"],
    confidence: 0.98
  },

  // Credit Card Numbers (All major providers)
  creditCards: {
    pattern: /\b(?:4\d{3}|5[1-5]\d{2}|6011|3[47]\d{2}|3[0-9]{3})[-\s]?\d{4}[-\s]?\d{4}[-\s]?\d{4}\b/g,
    description: "Credit card numbers (Visa, MC, Amex, Discover)",
    examples: ["4532-1234-5678-9010", "5425 2334 3010 9903"],
    confidence: 0.92
  },

  // IP Addresses (IPv4 and IPv6)
  ipv4Addresses: {
    pattern: /\b(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\b/g,
    description: "IPv4 addresses",
    examples: ["192.168.1.1", "10.0.0.1"],
    confidence: 0.88
  },

  ipv6Addresses: {
    pattern: /\b(?:[A-Fa-f0-9]{1,4}:){7}[A-Fa-f0-9]{1,4}\b|\b(?:[A-Fa-f0-9]{1,4}:){1,7}:\b|\b::(?:[A-Fa-f0-9]{1,4}:){0,6}[A-Fa-f0-9]{1,4}\b/g,
    description: "IPv6 addresses",
    examples: ["2001:0db8:85a3:0000:0000:8a2e:0370:7334"],
    confidence: 0.95
  },

  // Passport Numbers (International patterns)
  passports: {
    pattern: /\b(?:[A-Z]{1,2}\d{6,9}|\d{8,9}[A-Z]?)\b/g,
    description: "Passport numbers",
    examples: ["A1234567", "123456789"],
    confidence: 0.75
  },

  // Driver License Numbers (US patterns)
  driverLicenses: {
    pattern: /\b(?:[A-Z]\d{7,8}|[A-Z]{1,2}\d{5,7}|\d{7,9})\b/g,
    description: "Driver license numbers",
    examples: ["D1234567", "AB123456"],
    confidence: 0.70
  },

  // Bank Account Numbers
  bankAccounts: {
    pattern: /\b\d{8,17}\b/g,
    description: "Bank account numbers",
    examples: ["12345678901234"],
    confidence: 0.65
  },

  // IBAN (International Bank Account Number)
  iban: {
    pattern: /\b[A-Z]{2}\d{2}[A-Z0-9]{1,30}\b/g,
    description: "IBAN numbers",
    examples: ["GB82WEST12345698765432", "DE89370400440532013000"],
    confidence: 0.90
  },

  // MAC Addresses
  macAddresses: {
    pattern: /\b(?:[0-9A-Fa-f]{2}[:-]){5}(?:[0-9A-Fa-f]{2})\b/g,
    description: "MAC addresses",
    examples: ["00:1B:44:11:3A:B7", "00-1B-44-11-3A-B7"],
    confidence: 0.93
  },

  // API Keys and Tokens (Generic patterns)
  apiKeys: {
    pattern: /\b(?:api[_-]?key|apikey|access[_-]?token|auth[_-]?token|api[_-]?token)[\s:=]+['"]?([A-Za-z0-9_\-]{20,})['"]?\b/gi,
    description: "API keys and tokens",
    examples: ["api_key: abcd1234efgh5678"],
    confidence: 0.88
  },

  // AWS Access Keys
  awsAccessKeys: {
    pattern: /\b(?:AKIA|A3T|AGPA|AIDA|AROA|AIPA|ANPA|ANVA|ASIA)[A-Z0-9]{16}\b/g,
    description: "AWS access keys",
    examples: ["AKIAIOSFODNN7EXAMPLE"],
    confidence: 0.97
  },

  // GitHub Tokens
  githubTokens: {
    pattern: /\bgh[pousr]_[A-Za-z0-9_]{36,251}\b/g,
    description: "GitHub tokens",
    examples: ["ghp_1234567890abcdefghijklmnopqrstuvwxyz"],
    confidence: 0.98
  },

  // Bitcoin Addresses
  bitcoinAddresses: {
    pattern: /\b(?:bc1|[13])[a-zA-HJ-NP-Z0-9]{25,62}\b/g,
    description: "Bitcoin wallet addresses",
    examples: ["1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa"],
    confidence: 0.90
  },

  // Ethereum Addresses
  ethereumAddresses: {
    pattern: /\b0x[a-fA-F0-9]{40}\b/g,
    description: "Ethereum wallet addresses",
    examples: ["0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb"],
    confidence: 0.95
  },

  // Dates (Multiple formats)
  dates: {
    pattern: /\b(?:\d{1,2}[-/]\d{1,2}[-/]\d{2,4}|\d{4}[-/]\d{1,2}[-/]\d{1,2}|(?:January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+\d{1,2},?\s+\d{4})\b/gi,
    description: "Dates in various formats",
    examples: ["01/15/2025", "2025-01-15", "January 15, 2025"],
    confidence: 0.85
  },

  // URLs
  urls: {
    pattern: /\b(?:https?|ftp):\/\/(?:[a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}(?:\/[^\s]*)?\b/g,
    description: "URLs",
    examples: ["https://example.com", "http://site.org/path"],
    confidence: 0.92
  },

  // National ID Numbers (Generic pattern - adjust for specific countries)
  nationalIds: {
    pattern: /\b(?:ID|NID|National\s+ID)[\s:]+\d{8,15}\b/gi,
    description: "National ID numbers",
    examples: ["ID: 123456789"],
    confidence: 0.70
  },

  // VIN (Vehicle Identification Number)
  vin: {
    pattern: /\b[A-HJ-NPR-Z0-9]{17}\b/g,
    description: "Vehicle Identification Numbers",
    examples: ["1HGBH41JXMN109186"],
    confidence: 0.75
  },

  // Medical Record Numbers
  medicalRecords: {
    pattern: /\b(?:MRN|Medical\s+Record)[\s:]+\d{6,10}\b/gi,
    description: "Medical record numbers",
    examples: ["MRN: 1234567"],
    confidence: 0.80
  },

  // Tax ID Numbers
  taxIds: {
    pattern: /\b(?:EIN|Tax\s+ID)[\s:]+\d{2}-\d{7}\b/gi,
    description: "Tax identification numbers",
    examples: ["EIN: 12-3456789"],
    confidence: 0.90
  },

  // Coordinates (GPS)
  coordinates: {
    pattern: /\b[-+]?\d{1,3}\.\d+,\s*[-+]?\d{1,3}\.\d+\b/g,
    description: "GPS coordinates",
    examples: ["40.7128, -74.0060"],
    confidence: 0.85
  },

  // Street Addresses (US/UK pattern)
  addresses: {
    pattern: /\b\d+\s+[A-Z][a-z]+(?:\s+[A-Z][a-z]+)*(?:\s+(?:Street|St|Avenue|Ave|Road|Rd|Boulevard|Blvd|Lane|Ln|Drive|Dr|Court|Ct|Way|Circle|Cir))(?:\s+(?:Apt|Suite|Unit|#)\s*\d+)?\b/gi,
    description: "Street addresses",
    examples: ["123 Main Street", "456 Oak Avenue Apt 2B"],
    confidence: 0.75
  },

  // Postal Codes (US ZIP, UK, Canada)
  postalCodes: {
    pattern: /\b(?:\d{5}(?:-\d{4})?|[A-Z]\d[A-Z]\s?\d[A-Z]\d|[A-Z]{1,2}\d{1,2}\s?\d[A-Z]{2})\b/g,
    description: "Postal/ZIP codes",
    examples: ["12345", "12345-6789", "M5W 1E6", "SW1A 1AA"],
    confidence: 0.88
  }
};

/**
 * Custom pattern validator
 * Allows users to add their own regex patterns
 */
export interface CustomPattern {
  name: string;
  pattern: string;
  flags?: string;
  description: string;
}

export const createCustomPattern = (custom: CustomPattern): PatternConfig => {
  return {
    pattern: new RegExp(custom.pattern, custom.flags || 'g'),
    description: custom.description,
    examples: [],
    confidence: 0.60 // Lower confidence for custom patterns
  };
};

/**
 * Pattern validation helper
 */
export const validatePattern = (patternStr: string, flags: string = 'g'): boolean => {
  try {
    new RegExp(patternStr, flags);
    return true;
  } catch (e) {
    return false;
  }
};

export default advancedPatterns;
