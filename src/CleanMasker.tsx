import React, { useState, useEffect, useRef } from 'react';
import { advancedPatterns, validatePattern } from './regex-patterns';
import { getMLDetector, type Entity } from './ml-detector-real';

// ─── Types ────────────────────────────────────────────────────────────────────

interface MaskingEntry {
  placeholder: string;
  original: string;
  type: string;
  confidence: number;
  method: 'ML' | 'Regex' | 'Custom';
}

// ─── Pattern Groups ───────────────────────────────────────────────────────────

const PATTERN_GROUPS: Record<string, { label: string; keys: string[]; color: string; icon: string }> = {
  personal: {
    label: 'Personal ID',
    icon: '🪪',
    keys: ['ssn', 'passports', 'driverLicenses', 'nationalIds', 'medicalRecords', 'taxIds', 'vin'],
    color: '#ef4444',
  },
  contact: {
    label: 'Contact Info',
    icon: '📇',
    keys: ['emails', 'phones', 'addresses', 'postalCodes', 'coordinates'],
    color: '#f59e0b',
  },
  financial: {
    label: 'Financial',
    icon: '💳',
    keys: ['creditCards', 'bankAccounts', 'iban', 'bitcoinAddresses', 'ethereumAddresses'],
    color: '#10b981',
  },
  network: {
    label: 'Network & Security',
    icon: '🔑',
    keys: ['ipv4Addresses', 'ipv6Addresses', 'macAddresses', 'urls', 'apiKeys', 'awsAccessKeys', 'githubTokens'],
    color: '#3b82f6',
  },
  temporal: {
    label: 'Dates & Times',
    icon: '📅',
    keys: ['dates'],
    color: '#8b5cf6',
  },
};

const ALL_PATTERN_KEYS = Object.values(PATTERN_GROUPS).flatMap(g => g.keys);

const PATTERN_LABELS: Record<string, string> = {
  ssn: 'SSN (US)',
  passports: 'Passports',
  driverLicenses: 'Driver Licenses',
  nationalIds: 'National IDs',
  medicalRecords: 'Medical Records',
  taxIds: 'Tax IDs',
  vin: 'Vehicle IDs (VIN)',
  emails: 'Email Addresses',
  phones: 'Phone Numbers',
  addresses: 'Street Addresses',
  postalCodes: 'Postal / ZIP Codes',
  coordinates: 'GPS Coordinates',
  creditCards: 'Credit Cards',
  bankAccounts: 'Bank Accounts',
  iban: 'IBAN Numbers',
  bitcoinAddresses: 'Bitcoin Addresses',
  ethereumAddresses: 'Ethereum Addresses',
  ipv4Addresses: 'IPv4 Addresses',
  ipv6Addresses: 'IPv6 Addresses',
  macAddresses: 'MAC Addresses',
  urls: 'URLs',
  apiKeys: 'API Keys',
  awsAccessKeys: 'AWS Access Keys',
  githubTokens: 'GitHub Tokens',
  dates: 'Dates',
};

const METHOD_COLORS: Record<string, string> = {
  ML: '#8b5cf6',
  Regex: '#3b82f6',
  Custom: '#f59e0b',
};

/** Convert camelCase key to SCREAMING_SNAKE placeholder label */
const formatPlaceholderKey = (key: string): string =>
  key.replace(/([A-Z])/g, '_$1').toUpperCase();

// ─── Component ────────────────────────────────────────────────────────────────

const CleanMasker = () => {
  // Core state
  const [inputText, setInputText] = useState('');
  const [maskedText, setMaskedText] = useState('');
  const [maskingMap, setMaskingMap] = useState<Record<string, MaskingEntry>>({});
  const [showOriginal, setShowOriginal] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  // ML state
  const [mlLoading, setMlLoading] = useState(false);
  const [mlStatus, setMlStatus] = useState<'not-loaded' | 'loading' | 'loaded' | 'error'>('not-loaded');
  const [mlDetector] = useState(() => getMLDetector());
  const [useML, setUseML] = useState(true);

  // UI / configuration state
  const [darkMode, setDarkMode] = useState(false);
  const [selectedPatterns, setSelectedPatterns] = useState<Set<string>>(new Set(ALL_PATTERN_KEYS));
  const [sensitivity, setSensitivity] = useState(0.6);
  const [customNames, setCustomNames] = useState('');
  const [customPatternStr, setCustomPatternStr] = useState('');
  const [customPatternName, setCustomPatternName] = useState('');
  const [customPatternError, setCustomPatternError] = useState('');
  const [userCustomPatterns, setUserCustomPatterns] = useState<Array<{ name: string; pattern: string }>>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [activePanel, setActivePanel] = useState<'patterns' | 'names' | 'custom' | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  // Ref so the keyboard-shortcut effect always calls the latest maskData
  const maskDataRef = useRef<() => Promise<void>>();

  // Detect system dark-mode preference once on mount
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    setDarkMode(mq.matches);
    const handler = (e: MediaQueryListEvent) => setDarkMode(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  // Load ML on mount
  useEffect(() => {
    loadMLModel();
  }, []);

  // Keyboard shortcut: Ctrl / Cmd + Enter
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        maskDataRef.current?.();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  // ─── ML ───────────────────────────────────────────────────────────────────

  const loadMLModel = async () => {
    setMlLoading(true);
    setMlStatus('loading');
    try {
      await mlDetector.loadHybridModel();
      setMlStatus('loaded');
    } catch (error) {
      setMlStatus('error');
      console.error('Error loading ML model:', error);
    } finally {
      setMlLoading(false);
    }
  };

  // ─── Core Masking Logic ───────────────────────────────────────────────────

  const maskData = async () => {
    if (!inputText || isProcessing) return;
    setIsProcessing(true);

    try {
      let result = inputText;
      const newMap: Record<string, MaskingEntry> = {};
      const counters: Record<string, number> = {};

      const getCounter = (type: string) => {
        counters[type] = (counters[type] || 0) + 1;
        return counters[type];
      };

      const addToMap = (
        placeholder: string,
        original: string,
        type: string,
        confidence: number,
        method: 'ML' | 'Regex' | 'Custom',
      ) => {
        newMap[placeholder] = { placeholder, original, type, confidence, method };
      };

      // Phase 1 — Custom names (always masked, highest priority)
      if (customNames.trim()) {
        const names = customNames
          .split('\n')
          .map(n => n.trim())
          .filter(n => n.length > 1);

        for (const name of names) {
          if (result.includes(name)) {
            const cnt = getCounter('PERSON');
            const placeholder = `[PERSON_${cnt}]`;
            addToMap(placeholder, name, 'PERSON', 0.99, 'Custom');
            const esc = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            result = result.replace(new RegExp(`\\b${esc}\\b`, 'g'), placeholder);
          }
        }
      }

      // Phase 2 — ML entity detection
      if (useML && mlStatus === 'loaded') {
        try {
          const analysis = await mlDetector.analyzeText(result);
          const entities = analysis.entities.filter((e: Entity) => e.confidence >= sensitivity);

          for (const entity of entities) {
            if (!result.includes(entity.text) || entity.text.startsWith('[')) continue;
            const cnt = getCounter(entity.type);
            const placeholder = `[${entity.type}_${cnt}]`;
            addToMap(placeholder, entity.text, entity.type, entity.confidence, 'ML');
            const esc = entity.text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            result = result.replace(new RegExp(`\\b${esc}\\b`, 'g'), placeholder);
          }
        } catch (error) {
          console.error('ML detection error:', error);
        }
      }

      // Phase 3 — Built-in regex patterns (all enabled patterns)
      for (const key of ALL_PATTERN_KEYS) {
        if (!selectedPatterns.has(key)) continue;
        const patternConfig = advancedPatterns[key as keyof typeof advancedPatterns];
        if (!patternConfig || patternConfig.confidence < sensitivity) continue;

        // Reset lastIndex since patterns use the `g` flag
        patternConfig.pattern.lastIndex = 0;
        const raw = result.match(patternConfig.pattern) || [];
        const matches = [...new Set(raw)];

        for (const match of matches) {
          if (match.startsWith('[') && match.endsWith(']')) continue;
          const label = formatPlaceholderKey(key);
          const cnt = getCounter(label);
          const placeholder = `[${label}_${cnt}]`;
          addToMap(placeholder, match, label, patternConfig.confidence, 'Regex');
          result = result.split(match).join(placeholder);
        }
      }

      // Phase 4 — User-defined custom regex patterns
      for (const cp of userCustomPatterns) {
        try {
          const regex = new RegExp(cp.pattern, 'g');
          const raw = result.match(regex) || [];
          const matches = [...new Set(raw)];

          for (const match of matches) {
            if (match.startsWith('[') && match.endsWith(']')) continue;
            const label = cp.name.toUpperCase().replace(/\s+/g, '_');
            const cnt = getCounter(label);
            const placeholder = `[${label}_${cnt}]`;
            addToMap(placeholder, match, label, 0.6, 'Custom');
            result = result.split(match).join(placeholder);
          }
        } catch {
          // skip patterns that fail at runtime
        }
      }

      setMaskedText(result);
      setMaskingMap(newMap);
    } finally {
      setIsProcessing(false);
    }
  };

  // Keep ref current so the keyboard shortcut always calls the latest version
  maskDataRef.current = maskData;

  // ─── Action Handlers ──────────────────────────────────────────────────────

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(maskedText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      console.error('Copy failed', e);
    }
  };

  const handleDownloadText = () => {
    const blob = new Blob([maskedText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'masked-output.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadMap = () => {
    const blob = new Blob([JSON.stringify(maskingMap, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'masking-map.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFileUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = e => {
      setInputText((e.target?.result as string) || '');
      setMaskedText('');
      setMaskingMap({});
    };
    reader.readAsText(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFileUpload(file);
  };

  const handleClear = () => {
    setInputText('');
    setMaskedText('');
    setMaskingMap({});
  };

  // ─── Pattern / Custom Pattern Handlers ───────────────────────────────────

  const addCustomPattern = () => {
    if (!customPatternName.trim() || !customPatternStr.trim()) {
      setCustomPatternError('Both a name and a pattern are required.');
      return;
    }
    if (!validatePattern(customPatternStr)) {
      setCustomPatternError('Invalid regex pattern.');
      return;
    }
    setUserCustomPatterns(prev => [
      ...prev,
      { name: customPatternName.trim(), pattern: customPatternStr.trim() },
    ]);
    setCustomPatternName('');
    setCustomPatternStr('');
    setCustomPatternError('');
  };

  const removeCustomPattern = (index: number) => {
    setUserCustomPatterns(prev => prev.filter((_, i) => i !== index));
  };

  const togglePattern = (key: string) => {
    setSelectedPatterns(prev => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const toggleGroup = (groupId: string) => {
    const keys = PATTERN_GROUPS[groupId].keys;
    const allSelected = keys.every(k => selectedPatterns.has(k));
    setSelectedPatterns(prev => {
      const next = new Set(prev);
      if (allSelected) keys.forEach(k => next.delete(k));
      else keys.forEach(k => next.add(k));
      return next;
    });
  };

  // ─── Derived Stats ────────────────────────────────────────────────────────

  const totalDetections = Object.keys(maskingMap).length;

  const byMethod = Object.values(maskingMap).reduce((acc, e) => {
    acc[e.method] = (acc[e.method] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const byType = Object.values(maskingMap).reduce((acc, e) => {
    acc[e.type] = (acc[e.type] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const wordCount = inputText.trim() ? inputText.trim().split(/\s+/).length : 0;
  const charCount = inputText.length;
  const enabledPatternCount = selectedPatterns.size;

  // ─── Theme ────────────────────────────────────────────────────────────────

  const d = darkMode;

  const T = {
    pageBg:         d ? '#0f172a' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    cardBg:         d ? '#1e293b' : '#ffffff',
    cardShadow:     d ? '0 20px 60px rgba(0,0,0,0.7)' : '0 20px 60px rgba(0,0,0,0.25)',
    text:           d ? '#e2e8f0' : '#1f2937',
    textMuted:      d ? '#94a3b8' : '#6b7280',
    border:         d ? '#334155' : '#e5e7eb',
    inputBg:        d ? '#0f172a' : '#ffffff',
    inputText:      d ? '#e2e8f0' : '#1f2937',
    inputBorder:    d ? '#334155' : '#e5e7eb',
    outputBg:       d ? '#052e16' : '#f0fdf4',
    outputText:     d ? '#86efac' : '#166534',
    outputBorder:   d ? '#166534' : '#d1fae5',
    statBg:         d ? '#1c1408' : 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)',
    statText:       d ? '#fbbf24' : '#92400e',
    statTagBg:      d ? '#2d1f00' : '#ffffff',
    footerBg:       d ? '#1a1040' : 'linear-gradient(135deg, #ede9fe 0%, #ddd6fe 100%)',
    footerText:     d ? '#a78bfa' : '#5b21b6',
    tableBg:        d ? '#0f172a' : '#f9fafb',
    tableHeaderBg:  d ? '#1e293b' : '#f3f4f6',
    tableRowBg:     d ? '#0f172a' : '#ffffff',
    tableRowAlt:    d ? '#1a2535' : '#f9fafb',
    panelBg:        d ? '#1e293b' : '#ffffff',
    settingsBg:     d ? '#0f172a' : '#f8fafc',
    settingsBorder: d ? '#334155' : '#e2e8f0',
    dragBorder:     d ? '#818cf8' : '#667eea',
    dragBg:         d ? '#1e1f3b' : '#eef2ff',
    badge:          d ? '#334155' : '#e0e7ff',
    badgeText:      d ? '#818cf8' : '#4338ca',
  };

  const primaryGradient = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
  const greenGradient   = 'linear-gradient(135deg, #10B981 0%, #059669 100%)';
  const canMask         = inputText.length > 0 && !isProcessing;

  // ─── Render ───────────────────────────────────────────────────────────────

  return (
    <div
      style={{
        minHeight: '100vh',
        background: T.pageBg,
        padding: '20px',
        transition: 'background 0.3s',
      }}
    >
      <div style={{ maxWidth: '1400px', margin: '0 auto' }}>

        {/* ── Header ──────────────────────────────────────────────────────── */}
        <div
          style={{
            textAlign: 'center',
            marginBottom: '32px',
            color: 'white',
            position: 'relative',
          }}
        >
          <button
            onClick={() => setDarkMode(v => !v)}
            title="Toggle dark mode"
            style={{
              position: 'absolute', right: 0, top: 0,
              background: 'rgba(255,255,255,0.2)', border: 'none',
              borderRadius: '10px', padding: '8px 12px', cursor: 'pointer',
              color: 'white', fontSize: '18px', backdropFilter: 'blur(4px)',
              transition: 'background 0.2s',
            }}
          >
            {darkMode ? '☀️' : '🌙'}
          </button>

          <h1 style={{ fontSize: '48px', fontWeight: '800', marginBottom: '8px', letterSpacing: '-1px' }}>
            🛡️ Data Masker
          </h1>
          <p style={{ fontSize: '18px', opacity: 0.9, fontWeight: '300', marginBottom: '6px' }}>
            AI-Powered Privacy Protection — 100% Client-Side
          </p>
          <p style={{ fontSize: '13px', opacity: 0.65 }}>
            Press{' '}
            <kbd
              style={{
                background: 'rgba(255,255,255,0.2)', padding: '2px 7px',
                borderRadius: '5px', fontFamily: 'monospace', fontSize: '12px',
              }}
            >
              Ctrl+Enter
            </kbd>{' '}
            to mask instantly
          </p>
        </div>

        {/* ── Main Card ───────────────────────────────────────────────────── */}
        <div
          style={{
            backgroundColor: T.cardBg,
            borderRadius: '20px',
            padding: '40px',
            boxShadow: T.cardShadow,
            transition: 'background 0.3s, box-shadow 0.3s',
          }}
        >

          {/* ML Status Banner */}
          {mlStatus === 'loaded' && (
            <div
              style={{
                marginBottom: '24px', padding: '14px 20px',
                background: primaryGradient, borderRadius: '12px',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                color: 'white',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div
                  style={{
                    width: '8px', height: '8px', borderRadius: '50%',
                    backgroundColor: '#10B981', boxShadow: '0 0 10px #10B981',
                  }}
                />
                <span style={{ fontSize: '14px', fontWeight: '600' }}>Real ML Engine Active</span>
                <span style={{ fontSize: '12px', opacity: 0.85 }}>• Compromise NLP</span>
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '13px' }}>
                <input
                  type="checkbox"
                  checked={useML}
                  onChange={e => setUseML(e.target.checked)}
                  style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                />
                Enable ML
              </label>
            </div>
          )}

          {mlStatus === 'loading' && (
            <div
              style={{
                marginBottom: '24px', padding: '14px 20px',
                backgroundColor: d ? '#1c1408' : '#fef3c7',
                borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '12px',
              }}
            >
              <div
                style={{
                  width: '16px', height: '16px',
                  border: '2px solid #f59e0b', borderTopColor: 'transparent',
                  borderRadius: '50%', animation: 'spin 1s linear infinite', flexShrink: 0,
                }}
              />
              <span style={{ fontSize: '14px', fontWeight: '600', color: '#92400e' }}>
                Loading ML Engine…
              </span>
            </div>
          )}

          {mlStatus === 'error' && (
            <div
              style={{
                marginBottom: '24px', padding: '14px 20px',
                backgroundColor: d ? '#1c0a0a' : '#fee2e2',
                borderRadius: '12px', display: 'flex', alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '14px', fontWeight: '600', color: '#991b1b' }}>
                  ❌ ML Engine Failed
                </span>
                <span style={{ fontSize: '12px', color: '#991b1b', opacity: 0.8 }}>
                  (Regex patterns still active)
                </span>
              </div>
              <button
                onClick={loadMLModel}
                style={{
                  fontSize: '12px', padding: '6px 12px',
                  backgroundColor: '#dc2626', color: 'white',
                  border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '600',
                }}
              >
                Retry
              </button>
            </div>
          )}

          {/* ── Toolbar: Sensitivity + Panel Buttons ──────────────────────── */}
          <div
            style={{
              display: 'flex', alignItems: 'center', gap: '16px',
              marginBottom: '24px', flexWrap: 'wrap',
            }}
          >
            {/* Sensitivity slider */}
            <div
              style={{
                display: 'flex', alignItems: 'center', gap: '10px',
                flex: 1, minWidth: '240px',
              }}
            >
              <label
                style={{
                  fontSize: '13px', fontWeight: '600',
                  color: T.textMuted, whiteSpace: 'nowrap',
                }}
              >
                Min Confidence:{' '}
                <span style={{ color: T.text }}>{Math.round(sensitivity * 100)}%</span>
              </label>
              <input
                type="range"
                min="0.5"
                max="0.99"
                step="0.01"
                value={sensitivity}
                onChange={e => setSensitivity(parseFloat(e.target.value))}
                style={{ flex: 1, accentColor: '#667eea', cursor: 'pointer' }}
              />
            </div>

            {/* Panel toggle buttons */}
            {([
              { id: 'patterns', label: '⚙️ Patterns', badge: `${enabledPatternCount}/${ALL_PATTERN_KEYS.length}` },
              {
                id: 'names',
                label: '👤 Names',
                badge: customNames.split('\n').filter(n => n.trim()).length || null,
              },
              {
                id: 'custom',
                label: '🔧 Custom Regex',
                badge: userCustomPatterns.length || null,
              },
            ] as const).map(btn => (
              <button
                key={btn.id}
                onClick={() => setActivePanel(activePanel === btn.id ? null : btn.id)}
                style={{
                  padding: '8px 14px', borderRadius: '8px',
                  border: `1px solid ${T.border}`,
                  background: activePanel === btn.id ? primaryGradient : T.cardBg,
                  color: activePanel === btn.id ? 'white' : T.text,
                  cursor: 'pointer', fontSize: '13px', fontWeight: '600',
                  display: 'flex', alignItems: 'center', gap: '6px',
                  transition: 'all 0.2s',
                }}
              >
                {btn.label}
                {btn.badge !== null && (
                  <span
                    style={{
                      background: activePanel === btn.id ? 'rgba(255,255,255,0.3)' : '#667eea',
                      color: 'white', borderRadius: '10px',
                      padding: '2px 7px', fontSize: '11px', fontWeight: '700',
                    }}
                  >
                    {btn.badge}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* ── Pattern Selection Panel ────────────────────────────────────── */}
          {activePanel === 'patterns' && (
            <div
              style={{
                marginBottom: '24px', padding: '20px',
                background: T.settingsBg, borderRadius: '12px',
                border: `1px solid ${T.settingsBorder}`,
              }}
            >
              <div
                style={{
                  display: 'flex', alignItems: 'center',
                  justifyContent: 'space-between', marginBottom: '16px',
                }}
              >
                <h3 style={{ fontSize: '15px', fontWeight: '700', color: T.text, margin: 0 }}>
                  Pattern Selection
                </h3>
                <div style={{ display: 'flex', gap: '8px' }}>
                  {[
                    { label: 'Select All', action: () => setSelectedPatterns(new Set(ALL_PATTERN_KEYS)) },
                    { label: 'Clear All', action: () => setSelectedPatterns(new Set()) },
                  ].map(btn => (
                    <button
                      key={btn.label}
                      onClick={btn.action}
                      style={{
                        fontSize: '12px', padding: '4px 10px', borderRadius: '6px',
                        border: `1px solid ${T.border}`, background: 'transparent',
                        color: T.textMuted, cursor: 'pointer',
                      }}
                    >
                      {btn.label}
                    </button>
                  ))}
                </div>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
                  gap: '14px',
                }}
              >
                {Object.entries(PATTERN_GROUPS).map(([groupId, group]) => {
                  const allGroupSelected = group.keys.every(k => selectedPatterns.has(k));
                  const someSelected    = group.keys.some(k => selectedPatterns.has(k));
                  const headerBg        = allGroupSelected
                    ? group.color
                    : someSelected
                    ? group.color + '99'
                    : T.tableHeaderBg;
                  const headerColor     = allGroupSelected || someSelected ? 'white' : T.textMuted;

                  return (
                    <div
                      key={groupId}
                      style={{ border: `1px solid ${T.border}`, borderRadius: '10px', overflow: 'hidden' }}
                    >
                      <div
                        onClick={() => toggleGroup(groupId)}
                        style={{
                          padding: '10px 14px', background: headerBg,
                          cursor: 'pointer', display: 'flex', alignItems: 'center',
                          gap: '8px', transition: 'background 0.2s',
                        }}
                      >
                        <span style={{ fontSize: '15px' }}>{group.icon}</span>
                        <span style={{ fontSize: '13px', fontWeight: '700', color: headerColor }}>
                          {group.label}
                        </span>
                        <span
                          style={{
                            fontSize: '11px', color: headerColor,
                            opacity: 0.8, marginLeft: 'auto',
                          }}
                        >
                          {group.keys.filter(k => selectedPatterns.has(k)).length}/{group.keys.length}
                        </span>
                      </div>

                      <div
                        style={{
                          padding: '10px 14px',
                          display: 'flex', flexDirection: 'column', gap: '7px',
                          background: T.panelBg,
                        }}
                      >
                        {group.keys.map(key => {
                          const pc = advancedPatterns[key as keyof typeof advancedPatterns];
                          return (
                            <label
                              key={key}
                              style={{
                                display: 'flex', alignItems: 'center', gap: '8px',
                                cursor: 'pointer', fontSize: '13px', color: T.text,
                              }}
                            >
                              <input
                                type="checkbox"
                                checked={selectedPatterns.has(key)}
                                onChange={() => togglePattern(key)}
                                style={{
                                  accentColor: group.color,
                                  width: '14px', height: '14px', cursor: 'pointer',
                                }}
                              />
                              <span style={{ flex: 1 }}>{PATTERN_LABELS[key] || key}</span>
                              {pc && (
                                <span style={{ fontSize: '11px', color: T.textMuted, fontFamily: 'monospace' }}>
                                  {Math.round(pc.confidence * 100)}%
                                </span>
                              )}
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ── Custom Names Panel ─────────────────────────────────────────── */}
          {activePanel === 'names' && (
            <div
              style={{
                marginBottom: '24px', padding: '20px',
                background: T.settingsBg, borderRadius: '12px',
                border: `1px solid ${T.settingsBorder}`,
              }}
            >
              <h3 style={{ fontSize: '15px', fontWeight: '700', color: T.text, marginBottom: '6px' }}>
                Custom Names to Mask
              </h3>
              <p style={{ fontSize: '13px', color: T.textMuted, marginBottom: '12px' }}>
                One name per line. Always masked regardless of sensitivity.
              </p>
              <textarea
                value={customNames}
                onChange={e => setCustomNames(e.target.value)}
                placeholder={'John Smith\nJane Doe\nAlice Johnson'}
                rows={6}
                style={{
                  width: '100%', padding: '12px',
                  border: `1px solid ${T.border}`, borderRadius: '8px',
                  fontFamily: 'monospace', fontSize: '13px', resize: 'vertical',
                  background: T.inputBg, color: T.inputText, outline: 'none',
                  boxSizing: 'border-box',
                }}
              />
            </div>
          )}

          {/* ── Custom Regex Panel ─────────────────────────────────────────── */}
          {activePanel === 'custom' && (
            <div
              style={{
                marginBottom: '24px', padding: '20px',
                background: T.settingsBg, borderRadius: '12px',
                border: `1px solid ${T.settingsBorder}`,
              }}
            >
              <h3 style={{ fontSize: '15px', fontWeight: '700', color: T.text, marginBottom: '6px' }}>
                Custom Regex Patterns
              </h3>
              <p style={{ fontSize: '13px', color: T.textMuted, marginBottom: '14px' }}>
                Add your own patterns. Confidence is fixed at 60%.
              </p>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '180px 1fr auto',
                  gap: '10px', marginBottom: '10px', alignItems: 'start',
                }}
              >
                <input
                  value={customPatternName}
                  onChange={e => setCustomPatternName(e.target.value)}
                  placeholder="Label (e.g. Employee ID)"
                  onKeyDown={e => e.key === 'Enter' && addCustomPattern()}
                  style={{
                    padding: '10px', border: `1px solid ${T.border}`, borderRadius: '8px',
                    background: T.inputBg, color: T.inputText, fontSize: '13px', outline: 'none',
                  }}
                />
                <input
                  value={customPatternStr}
                  onChange={e => { setCustomPatternStr(e.target.value); setCustomPatternError(''); }}
                  placeholder={String.raw`Regex (e.g. \bEMP-\d{6}\b)`}
                  onKeyDown={e => e.key === 'Enter' && addCustomPattern()}
                  style={{
                    padding: '10px',
                    border: `1px solid ${customPatternError ? '#ef4444' : T.border}`,
                    borderRadius: '8px',
                    background: T.inputBg, color: T.inputText,
                    fontSize: '13px', fontFamily: 'monospace', outline: 'none',
                  }}
                />
                <button
                  onClick={addCustomPattern}
                  style={{
                    padding: '10px 18px', background: primaryGradient,
                    color: 'white', border: 'none', borderRadius: '8px',
                    cursor: 'pointer', fontWeight: '600', fontSize: '13px', whiteSpace: 'nowrap',
                  }}
                >
                  Add
                </button>
              </div>

              {customPatternError && (
                <p style={{ color: '#ef4444', fontSize: '12px', marginBottom: '10px' }}>
                  {customPatternError}
                </p>
              )}

              {userCustomPatterns.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {userCustomPatterns.map((cp, i) => (
                    <div
                      key={i}
                      style={{
                        display: 'flex', alignItems: 'center', gap: '10px',
                        padding: '9px 12px', background: T.tableRowAlt,
                        borderRadius: '8px', border: `1px solid ${T.border}`,
                      }}
                    >
                      <span
                        style={{
                          fontWeight: '600', fontSize: '13px', color: T.text,
                          minWidth: '120px',
                        }}
                      >
                        {cp.name}
                      </span>
                      <code
                        style={{
                          flex: 1, fontSize: '12px', color: T.textMuted,
                          fontFamily: 'monospace', overflow: 'hidden',
                          textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                        }}
                      >
                        {cp.pattern}
                      </code>
                      <button
                        onClick={() => removeCustomPattern(i)}
                        style={{
                          color: '#ef4444', background: 'none', border: 'none',
                          cursor: 'pointer', fontSize: '18px', padding: '0 4px', lineHeight: 1,
                        }}
                        title="Remove pattern"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ── Main Grid: Input | Output ──────────────────────────────────── */}
          <div
            style={{
              display: 'grid', gridTemplateColumns: '1fr 1fr',
              gap: '30px', marginBottom: '24px',
            }}
          >
            {/* Input column */}
            <div>
              <div
                style={{
                  display: 'flex', alignItems: 'center',
                  justifyContent: 'space-between', marginBottom: '10px',
                }}
              >
                <label
                  style={{
                    fontSize: '13px', fontWeight: '700', color: T.textMuted,
                    textTransform: 'uppercase', letterSpacing: '0.5px',
                  }}
                >
                  Input
                </label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ fontSize: '12px', color: T.textMuted }}>
                    {wordCount} words · {charCount.toLocaleString()} chars
                  </span>
                  {inputText && (
                    <button
                      onClick={handleClear}
                      style={{
                        fontSize: '12px', color: '#ef4444',
                        background: 'none', border: 'none',
                        cursor: 'pointer', fontWeight: '600', padding: '2px 6px',
                      }}
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              {/* Drag-and-drop wrapper */}
              <div
                onDragOver={e => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                style={{ position: 'relative' }}
              >
                <textarea
                  value={inputText}
                  onChange={e => setInputText(e.target.value)}
                  placeholder={
                    'Paste your sensitive text here…\n\nExample:\nJohn Smith works at Google Inc in New York.\nEmail: john.smith@gmail.com\nPhone: +1-555-123-4567\nSSN: 123-45-6789\nCard: 4532-1234-5678-9010'
                  }
                  style={{
                    width: '100%', height: '400px', padding: '16px',
                    border: `2px solid ${isDragging ? T.dragBorder : T.inputBorder}`,
                    borderRadius: '12px',
                    fontFamily: 'Monaco, Consolas, monospace', fontSize: '13px',
                    lineHeight: '1.7', resize: 'vertical', outline: 'none',
                    transition: 'border-color 0.2s, background 0.2s',
                    background: isDragging ? T.dragBg : T.inputBg,
                    color: T.inputText, boxSizing: 'border-box',
                  }}
                  onFocus={e => (e.target.style.borderColor = '#667eea')}
                  onBlur={e => (e.target.style.borderColor = isDragging ? T.dragBorder : T.inputBorder)}
                />

                {isDragging && (
                  <div
                    style={{
                      position: 'absolute', inset: 0,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      background: T.dragBg, borderRadius: '12px',
                      border: `2px dashed ${T.dragBorder}`,
                      fontSize: '16px', fontWeight: '700', color: '#667eea',
                      pointerEvents: 'none',
                    }}
                  >
                    Drop your file here
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
                <button
                  onClick={maskData}
                  disabled={!canMask}
                  style={{
                    flex: 1, padding: '14px',
                    background: canMask ? primaryGradient : d ? '#334155' : '#d1d5db',
                    color: 'white', border: 'none', borderRadius: '12px',
                    fontSize: '15px', fontWeight: '700',
                    cursor: canMask ? 'pointer' : 'not-allowed',
                    boxShadow: canMask ? '0 4px 15px rgba(102,126,234,0.4)' : 'none',
                    transition: 'all 0.2s',
                  }}
                >
                  {isProcessing ? '⏳ Processing…' : '🔒 Mask Data'}
                </button>

                <button
                  onClick={() => fileInputRef.current?.click()}
                  title="Upload a text file"
                  style={{
                    padding: '14px 18px', border: `1px solid ${T.border}`,
                    borderRadius: '12px', background: T.cardBg, color: T.text,
                    cursor: 'pointer', fontSize: '14px', fontWeight: '600',
                    transition: 'all 0.2s', whiteSpace: 'nowrap',
                  }}
                >
                  📁 Upload
                </button>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".txt,.log,.csv,.json,.md,.xml"
                  style={{ display: 'none' }}
                  onChange={e => {
                    if (e.target.files?.[0]) handleFileUpload(e.target.files[0]);
                    e.target.value = '';
                  }}
                />
              </div>
            </div>

            {/* Output column */}
            <div>
              <div
                style={{
                  display: 'flex', alignItems: 'center',
                  justifyContent: 'space-between', marginBottom: '10px',
                }}
              >
                <label
                  style={{
                    fontSize: '13px', fontWeight: '700', color: T.textMuted,
                    textTransform: 'uppercase', letterSpacing: '0.5px',
                  }}
                >
                  Masked Output
                </label>
                <button
                  onClick={() => setShowOriginal(v => !v)}
                  style={{
                    fontSize: '12px', color: '#667eea',
                    background: 'none', border: 'none',
                    cursor: 'pointer', fontWeight: '600', padding: '2px 6px',
                  }}
                >
                  {showOriginal ? '🙈 Hide' : '👁️ Reveal'} Original
                </button>
              </div>

              <textarea
                value={maskedText}
                readOnly
                placeholder="Your masked text will appear here…"
                style={{
                  width: '100%', height: '400px', padding: '16px',
                  border: `2px solid ${T.outputBorder}`, borderRadius: '12px',
                  background: T.outputBg, color: T.outputText,
                  fontFamily: 'Monaco, Consolas, monospace', fontSize: '13px',
                  lineHeight: '1.7', resize: 'vertical', boxSizing: 'border-box',
                }}
              />

              {maskedText && (
                <div style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
                  <button
                    onClick={handleCopy}
                    style={{
                      flex: 1, padding: '14px',
                      background: copied ? '#10B981' : greenGradient,
                      color: 'white', border: 'none', borderRadius: '12px',
                      fontSize: '15px', fontWeight: '700', cursor: 'pointer',
                      boxShadow: '0 4px 15px rgba(16,185,129,0.4)',
                      transition: 'all 0.2s',
                    }}
                  >
                    {copied ? '✅ Copied!' : '📋 Copy'}
                  </button>

                  <button
                    onClick={handleDownloadText}
                    title="Download masked text as .txt"
                    style={{
                      padding: '14px 16px', border: `1px solid ${T.border}`,
                      borderRadius: '12px', background: T.cardBg, color: T.text,
                      cursor: 'pointer', fontSize: '13px', fontWeight: '600',
                      transition: 'all 0.2s', whiteSpace: 'nowrap',
                    }}
                  >
                    ⬇️ .txt
                  </button>

                  <button
                    onClick={handleDownloadMap}
                    title="Download masking reference map as .json"
                    style={{
                      padding: '14px 16px', border: `1px solid ${T.border}`,
                      borderRadius: '12px', background: T.cardBg, color: T.text,
                      cursor: 'pointer', fontSize: '13px', fontWeight: '600',
                      transition: 'all 0.2s', whiteSpace: 'nowrap',
                    }}
                  >
                    ⬇️ .json
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* ── Stats Bar ─────────────────────────────────────────────────── */}
          {totalDetections > 0 && (
            <div
              style={{
                padding: '20px', background: T.statBg,
                borderRadius: '12px', marginBottom: '24px',
              }}
            >
              <div style={{ display: 'flex', gap: '24px', alignItems: 'flex-start', flexWrap: 'wrap' }}>
                {/* Total count */}
                <div style={{ textAlign: 'center', minWidth: '60px' }}>
                  <div style={{ fontSize: '36px', fontWeight: '800', color: T.statText, lineHeight: 1 }}>
                    {totalDetections}
                  </div>
                  <div style={{ fontSize: '10px', color: T.statText, fontWeight: '700', marginTop: '4px', letterSpacing: '0.5px' }}>
                    DETECTIONS
                  </div>
                </div>

                <div style={{ width: '1px', background: T.statText, opacity: 0.2, alignSelf: 'stretch' }} />

                {/* By method */}
                <div>
                  <div style={{ fontSize: '10px', color: T.statText, fontWeight: '700', marginBottom: '7px', letterSpacing: '0.5px' }}>
                    BY METHOD
                  </div>
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    {Object.entries(byMethod).map(([method, count]) => (
                      <span
                        key={method}
                        style={{
                          padding: '3px 10px', borderRadius: '20px',
                          fontSize: '12px', fontWeight: '600',
                          background: METHOD_COLORS[method] || '#6b7280', color: 'white',
                        }}
                      >
                        {method}: {count}
                      </span>
                    ))}
                  </div>
                </div>

                <div style={{ width: '1px', background: T.statText, opacity: 0.2, alignSelf: 'stretch' }} />

                {/* By type */}
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '10px', color: T.statText, fontWeight: '700', marginBottom: '7px', letterSpacing: '0.5px' }}>
                    BY TYPE
                  </div>
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    {Object.entries(byType).map(([type, count]) => (
                      <span
                        key={type}
                        style={{
                          padding: '3px 10px', borderRadius: '20px',
                          fontSize: '11px', fontWeight: '600',
                          background: T.statTagBg, color: T.statText,
                          border: `1px solid ${T.statText}55`,
                        }}
                      >
                        {type}: {count}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── Detections Table ───────────────────────────────────────────── */}
          {totalDetections > 0 && (
            <div style={{ marginBottom: '24px' }}>
              <h3
                style={{
                  fontSize: '14px', fontWeight: '700', color: T.text,
                  marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '0.5px',
                }}
              >
                📊 Detected Entities
              </h3>

              <div
                style={{
                  maxHeight: '320px', overflowY: 'auto',
                  border: `1px solid ${T.border}`, borderRadius: '12px',
                  background: T.tableBg,
                }}
              >
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead
                    style={{
                      position: 'sticky', top: 0,
                      background: T.tableHeaderBg, zIndex: 1,
                    }}
                  >
                    <tr>
                      {['Placeholder', 'Type', 'Method', 'Confidence', 'Original'].map(h => (
                        <th
                          key={h}
                          style={{
                            padding: '10px 14px', textAlign: 'left',
                            fontSize: '11px', fontWeight: '700',
                            color: T.textMuted, textTransform: 'uppercase',
                            borderBottom: `2px solid ${T.border}`,
                          }}
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody>
                    {Object.values(maskingMap).map((entry, index) => (
                      <tr
                        key={entry.placeholder}
                        style={{
                          background: index % 2 === 0 ? T.tableRowBg : T.tableRowAlt,
                          transition: 'background 0.15s',
                        }}
                      >
                        <td
                          style={{
                            padding: '10px 14px', fontFamily: 'monospace',
                            fontSize: '12px', fontWeight: '600', color: '#667eea',
                          }}
                        >
                          {entry.placeholder}
                        </td>

                        <td style={{ padding: '10px 14px' }}>
                          <span
                            style={{
                              padding: '3px 8px', background: T.badge,
                              color: T.badgeText, borderRadius: '6px',
                              fontSize: '11px', fontWeight: '600',
                            }}
                          >
                            {entry.type}
                          </span>
                        </td>

                        <td style={{ padding: '10px 14px' }}>
                          <span
                            style={{
                              padding: '3px 8px', borderRadius: '6px',
                              fontSize: '11px', fontWeight: '600',
                              background: (METHOD_COLORS[entry.method] || '#6b7280') + '22',
                              color: METHOD_COLORS[entry.method] || '#6b7280',
                            }}
                          >
                            {entry.method}
                          </span>
                        </td>

                        <td style={{ padding: '10px 14px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <div
                              style={{
                                flex: 1, height: '5px', background: T.border,
                                borderRadius: '3px', overflow: 'hidden', minWidth: '50px',
                              }}
                            >
                              <div
                                style={{
                                  width: `${entry.confidence * 100}%`, height: '100%',
                                  background:
                                    entry.confidence >= 0.9 ? '#10B981'
                                    : entry.confidence >= 0.75 ? '#3B82F6'
                                    : '#F59E0B',
                                  transition: 'width 0.3s',
                                }}
                              />
                            </div>
                            <span
                              style={{
                                fontSize: '12px', fontWeight: '700', minWidth: '34px',
                                color:
                                  entry.confidence >= 0.9 ? '#10B981'
                                  : entry.confidence >= 0.75 ? '#3B82F6'
                                  : '#F59E0B',
                              }}
                            >
                              {Math.round(entry.confidence * 100)}%
                            </span>
                          </div>
                        </td>

                        <td
                          style={{
                            padding: '10px 14px', fontFamily: 'monospace',
                            fontSize: '12px',
                            color: showOriginal ? T.text : T.textMuted,
                            filter: showOriginal ? 'none' : 'blur(4px)',
                            transition: 'filter 0.2s',
                            userSelect: showOriginal ? 'auto' : 'none',
                            maxWidth: '200px', overflow: 'hidden',
                            textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                          }}
                        >
                          {entry.original}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ── Privacy Footer ─────────────────────────────────────────────── */}
          <div
            style={{
              padding: '20px', background: T.footerBg, borderRadius: '12px',
              fontSize: '13px', color: T.footerText, lineHeight: '1.9',
              transition: 'all 0.3s',
            }}
          >
            <div style={{ fontWeight: '700', marginBottom: '6px', fontSize: '14px' }}>
              🔐 Privacy &amp; Security
            </div>
            <div style={{ opacity: 0.9 }}>
              • <strong>100% Client-Side</strong>: All processing happens in your browser — nothing leaves your device<br />
              • <strong>Zero Data Transfer</strong>: No server, no logging, no telemetry<br />
              • <strong>Real ML Engine</strong>: Compromise NLP for Named Entity Recognition (persons, orgs, places, dates, money)<br />
              • <strong>25+ Patterns</strong>: Emails, phones, SSNs, credit cards, IBANs, crypto wallets, API keys &amp; more
            </div>
          </div>

        </div>{/* end card */}
      </div>{/* end container */}

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        *, *::before, *::after { box-sizing: border-box; }
      `}</style>
    </div>
  );
};

export default CleanMasker;
