'use client';

import { formatCurrency, formatPercent, getCycleLabel, getModeLabel } from '../lib/format';
import { generateCSV, downloadCSV } from '../lib/csv';
import { useState, useEffect } from 'react';

export default function ScenarioDetail({ scenario, result, forceExpanded }) {
    var [expanded, setExpanded] = useState(false);

    useEffect(function () {
        if (forceExpanded !== undefined) {
            setExpanded(forceExpanded);
        }
    }, [forceExpanded]);

    if (!result) return null;

    function handleCSVDownload() {
        var csv = generateCSV(result, scenario.name);
        downloadCSV(csv, (scenario.name || 'scenario') + '.csv');
    }

    return (
        <div className="scenario-detail">
            <button className="accordion-header" onClick={function () { setExpanded(!expanded); }}>
                <div className="accordion-title">
                    <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className={'accordion-arrow' + (expanded ? ' expanded' : '')}
                    >
                        <polyline points="9 18 15 12 9 6" />
                    </svg>
                    <span className="detail-name">{scenario.name}</span>
                    <span className="detail-badge">{getModeLabel(result.mode)}</span>
                    <span className="detail-badge badge-currency">{result.currency}</span>
                </div>
                <div className="accordion-meta">
                    <span>{formatCurrency(result.totalProfit, result.currency)} 수익</span>
                    <span>·</span>
                    <span>{result.eventCount}회</span>
                </div>
            </button>

            {expanded && (
                <div className="accordion-content">
                    <div className="calc-summary">
                        <h4>계산 요약</h4>
                        <div className="summary-grid">
                            <div><span className="label">원금</span><span className="value">{formatCurrency(result.principal, result.currency)}</span></div>
                            <div><span className="label">수익률</span><span className="value">{formatPercent(result.rate)}</span></div>
                            <div><span className="label">영업일수</span><span className="value">{result.period}일</span></div>
                            <div><span className="label">주기</span><span className="value">{getCycleLabel(result.cycle)}</span></div>
                            <div><span className="label">이벤트 횟수</span><span className="value">{result.eventCount}회</span></div>
                            <div><span className="label">총수익</span><span className="value highlight">{formatCurrency(result.totalProfit, result.currency)}</span></div>
                            <div><span className="label">최종금액</span><span className="value highlight">{formatCurrency(result.endingValue, result.currency)}</span></div>
                            <div><span className="label">증가율</span><span className="value">{formatPercent(result.growthRate)}</span></div>
                        </div>
                        {result.mode === 'simple' && (
                            <div className="formula-box">
                                <code>총수익 = {formatCurrency(result.principal, result.currency)} × {formatPercent(result.rate)} × {result.eventCount}회 = {formatCurrency(result.totalProfit, result.currency)}</code>
                            </div>
                        )}
                        {result.mode === 'compound' && (
                            <div className="formula-box">
                                <code>최종금액 = {formatCurrency(result.principal, result.currency)} × (1 + {(result.rate / 100).toFixed(4)})^{result.eventCount} = {formatCurrency(result.endingValue, result.currency)}</code>
                            </div>
                        )}
                    </div>

                    <div className="event-table-container">
                        <div className="table-header-row">
                            <h4>이벤트 일정 테이블</h4>
                            <button className="btn btn-small btn-secondary" onClick={handleCSVDownload}>
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                    <polyline points="7 10 12 15 17 10" />
                                    <line x1="12" y1="15" x2="12" y2="3" />
                                </svg>
                                CSV 다운로드
                            </button>
                        </div>
                        <div className="table-scroll">
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th>#</th>
                                        <th>영업일 인덱스</th>
                                        {result.events[0] && result.events[0].date && <th>날짜</th>}
                                        <th>이벤트 수익</th>
                                        <th>누적 수익</th>
                                        <th>잔액</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {result.events.map(function (ev) {
                                        return (
                                            <tr key={ev.eventNumber}>
                                                <td>{ev.eventNumber}</td>
                                                <td>{ev.businessDayIndex}</td>
                                                {ev.date !== undefined && (
                                                    <td>{ev.date ? formatDateStr(ev.date) : '-'}</td>
                                                )}
                                                <td>{formatCurrency(ev.profit, result.currency)}</td>
                                                <td>{formatCurrency(ev.cumulativeProfit, result.currency)}</td>
                                                <td className="balance-cell">{formatCurrency(ev.balance, result.currency)}</td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

function formatDateStr(date) {
    if (!date) return '-';
    var y = date.getFullYear();
    var m = String(date.getMonth() + 1).padStart(2, '0');
    var d = String(date.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + d;
}
