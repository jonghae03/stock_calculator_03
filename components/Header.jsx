'use client';

import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';
import useStore from '../lib/store';

export default function Header() {
    var addScenario = useStore(function (s) { return s.addScenario; });
    var calculateAll = useStore(function (s) { return s.calculateAll; });
    var resetAll = useStore(function (s) { return s.resetAll; });
    var { theme, setTheme } = useTheme();
    var [mounted, setMounted] = useState(false);

    useEffect(function () { setMounted(true); }, []);

    return (
        <header className="header">
            <div className="header-left">
                <div className="logo">
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
                        <polyline points="16 7 22 7 22 13" />
                    </svg>
                    <h1 className="logo-text">Yield Calculator</h1>
                </div>
                <p className="tagline">수익률 시나리오 비교 분석 대시보드</p>
            </div>
            <div className="header-actions">
                <button className="btn btn-secondary" onClick={resetAll} title="초기화">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                        <path d="M3 3v5h5" />
                    </svg>
                    초기화
                </button>
                <button className="btn btn-accent" onClick={addScenario} title="시나리오 추가">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="12" y1="5" x2="12" y2="19" />
                        <line x1="5" y1="12" x2="19" y2="12" />
                    </svg>
                    시나리오 추가
                </button>
                <button className="btn btn-primary btn-calculate" onClick={calculateAll}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <polygon points="5 3 19 12 5 21 5 3" />
                    </svg>
                    계산 실행
                </button>
                {mounted && (
                    <button
                        className="btn btn-icon"
                        onClick={function () { setTheme(theme === 'dark' ? 'light' : 'dark'); }}
                        title={theme === 'dark' ? '라이트 모드' : '다크 모드'}
                    >
                        {theme === 'dark' ? (
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <circle cx="12" cy="12" r="5" />
                                <line x1="12" y1="1" x2="12" y2="3" />
                                <line x1="12" y1="21" x2="12" y2="23" />
                                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                                <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                                <line x1="1" y1="12" x2="3" y2="12" />
                                <line x1="21" y1="12" x2="23" y2="12" />
                                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                                <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
                            </svg>
                        ) : (
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                            </svg>
                        )}
                    </button>
                )}
            </div>
        </header>
    );
}
