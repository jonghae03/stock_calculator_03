'use client';

import { useState } from 'react';
import useStore from '../lib/store';
import { formatCurrency, formatPercent, getCycleLabel, getModeLabel } from '../lib/format';
import ScenarioDetail from './ScenarioDetail';
import DashboardCharts from './DashboardCharts';

export default function Dashboard() {
    var scenarios = useStore(function (s) { return s.scenarios; });
    var results = useStore(function (s) { return s.results; });
    var calculatedOnce = useStore(function (s) { return s.calculatedOnce; });
    var [activeTab, setActiveTab] = useState('KRW');
    var [allExpanded, setAllExpanded] = useState(false);
    var [searchTerm, setSearchTerm] = useState('');

    if (!calculatedOnce) {
        return (
            <div className="dashboard-empty">
                <div className="empty-icon">
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
                        <line x1="8" y1="21" x2="16" y2="21" />
                        <line x1="12" y1="17" x2="12" y2="21" />
                    </svg>
                </div>
                <h3>시나리오를 입력하고 계산을 실행하세요</h3>
                <p>위에서 시나리오를 구성한 후 &quot;계산 실행&quot; 버튼을 클릭하면 결과가 여기에 표시됩니다.</p>
            </div>
        );
    }

    // Separate scenarios by currency
    var krwScenarios = [];
    var usdScenarios = [];
    scenarios.forEach(function (s) {
        if (results[s.id]) {
            if (s.currency === 'KRW') krwScenarios.push(s);
            else usdScenarios.push(s);
        }
    });

    var currentScenarios = activeTab === 'KRW' ? krwScenarios : usdScenarios;

    // Filter by search
    var filteredScenarios = currentScenarios;
    if (searchTerm) {
        filteredScenarios = currentScenarios.filter(function (s) {
            return s.name.toLowerCase().includes(searchTerm.toLowerCase());
        });
    }

    // KPI calculations
    var kpis = computeKPIs(filteredScenarios, results, activeTab);

    return (
        <div className="dashboard">
            <div className="dashboard-header">
                <h2 className="dashboard-title">결과 대시보드</h2>
                <div className="tab-group">
                    <button
                        className={'tab-btn' + (activeTab === 'KRW' ? ' active' : '')}
                        onClick={function () { setActiveTab('KRW'); }}
                    >
                        ₩ KRW {krwScenarios.length > 0 && <span className="tab-count">{krwScenarios.length}</span>}
                    </button>
                    <button
                        className={'tab-btn' + (activeTab === 'USD' ? ' active' : '')}
                        onClick={function () { setActiveTab('USD'); }}
                    >
                        $ USD {usdScenarios.length > 0 && <span className="tab-count">{usdScenarios.length}</span>}
                    </button>
                </div>
            </div>

            {filteredScenarios.length === 0 ? (
                <div className="dashboard-empty small">
                    <p>{activeTab} 통화로 설정된 유효한 시나리오가 없습니다.</p>
                </div>
            ) : (
                <>
                    {/* KPI Cards */}
                    <div className="kpi-grid">
                        <div className="kpi-card">
                            <div className="kpi-label">총 수익 합계</div>
                            <div className="kpi-value">{formatCurrency(kpis.totalProfit, activeTab)}</div>
                        </div>
                        <div className="kpi-card">
                            <div className="kpi-label">가중 평균 수익률</div>
                            <div className="kpi-value">{formatPercent(kpis.weightedAvgRate)}</div>
                        </div>
                        <div className="kpi-card highlight-card">
                            <div className="kpi-label">최고 수익 시나리오</div>
                            <div className="kpi-value kpi-name">{kpis.bestScenarioName}</div>
                            <div className="kpi-sub">{formatCurrency(kpis.bestScenarioProfit, activeTab)}</div>
                        </div>
                        <div className="kpi-card">
                            <div className="kpi-label">이벤트 총 횟수</div>
                            <div className="kpi-value">{kpis.totalEvents}</div>
                        </div>
                    </div>

                    {/* Comparison Table */}
                    <div className="section-card">
                        <h3 className="section-title">시나리오 비교 테이블</h3>
                        <div className="table-scroll">
                            <table className="data-table comparison-table">
                                <thead>
                                    <tr>
                                        <th>시나리오명</th>
                                        <th>원금</th>
                                        <th>수익률(%)</th>
                                        <th>영업일수</th>
                                        <th>주기</th>
                                        <th>모드</th>
                                        <th>이벤트 횟수</th>
                                        <th>총수익</th>
                                        <th>최종금액</th>
                                        <th>증가율</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredScenarios.map(function (s) {
                                        var r = results[s.id];
                                        if (!r) return null;
                                        return (
                                            <tr key={s.id}>
                                                <td className="name-cell">{s.name}</td>
                                                <td>{formatCurrency(r.principal, activeTab)}</td>
                                                <td>{formatPercent(r.rate)}</td>
                                                <td>{r.period}</td>
                                                <td>{getCycleLabel(r.cycle)}</td>
                                                <td>{getModeLabel(r.mode)}</td>
                                                <td>{r.eventCount}</td>
                                                <td className="profit-cell">{formatCurrency(r.totalProfit, activeTab)}</td>
                                                <td className="balance-cell">{formatCurrency(r.endingValue, activeTab)}</td>
                                                <td>{formatPercent(r.growthRate)}</td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Charts */}
                    <DashboardCharts scenarios={filteredScenarios} results={results} currency={activeTab} />

                    {/* Scenario Details (Accordion) */}
                    <div className="section-card">
                        <div className="section-header-row">
                            <h3 className="section-title">시나리오 상세</h3>
                            <div className="detail-controls">
                                <input
                                    type="text"
                                    className="input search-input"
                                    placeholder="시나리오 검색..."
                                    value={searchTerm}
                                    onChange={function (e) { setSearchTerm(e.target.value); }}
                                />
                                <button
                                    className="btn btn-small btn-secondary"
                                    onClick={function () { setAllExpanded(!allExpanded); }}
                                >
                                    {allExpanded ? '전체 접기' : '전체 펼치기'}
                                </button>
                            </div>
                        </div>
                        {filteredScenarios.map(function (s) {
                            var r = results[s.id];
                            if (!r) return null;
                            return <ScenarioDetail key={s.id} scenario={s} result={r} forceExpanded={allExpanded} />;
                        })}
                    </div>
                </>
            )}
        </div>
    );
}

function computeKPIs(scenarioList, results, currency) {
    var totalProfit = 0;
    var totalPrincipal = 0;
    var totalEvents = 0;
    var bestProfit = -Infinity;
    var bestName = '-';

    scenarioList.forEach(function (s) {
        var r = results[s.id];
        if (!r) return;
        totalProfit += r.totalProfit;
        totalPrincipal += r.principal;
        totalEvents += r.eventCount;
        if (r.totalProfit > bestProfit) {
            bestProfit = r.totalProfit;
            bestName = s.name;
        }
    });

    var weightedAvgRate = totalPrincipal > 0
        ? scenarioList.reduce(function (sum, s) {
            var r = results[s.id];
            if (!r) return sum;
            return sum + (r.rate * r.principal / totalPrincipal);
        }, 0)
        : 0;

    return {
        totalProfit: totalProfit,
        weightedAvgRate: weightedAvgRate,
        bestScenarioName: bestName,
        bestScenarioProfit: bestProfit === -Infinity ? 0 : bestProfit,
        totalEvents: totalEvents,
    };
}
