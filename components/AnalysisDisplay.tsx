'use client';

import { useState } from 'react';

interface AnalysisDisplayProps {
  analysis: string;
  language?: string;
}

interface Section {
  title: string;
  content: string;
  isCollapsible: boolean;
}

export default function AnalysisDisplay({ analysis, language }: AnalysisDisplayProps) {
  // Start with all sections expanded by default
  const [collapsedSections, setCollapsedSections] = useState<Set<number>>(new Set());
  const [copiedSection, setCopiedSection] = useState<number | null>(null);
  const [showCopyAll, setShowCopyAll] = useState(false);

  const toggleSection = (index: number) => {
    setCollapsedSections(prev => {
      const newSet = new Set(prev);
      if (newSet.has(index)) {
        newSet.delete(index);
      } else {
        newSet.add(index);
      }
      return newSet;
    });
  };

  const copyToClipboard = async (text: string, sectionIndex?: number) => {
    try {
      await navigator.clipboard.writeText(text);
      if (sectionIndex !== undefined) {
        setCopiedSection(sectionIndex);
        setTimeout(() => setCopiedSection(null), 2000);
      } else {
        setShowCopyAll(true);
        setTimeout(() => setShowCopyAll(false), 2000);
      }
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const downloadAnalysis = () => {
    const blob = new Blob([analysis], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `legal-analysis-${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const printAnalysis = () => {
    window.print();
  };

  // Parse the analysis text into structured sections
  const parseAnalysis = (text: string): Section[] => {
    const sections: Section[] = [];
    const lines = text.split('\n');
    let currentSection: Section | null = null;
    let currentContent: string[] = [];

    const sectionTitles = [
      'Language Note',
      'Scenario Summary',
      'Possible Applicable Laws',
      'Possible Defenses',
      'Practical Mitigation Options',
      'Information Gaps',
      'Disclaimer'
    ];

    for (const line of lines) {
      const trimmedLine = line.trim();
      
      // Check if this line is a section header
      const matchedTitle = sectionTitles.find(title => 
        trimmedLine.toLowerCase().includes(title.toLowerCase()) ||
        trimmedLine.startsWith(title) ||
        (trimmedLine.endsWith(':') && trimmedLine.slice(0, -1).toLowerCase().includes(title.toLowerCase()))
      );

      if (matchedTitle) {
        // Save previous section if exists
        if (currentSection) {
          currentSection.content = currentContent.join('\n').trim();
          sections.push(currentSection);
        }

        // Start new section
        currentSection = {
          title: matchedTitle,
          content: '',
          isCollapsible: false // Make all sections non-collapsible by default
        };
        currentContent = [];
      } else if (currentSection && trimmedLine) {
        currentContent.push(line);
      }
    }

    // Add the last section
    if (currentSection) {
      currentSection.content = currentContent.join('\n').trim();
      sections.push(currentSection);
    }

    // If no sections were parsed, return the raw text as a single section
    if (sections.length === 0) {
      sections.push({
        title: 'Analysis',
        content: text,
        isCollapsible: false
      });
    }

    return sections;
  };

  const sections = parseAnalysis(analysis);

  const getSectionIcon = (title: string) => {
    switch (title) {
      case 'Language Note':
        return '🌐';
      case 'Scenario Summary':
        return '📋';
      case 'Possible Applicable Laws':
        return '⚖️';
      case 'Possible Defenses':
        return '🛡️';
      case 'Practical Mitigation Options':
        return '💡';
      case 'Information Gaps':
        return '❓';
      case 'Disclaimer':
        return '⚠️';
      default:
        return '📄';
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto">
      {/* Action Bar */}
      <div className="flex flex-wrap gap-3 mb-4 justify-end">
        <button
          onClick={() => copyToClipboard(analysis)}
          className="flex items-center gap-2 px-4 py-2 bg-white hover:bg-gray-50 text-gray-700 rounded-lg shadow-md hover:shadow-lg transition-all duration-200 border border-gray-200"
          title="Copy entire analysis"
        >
          {showCopyAll ? (
            <>
              <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span className="text-sm font-medium text-green-600">Copied!</span>
            </>
          ) : (
            <>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
              <span className="text-sm font-medium">Copy All</span>
            </>
          )}
        </button>
        
        <button
          onClick={downloadAnalysis}
          className="flex items-center gap-2 px-4 py-2 bg-white hover:bg-gray-50 text-gray-700 rounded-lg shadow-md hover:shadow-lg transition-all duration-200 border border-gray-200"
          title="Download as text file"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
          <span className="text-sm font-medium">Download</span>
        </button>
        
        <button
          onClick={printAnalysis}
          className="flex items-center gap-2 px-4 py-2 bg-white hover:bg-gray-50 text-gray-700 rounded-lg shadow-md hover:shadow-lg transition-all duration-200 border border-gray-200"
          title="Print analysis"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
          </svg>
          <span className="text-sm font-medium">Print</span>
        </button>
      </div>

      {/* Main Analysis Card */}
      <div className="bg-white rounded-2xl shadow-2xl overflow-hidden border border-gray-100">
        {/* Header with Gradient */}
        <div className="relative bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 text-white px-6 sm:px-8 py-6">
          <div className="absolute inset-0 bg-black opacity-10"></div>
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold">Legal Analysis Report</h2>
            </div>
            {language && (
              <div className="flex items-center gap-2 text-blue-100">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" />
                </svg>
                <span className="text-sm font-medium">Detected Language: {language}</span>
              </div>
            )}
          </div>
        </div>

        {/* Sections */}
        <div className="divide-y divide-gray-100">
          {sections.map((section, index) => {
            const isCollapsed = collapsedSections.has(index);
            const isDisclaimer = section.title === 'Disclaimer';
            const isCopied = copiedSection === index;

            return (
              <div 
                key={index}
                className={`transition-all duration-200 ${
                  isDisclaimer ? 'bg-gradient-to-r from-amber-50 to-yellow-50 border-l-4 border-amber-400' : 'hover:bg-gray-50/50'
                }`}
              >
                {/* Section Header */}
                <div
                  className={`px-6 sm:px-8 py-5 ${
                    section.isCollapsible ? 'cursor-pointer' : ''
                  }`}
                  onClick={() => section.isCollapsible && toggleSection(index)}
                >
                  <div className="flex items-center justify-between gap-4">
                    <h3 className={`font-bold flex items-center gap-3 ${
                      isDisclaimer ? 'text-amber-900 text-lg sm:text-xl' : 'text-gray-800 text-lg sm:text-xl'
                    }`}>
                      <span className="text-2xl">{getSectionIcon(section.title)}</span>
                      <span>{section.title}</span>
                    </h3>
                    
                    <div className="flex items-center gap-2">
                      {/* Copy Section Button */}
                      {!isDisclaimer && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            copyToClipboard(`${section.title}\n\n${section.content}`, index);
                          }}
                          className="p-2 hover:bg-white rounded-lg transition-colors"
                          title="Copy this section"
                        >
                          {isCopied ? (
                            <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                          ) : (
                            <svg className="w-5 h-5 text-gray-400 hover:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                            </svg>
                          )}
                        </button>
                      )}
                      
                      {/* Collapse Toggle */}
                      {section.isCollapsible && (
                        <svg
                          className={`w-6 h-6 text-gray-400 transition-transform duration-200 ${
                            isCollapsed ? '' : 'transform rotate-180'
                          }`}
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M19 9l-7 7-7-7"
                          />
                        </svg>
                      )}
                    </div>
                  </div>
                </div>

                {/* Section Content - Always visible since isCollapsible is false */}
                {(!section.isCollapsible || !isCollapsed) && (
                  <div 
                    className={`px-6 sm:px-8 pb-6 ${isDisclaimer ? 'bg-gradient-to-r from-amber-50 to-yellow-50' : ''}`}
                  >
                    <div className={`space-y-3 ${
                      isDisclaimer ? 'text-amber-900 font-semibold text-base' : 'text-gray-700 text-base'
                    }`}>
                      {section.content.split('\n').map((line, lineIndex) => {
                        const trimmedLine = line.trim();
                        if (!trimmedLine) return null;

                        // Check if line is a bullet point
                        if (trimmedLine.startsWith('-') || trimmedLine.startsWith('•') || trimmedLine.startsWith('*')) {
                          return (
                            <div key={lineIndex} className="flex items-start gap-3 pl-2">
                              <span className="text-blue-600 mt-1.5 flex-shrink-0">●</span>
                              <span className="flex-1 leading-relaxed">{trimmedLine.substring(1).trim()}</span>
                            </div>
                          );
                        }

                        // Check if line is numbered
                        if (/^\d+\./.test(trimmedLine)) {
                          const number = trimmedLine.match(/^\d+/)?.[0];
                          const content = trimmedLine.replace(/^\d+\.\s*/, '');
                          return (
                            <div key={lineIndex} className="flex items-start gap-3 pl-2">
                              <span className="text-blue-600 font-bold flex-shrink-0">{number}.</span>
                              <span className="flex-1 leading-relaxed">{content}</span>
                            </div>
                          );
                        }

                        // Check if line looks like a sub-heading (contains colon at end or is bold-like)
                        if (trimmedLine.endsWith(':') && trimmedLine.length < 100) {
                          return (
                            <p key={lineIndex} className="font-bold text-gray-900 mt-4 mb-2">
                              {trimmedLine}
                            </p>
                          );
                        }

                        // Regular paragraph
                        return (
                          <p key={lineIndex} className="leading-relaxed">
                            {line}
                          </p>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
