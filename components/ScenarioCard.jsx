'use client';

import useStore from '../lib/store';

function addCommas(val) {
    if (!val && val !== 0) return '';
    var str = String(val).replace(/,/g, '');
    var parts = str.split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return parts.join('.');
}

function stripCommas(val) {
    if (!val) return '';
    return String(val).replace(/,/g, '');
}

export default function ScenarioCard({ scenario }) {
    var updateScenario = useStore(function (s) { return s.updateScenario; });
    var removeScenario = useStore(function (s) { return s.removeScenario; });
    var scenarios = useStore(function (s) { return s.scenarios; });
    var errors = useStore(function (s) { return s.errors; });
    var calculatedOnce = useStore(function (s) { return s.calculatedOnce; });

    var error = errors[scenario.id];

    function handleChange(field) {
        return function (e) {
            updateScenario(scenario.id, field, e.target.value);
        };
    }

    function handlePrincipalChange(e) {
        var raw = stripCommas(e.target.value);
        if (raw === '' || raw === '-') {
            updateScenario(scenario.id, 'principal', raw);
            return;
        }
        // Allow only numbers and decimal point
        if (/^-?\d*\.?\d*$/.test(raw)) {
            updateScenario(scenario.id, 'principal', raw);
        }
    }

    function handleNumberChange(field) {
        return function (e) {
            var val = e.target.value;
            if (val === '' || val === '-') {
                updateScenario(scenario.id, field, val);
                return;
            }
            updateScenario(scenario.id, field, val);
        };
    }

    var displayPrincipal = addCommas(scenario.principal);

    return (
        <div className="scenario-card">
            <div className="scenario-card-header">
                <input
                    type="text"
                    className="input scenario-name-input"
                    value={scenario.name}
                    onChange={handleChange('name')}
                    placeholder="시나리오 이름"
                />
                {scenarios.length > 1 && (
                    <button
                        className="btn btn-icon btn-delete"
                        onClick={function () { removeScenario(scenario.id); }}
                        title="시나리오 삭제"
                    >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="18" y1="6" x2="6" y2="18" />
                            <line x1="6" y1="6" x2="18" y2="18" />
                        </svg>
                    </button>
                )}
            </div>

            {error && calculatedOnce && (
                <div className="error-message">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="10" />
                        <line x1="12" y1="8" x2="12" y2="12" />
                        <line x1="12" y1="16" x2="12.01" y2="16" />
                    </svg>
                    {error}
                </div>
            )}

            <div className="scenario-fields">
                <div className="field-row">
                    <div className="field-group">
                        <label className="field-label">통화</label>
                        <div className="currency-toggle">
                            <button
                                className={'currency-btn' + (scenario.currency === 'KRW' ? ' active' : '')}
                                onClick={function () { updateScenario(scenario.id, 'currency', 'KRW'); }}
                            >
                                ₩ KRW
                            </button>
                            <button
                                className={'currency-btn' + (scenario.currency === 'USD' ? ' active' : '')}
                                onClick={function () { updateScenario(scenario.id, 'currency', 'USD'); }}
                            >
                                $ USD
                            </button>
                        </div>
                    </div>
                    <div className="field-group">
                        <label className="field-label">계산 모드</label>
                        <div className="currency-toggle">
                            <button
                                className={'currency-btn' + (scenario.mode === 'simple' ? ' active' : '')}
                                onClick={function () { updateScenario(scenario.id, 'mode', 'simple'); }}
                            >
                                단리
                            </button>
                            <button
                                className={'currency-btn' + (scenario.mode === 'compound' ? ' active' : '')}
                                onClick={function () { updateScenario(scenario.id, 'mode', 'compound'); }}
                            >
                                복리
                            </button>
                        </div>
                    </div>
                </div>

                <div className="field-row">
                    <div className="field-group flex-1">
                        <label className="field-label">
                            원금 {scenario.currency === 'KRW' ? '(원)' : '(달러)'}
                            <span className="required">*</span>
                        </label>
                        <input
                            type="text"
                            className={'input' + (!scenario.principal && calculatedOnce ? ' input-error' : '')}
                            value={displayPrincipal}
                            onChange={handlePrincipalChange}
                            placeholder={scenario.currency === 'KRW' ? '예: 10,000,000' : '예: 10,000'}
                            inputMode="decimal"
                        />
                    </div>
                    <div className="field-group flex-1">
                        <label className="field-label">
                            수익률 (%)
                            <span className="required">*</span>
                        </label>
                        <input
                            type="text"
                            className={'input' + (!scenario.rate && calculatedOnce ? ' input-error' : '')}
                            value={scenario.rate}
                            onChange={handleNumberChange('rate')}
                            placeholder="예: 2"
                            inputMode="decimal"
                        />
                    </div>
                </div>

                <div className="field-row">
                    <div className="field-group flex-1">
                        <label className="field-label">
                            기간 (영업일)
                            <span className="required">*</span>
                        </label>
                        <input
                            type="text"
                            className={'input' + (!scenario.period && calculatedOnce ? ' input-error' : '')}
                            value={scenario.period}
                            onChange={handleNumberChange('period')}
                            placeholder="예: 20"
                            inputMode="numeric"
                        />
                    </div>
                    <div className="field-group flex-1">
                        <label className="field-label">수익 주기</label>
                        <select
                            className="input select"
                            value={scenario.cycle}
                            onChange={handleChange('cycle')}
                        >
                            <option value="DAILY">매일 (DAILY)</option>
                            <option value="EVERY_2_BD">2영업일마다</option>
                            <option value="EVERY_3_BD">3영업일마다</option>
                            <option value="WEEKLY_5_BD">주간 (5영업일)</option>
                        </select>
                    </div>
                </div>

                <div className="field-row">
                    <div className="field-group flex-1">
                        <label className="field-label">시작일 (선택)</label>
                        <input
                            type="date"
                            className="input"
                            value={scenario.startDate}
                            onChange={handleChange('startDate')}
                        />
                    </div>
                </div>
            </div>

            {/* Real-time preview */}
            {scenario.principal && scenario.rate && scenario.period && (
                <div className="preview-bar">
                    <span className="preview-label">미리보기</span>
                    <PreviewInfo scenario={scenario} />
                </div>
            )}
        </div>
    );
}

function PreviewInfo({ scenario }) {
    var N = parseInt(scenario.period, 10);
    var step = { DAILY: 1, EVERY_2_BD: 2, EVERY_3_BD: 3, WEEKLY_5_BD: 5 }[scenario.cycle] || 1;

    if (isNaN(N) || N <= 0) return <span>-</span>;

    var K = 1 + Math.floor((N - 1) / step);
    var principal = parseFloat(scenario.principal);
    var rate = parseFloat(scenario.rate) / 100;

    if (isNaN(principal) || principal <= 0 || isNaN(rate) || rate < 0) return <span>-</span>;

    var totalProfit;
    if (scenario.mode === 'compound') {
        var p = principal;
        for (var i = 0; i < K; i++) { p = p * (1 + rate); }
        totalProfit = p - principal;
    } else {
        totalProfit = principal * rate * K;
    }

    var symbol = scenario.currency === 'KRW' ? '₩' : '$';
    var formatted = scenario.currency === 'KRW'
        ? symbol + Math.round(totalProfit).toLocaleString('ko-KR')
        : symbol + totalProfit.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

    return (
        <span className="preview-values">
            이벤트 {K}회 · 예상 수익 <strong>{formatted}</strong>
        </span>
    );
}
