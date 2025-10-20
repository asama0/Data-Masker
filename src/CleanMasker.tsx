import React, { useState, useEffect } from 'react';
import { advancedPatterns } from './regex-patterns';
import { getMLDetector, type Entity } from './ml-detector-real';

interface MaskingEntry {
  placeholder: string;
  original: string;
  type: string;
  confidence: number;
}

const CleanMasker = () => {
  const [inputText, setInputText] = useState('');
  const [maskedText, setMaskedText] = useState('');
  const [maskingMap, setMaskingMap] = useState<Record<string, MaskingEntry>>({});
  const [showOriginal, setShowOriginal] = useState(false);
  const [copied, setCopied] = useState(false);
  const [mlLoading, setMlLoading] = useState(false);
  const [mlStatus, setMlStatus] = useState<'not-loaded' | 'loading' | 'loaded' | 'error'>('not-loaded');
  const [mlDetector] = useState(() => getMLDetector());
  const [useML, setUseML] = useState(true);
  const [showMLDebug, setShowMLDebug] = useState(false);

  // Load ML model on mount automatically
  useEffect(() => {
    loadMLModel();
  }, []);

  const loadMLModel = async () => {
    setMlLoading(true);
    setMlStatus('loading');

    try {
      await mlDetector.loadHybridModel();
      setMlStatus('loaded');
      setMlLoading(false);
    } catch (error) {
      setMlStatus('error');
      setMlLoading(false);
      console.error('Error loading ML model:', error);
    }
  };

  const maskData = async () => {
    let result = inputText;
    const newMap: Record<string, MaskingEntry> = {};
    const counters: Record<string, number> = {};

    const getCounter = (type: string) => {
      if (!counters[type]) counters[type] = 1;
      return counters[type]++;
    };

    const addToMap = (placeholder: string, original: string, type: string, confidence: number) => {
      newMap[placeholder] = { placeholder, original, type, confidence };
    };

    // ML-based entity detection
    if (useML && mlStatus === 'loaded') {
      try {
        const analysis = await mlDetector.analyzeText(result);
        const entities = analysis.entities;

        console.log(`🤖 ML Model detected ${entities.length} entities:`, entities);

        entities.forEach((entity: Entity) => {
          if (result.includes(entity.text)) {
            const placeholder = `[${entity.type}_${getCounter(entity.type.toLowerCase())}]`;
            addToMap(placeholder, entity.text, entity.type, entity.confidence);
            const regex = new RegExp(`\\b${entity.text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'g');
            result = result.replace(regex, placeholder);
            console.log(`✅ Masked: "${entity.text}" → ${placeholder} (${entity.type}, ${Math.round(entity.confidence * 100)}%)`);
          }
        });
      } catch (error) {
        console.error('ML detection error:', error);
      }
    } else {
      console.log('⚠️ ML Detection skipped - useML:', useML, 'mlStatus:', mlStatus);
    }

    // Advanced pattern-based detection
    const patternsToUse = ['emails', 'phones', 'ssn', 'creditCards', 'ipv4Addresses', 'awsAccessKeys', 'githubTokens'];

    patternsToUse.forEach((key) => {
      if (advancedPatterns[key as keyof typeof advancedPatterns]) {
        const patternConfig = advancedPatterns[key as keyof typeof advancedPatterns];
        const matches = [...new Set(result.match(patternConfig.pattern) || [])];

        matches.forEach(match => {
          if (match.startsWith('[') && match.endsWith(']')) return;

          const placeholder = `[${key.toUpperCase()}_${getCounter(key)}]`;
          addToMap(placeholder, match, key.toUpperCase(), patternConfig.confidence);
          result = result.split(match).join(placeholder);
        });
      }
    });

    setMaskedText(result);
    setMaskingMap(newMap);
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(maskedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const totalDetections = Object.keys(maskingMap).length;

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', padding: '20px' }}>
      <div style={{ maxWidth: '1400px', margin: '0 auto' }}>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '40px', color: 'white' }}>
          <h1 style={{ fontSize: '48px', fontWeight: '800', marginBottom: '10px', letterSpacing: '-1px' }}>
            🛡️ Data Masker
          </h1>
          <p style={{ fontSize: '18px', opacity: 0.95, fontWeight: '300' }}>
            AI-Powered Privacy Protection Tool
          </p>
        </div>

        {/* Main Card */}
        <div style={{ backgroundColor: 'white', borderRadius: '20px', padding: '40px', boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}>

          {/* ML Status Bar */}
          {mlStatus === 'loaded' && (
            <div style={{ marginBottom: '30px', padding: '15px 20px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: 'white' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#10B981', boxShadow: '0 0 10px #10B981' }}></div>
                <span style={{ fontSize: '14px', fontWeight: '600' }}>Real ML Engine Active</span>
                <span style={{ fontSize: '12px', opacity: 0.9 }}>• Compromise NLP</span>
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '13px' }}>
                <input
                  type="checkbox"
                  checked={useML}
                  onChange={(e) => setUseML(e.target.checked)}
                  style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                />
                Enable ML
              </label>
            </div>
          )}

          {mlStatus === 'loading' && (
            <div style={{ marginBottom: '30px', padding: '15px 20px', backgroundColor: '#fef3c7', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div className="spinner" style={{ width: '16px', height: '16px', border: '2px solid #f59e0b', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
              <span style={{ fontSize: '14px', fontWeight: '600', color: '#92400e' }}>Loading ML Engine...</span>
            </div>
          )}

          {mlStatus === 'error' && (
            <div style={{ marginBottom: '30px', padding: '15px 20px', backgroundColor: '#fee2e2', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{ fontSize: '14px', fontWeight: '600', color: '#991b1b' }}>❌ ML Engine Failed to Load</span>
                <span style={{ fontSize: '12px', color: '#991b1b', opacity: 0.8 }}>(Using regex patterns only)</span>
              </div>
              <button
                onClick={loadMLModel}
                style={{ fontSize: '12px', padding: '6px 12px', backgroundColor: '#dc2626', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '600' }}
              >
                Retry
              </button>
            </div>
          )}

          {mlStatus === 'not-loaded' && !mlLoading && (
            <div style={{ marginBottom: '30px', padding: '15px 20px', backgroundColor: '#dbeafe', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '14px', fontWeight: '600', color: '#1e40af' }}>⏸️ ML Engine Not Loaded - Using Regex Only</span>
              <button
                onClick={loadMLModel}
                style={{ fontSize: '12px', padding: '6px 12px', backgroundColor: '#3b82f6', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '600' }}
              >
                Load ML
              </button>
            </div>
          )}

          {/* Main Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px', marginBottom: '30px' }}>

            {/* Input Section */}
            <div>
              <div style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <label style={{ fontSize: '14px', fontWeight: '700', color: '#1f2937', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Input Text
                </label>
                <span style={{ fontSize: '12px', color: '#9ca3af' }}>
                  {inputText.length} characters
                </span>
              </div>
              <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Paste your sensitive text here...

Example:
John Smith works at Google Inc in New York.
Email: john.smith@gmail.com
Phone: +1-555-123-4567
SSN: 123-45-6789"
                style={{
                  width: '100%',
                  height: '400px',
                  padding: '20px',
                  border: '2px solid #e5e7eb',
                  borderRadius: '12px',
                  fontFamily: 'Monaco, Consolas, monospace',
                  fontSize: '14px',
                  lineHeight: '1.6',
                  resize: 'none',
                  transition: 'all 0.2s',
                  outline: 'none',
                }}
                onFocus={(e) => e.target.style.borderColor = '#667eea'}
                onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
              />
              <button
                onClick={maskData}
                disabled={mlLoading || !inputText}
                style={{
                  marginTop: '15px',
                  width: '100%',
                  padding: '16px',
                  background: mlLoading || !inputText ? '#d1d5db' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '12px',
                  fontSize: '16px',
                  fontWeight: '700',
                  cursor: mlLoading || !inputText ? 'not-allowed' : 'pointer',
                  transition: 'transform 0.2s, box-shadow 0.2s',
                  boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)',
                }}
                onMouseEnter={(e) => {
                  if (!mlLoading && inputText) {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 6px 20px rgba(102, 126, 234, 0.5)';
                  }
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 4px 15px rgba(102, 126, 234, 0.4)';
                }}
              >
                {mlLoading ? '⏳ Processing...' : '🔒 Mask Data'}
              </button>
            </div>

            {/* Output Section */}
            <div>
              <div style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <label style={{ fontSize: '14px', fontWeight: '700', color: '#1f2937', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Masked Output
                </label>
                <button
                  onClick={() => setShowOriginal(!showOriginal)}
                  style={{
                    fontSize: '12px',
                    color: '#667eea',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    fontWeight: '600',
                    padding: '4px 8px',
                  }}
                >
                  {showOriginal ? '👁️ Hide' : '👁️‍🗨️ Show'} Original
                </button>
              </div>
              <textarea
                value={maskedText}
                readOnly
                placeholder="Your masked text will appear here..."
                style={{
                  width: '100%',
                  height: '400px',
                  padding: '20px',
                  border: '2px solid #d1fae5',
                  borderRadius: '12px',
                  backgroundColor: '#f0fdf4',
                  fontFamily: 'Monaco, Consolas, monospace',
                  fontSize: '14px',
                  lineHeight: '1.6',
                  resize: 'none',
                  color: '#166534',
                }}
              />
              {maskedText && (
                <button
                  onClick={handleCopy}
                  style={{
                    marginTop: '15px',
                    width: '100%',
                    padding: '16px',
                    background: copied ? '#10B981' : 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
                    color: 'white',
                    border: 'none',
                    borderRadius: '12px',
                    fontSize: '16px',
                    fontWeight: '700',
                    cursor: 'pointer',
                    transition: 'transform 0.2s, box-shadow 0.2s',
                    boxShadow: '0 4px 15px rgba(16, 185, 129, 0.4)',
                  }}
                  onMouseEnter={(e) => {
                    if (!copied) {
                      e.currentTarget.style.transform = 'translateY(-2px)';
                      e.currentTarget.style.boxShadow = '0 6px 20px rgba(16, 185, 129, 0.5)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 4px 15px rgba(16, 185, 129, 0.4)';
                  }}
                >
                  {copied ? '✅ Copied!' : '📋 Copy to Clipboard'}
                </button>
              )}
            </div>
          </div>

          {/* Stats Bar */}
          {totalDetections > 0 && (
            <div style={{
              padding: '20px',
              background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)',
              borderRadius: '12px',
              marginBottom: '30px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                <div>
                  <div style={{ fontSize: '32px', fontWeight: '800', color: '#92400e' }}>{totalDetections}</div>
                  <div style={{ fontSize: '12px', color: '#92400e', fontWeight: '600' }}>Detections</div>
                </div>
                <div style={{ width: '1px', height: '40px', backgroundColor: '#d97706', opacity: 0.3 }}></div>
                <div style={{ fontSize: '13px', color: '#92400e', display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {Object.entries(
                    Object.values(maskingMap).reduce((acc, entry) => {
                      acc[entry.type] = (acc[entry.type] || 0) + 1;
                      return acc;
                    }, {} as Record<string, number>)
                  ).map(([type, count]) => (
                    <span key={type} style={{
                      padding: '4px 10px',
                      backgroundColor: 'white',
                      borderRadius: '6px',
                      fontWeight: '600',
                      fontSize: '11px'
                    }}>
                      {type}: {count}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Detections Table */}
          {totalDetections > 0 && (
            <div style={{ marginBottom: '30px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#1f2937', marginBottom: '15px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                📊 Detected Entities
              </h3>
              <div style={{
                maxHeight: '300px',
                overflowY: 'auto',
                border: '1px solid #e5e7eb',
                borderRadius: '12px',
                backgroundColor: '#f9fafb'
              }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead style={{ position: 'sticky', top: 0, backgroundColor: '#f3f4f6', zIndex: 1 }}>
                    <tr>
                      <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '11px', fontWeight: '700', color: '#6b7280', textTransform: 'uppercase', borderBottom: '2px solid #e5e7eb' }}>Placeholder</th>
                      <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '11px', fontWeight: '700', color: '#6b7280', textTransform: 'uppercase', borderBottom: '2px solid #e5e7eb' }}>Type</th>
                      <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '11px', fontWeight: '700', color: '#6b7280', textTransform: 'uppercase', borderBottom: '2px solid #e5e7eb' }}>Confidence</th>
                      <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '11px', fontWeight: '700', color: '#6b7280', textTransform: 'uppercase', borderBottom: '2px solid #e5e7eb' }}>Original</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.values(maskingMap).map((entry: MaskingEntry, index) => (
                      <tr key={entry.placeholder} style={{
                        backgroundColor: index % 2 === 0 ? 'white' : '#f9fafb',
                        transition: 'background-color 0.2s'
                      }}>
                        <td style={{ padding: '12px 16px', fontFamily: 'Monaco, Consolas, monospace', fontSize: '13px', fontWeight: '600', color: '#667eea' }}>
                          {entry.placeholder}
                        </td>
                        <td style={{ padding: '12px 16px', fontSize: '12px', color: '#6b7280' }}>
                          <span style={{
                            padding: '4px 8px',
                            backgroundColor: '#e0e7ff',
                            color: '#4338ca',
                            borderRadius: '6px',
                            fontSize: '11px',
                            fontWeight: '600'
                          }}>
                            {entry.type}
                          </span>
                        </td>
                        <td style={{ padding: '12px 16px', fontSize: '13px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <div style={{
                              flex: 1,
                              height: '6px',
                              backgroundColor: '#e5e7eb',
                              borderRadius: '3px',
                              overflow: 'hidden'
                            }}>
                              <div style={{
                                width: `${entry.confidence * 100}%`,
                                height: '100%',
                                backgroundColor: entry.confidence >= 0.9 ? '#10B981' : entry.confidence >= 0.75 ? '#3B82F6' : '#F59E0B',
                                transition: 'width 0.3s'
                              }}></div>
                            </div>
                            <span style={{
                              fontSize: '12px',
                              fontWeight: '700',
                              color: entry.confidence >= 0.9 ? '#10B981' : entry.confidence >= 0.75 ? '#3B82F6' : '#F59E0B'
                            }}>
                              {Math.round(entry.confidence * 100)}%
                            </span>
                          </div>
                        </td>
                        <td style={{
                          padding: '12px 16px',
                          fontFamily: 'Monaco, Consolas, monospace',
                          fontSize: '13px',
                          color: showOriginal ? '#1f2937' : '#9ca3af',
                          filter: showOriginal ? 'none' : 'blur(4px)',
                          transition: 'filter 0.2s'
                        }}>
                          {entry.original}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Info Footer */}
          <div style={{
            padding: '20px',
            background: 'linear-gradient(135deg, #ede9fe 0%, #ddd6fe 100%)',
            borderRadius: '12px',
            fontSize: '13px',
            color: '#5b21b6',
            lineHeight: '1.8'
          }}>
            <div style={{ fontWeight: '700', marginBottom: '8px', fontSize: '14px' }}>🔐 Privacy & Security</div>
            <div style={{ opacity: 0.9 }}>
              • <strong>100% Client-Side</strong>: All processing happens in your browser<br/>
              • <strong>Zero Data Transfer</strong>: Nothing is sent to any server<br/>
              • <strong>Real ML Engine</strong>: Powered by Compromise NLP (14KB library)<br/>
              • <strong>Smart Detection</strong>: Combines ML + Regex for maximum accuracy
            </div>
          </div>
        </div>
      </div>

      {/* CSS Animation */}
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default CleanMasker;
