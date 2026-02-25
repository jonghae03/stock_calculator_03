'use client';

import Header from '../components/Header';
import ScenarioCard from '../components/ScenarioCard';
import Dashboard from '../components/Dashboard';
import useStore from '../lib/store';

import { useState, useEffect } from 'react';

export default function Home() {
  const [hydrated, setHydrated] = useState(false);
  var scenarios = useStore(function (s) { return s.scenarios; });
  var decimalSettings = useStore(function (s) { return s.decimalSettings; });
  var updateDecimalSetting = useStore(function (s) { return s.updateDecimalSetting; });

  useEffect(function () {
    useStore.persist.rehydrate();
    setHydrated(true);
  }, []);

  if (!hydrated) {
    return <div className="app-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', color: 'var(--text-secondary)' }}>로딩 중...</div>;
  }

  return (
    <div className="app-container">
      <Header />
      <main className="main-content">
        <section className="scenarios-section">
          <div className="section-header-row">
            <h2 className="section-title">시나리오 입력</h2>
            <div className="decimal-controls">
              <label className="decimal-label">
                KRW 소수점:
                <select
                  className="input input-mini"
                  value={decimalSettings.KRW}
                  onChange={function (e) { updateDecimalSetting('KRW', parseInt(e.target.value, 10)); }}
                >
                  <option value="0">0자리 (원 단위)</option>
                  <option value="1">1자리</option>
                  <option value="2">2자리</option>
                </select>
              </label>
              <label className="decimal-label">
                USD 소수점:
                <select
                  className="input input-mini"
                  value={decimalSettings.USD}
                  onChange={function (e) { updateDecimalSetting('USD', parseInt(e.target.value, 10)); }}
                >
                  <option value="0">0자리</option>
                  <option value="1">1자리</option>
                  <option value="2">2자리 (센트)</option>
                  <option value="3">3자리</option>
                  <option value="4">4자리</option>
                </select>
              </label>
            </div>
          </div>
          <div className="scenarios-grid">
            {scenarios.map(function (s) {
              return <ScenarioCard key={s.id} scenario={s} />;
            })}
          </div>
        </section>
        <section className="results-section">
          <Dashboard />
        </section>
      </main>
      <footer className="app-footer">
        <p>© 2026 Yield Calculator · 영업일 = 토/일 제외 · 한국 공휴일 미반영 (향후 확장 예정)</p>
        <p className="footer-note">
          향후 확장: 공휴일 캘린더 | 환율 합산(KRW↔USD) | 세금/수수료 | 랜덤 수익률(변동성) | 몬테카를로 시뮬레이션
        </p>
      </footer>
    </div>
  );
}
