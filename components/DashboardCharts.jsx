'use client';

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, Legend, Area, AreaChart } from 'recharts';
import { formatCurrency } from '../lib/format';

const COLORS = [
    '#00d4ff', '#ff6b35', '#a855f7', '#22c55e', '#f59e0b',
    '#ec4899', '#06b6d4', '#ef4444', '#84cc16', '#8b5cf6',
];

const STROKE_STYLES = [
    null,          // solid
    '8 4',         // dashed
    '3 3',         // dotted
    '12 4 3 4',    // dash-dot
    '6 3',         // short dash
];

export default function DashboardCharts({ scenarios, results, currency }) {
    if (!scenarios || scenarios.length === 0) return null;

    // Bar chart data
    var barData = scenarios.map(function (s, idx) {
        var r = results[s.id];
        if (!r) return null;
        return {
            name: s.name,
            totalProfit: r.totalProfit,
            fill: COLORS[idx % COLORS.length],
        };
    }).filter(Boolean);

    // Line chart data — cumulative profit per event (use business day index for X axis)
    // Build data keyed by business day index across all scenarios
    var allIndices = new Set();
    scenarios.forEach(function (s) {
        var r = results[s.id];
        if (!r) return;
        // Add starting point 0
        allIndices.add(0);
        r.events.forEach(function (ev) {
            allIndices.add(ev.businessDayIndex);
        });
    });

    var sortedIndices = Array.from(allIndices).sort(function (a, b) { return a - b; });

    var lineData = sortedIndices.map(function (bdIdx) {
        var point = { businessDay: bdIdx };
        scenarios.forEach(function (s) {
            var r = results[s.id];
            if (!r) return;
            if (bdIdx === 0) {
                point[s.name] = 0;
                return;
            }
            // Find the last event at or before this business day index
            var lastProfit = null;
            for (var i = 0; i < r.events.length; i++) {
                if (r.events[i].businessDayIndex <= bdIdx) {
                    lastProfit = r.events[i].cumulativeProfit;
                } else {
                    break;
                }
            }
            if (lastProfit !== null) {
                point[s.name] = lastProfit;
            }
        });
        return point;
    });

    var yTickFormatter = function (v) {
        if (currency === 'KRW') {
            if (Math.abs(v) >= 100000000) return (v / 100000000).toFixed(1) + '억';
            if (Math.abs(v) >= 10000) return (v / 10000).toFixed(0) + '만';
            return v;
        }
        if (Math.abs(v) >= 1000000) return (v / 1000000).toFixed(1) + 'M';
        if (Math.abs(v) >= 1000) return (v / 1000).toFixed(1) + 'K';
        return v;
    };

    var CustomTooltipBar = function (props) {
        var active = props.active;
        var payload = props.payload;
        if (active && payload && payload.length) {
            return (
                <div className="chart-tooltip">
                    <p className="tooltip-label">{payload[0].payload.name}</p>
                    <p className="tooltip-value">{formatCurrency(payload[0].value, currency)}</p>
                </div>
            );
        }
        return null;
    };

    var CustomTooltipLine = function (props) {
        var active = props.active;
        var payload = props.payload;
        var label = props.label;
        if (active && payload && payload.length) {
            return (
                <div className="chart-tooltip">
                    <p className="tooltip-label">영업일 {label}</p>
                    {payload.map(function (entry, idx) {
                        return (
                            <p key={idx} style={{ color: entry.color }}>
                                {entry.name}: {formatCurrency(entry.value, currency)}
                            </p>
                        );
                    })}
                </div>
            );
        }
        return null;
    };

    return (
        <div className="charts-grid">
            <div className="section-card chart-card">
                <h3 className="section-title">시나리오별 총 수익</h3>
                <div className="chart-container">
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={barData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                            <XAxis
                                dataKey="name"
                                tick={{ fill: 'var(--text-secondary)', fontSize: 12 }}
                                axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
                            />
                            <YAxis
                                tick={{ fill: 'var(--text-secondary)', fontSize: 12 }}
                                axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
                                tickFormatter={yTickFormatter}
                            />
                            <Tooltip content={<CustomTooltipBar />} />
                            <Bar dataKey="totalProfit" radius={[6, 6, 0, 0]}>
                                {barData.map(function (entry, idx) {
                                    return (
                                        <rect key={idx} fill={entry.fill} />
                                    );
                                })}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            <div className="section-card chart-card">
                <h3 className="section-title">누적 수익 추이</h3>
                <div className="chart-container">
                    <ResponsiveContainer width="100%" height={300}>
                        <AreaChart data={lineData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                            <defs>
                                {scenarios.map(function (s, idx) {
                                    var color = COLORS[idx % COLORS.length];
                                    return (
                                        <linearGradient key={s.id} id={'grad-' + s.id} x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor={color} stopOpacity={0.25 - idx * 0.05} />
                                            <stop offset="95%" stopColor={color} stopOpacity={0.02} />
                                        </linearGradient>
                                    );
                                })}
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                            <XAxis
                                dataKey="businessDay"
                                tick={{ fill: 'var(--text-secondary)', fontSize: 12 }}
                                axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
                                label={{ value: '영업일', position: 'insideBottomRight', offset: -5, fill: 'var(--text-secondary)', fontSize: 11 }}
                            />
                            <YAxis
                                tick={{ fill: 'var(--text-secondary)', fontSize: 12 }}
                                axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
                                tickFormatter={yTickFormatter}
                            />
                            <Tooltip content={<CustomTooltipLine />} />
                            <Legend
                                wrapperStyle={{ color: 'var(--text-secondary)', fontSize: 12 }}
                            />
                            {scenarios.map(function (s, idx) {
                                return (
                                    <Area
                                        key={s.id}
                                        type="monotone"
                                        dataKey={s.name}
                                        stroke={COLORS[idx % COLORS.length]}
                                        strokeWidth={idx === 0 ? 2.5 : 2}
                                        strokeDasharray={STROKE_STYLES[idx % STROKE_STYLES.length] || undefined}
                                        fill={'url(#grad-' + s.id + ')'}
                                        dot={{ r: 3, fill: COLORS[idx % COLORS.length], strokeWidth: 0 }}
                                        activeDot={{ r: 5, strokeWidth: 2, stroke: '#fff' }}
                                    />
                                );
                            })}
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
}
