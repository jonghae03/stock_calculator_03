/**
 * Format a number with locale-appropriate thousands separators.
 */
export function formatCurrency(value, currency) {
    if (value === null || value === undefined) return '-';
    if (currency === 'KRW') {
        return '₩' + Math.round(value).toLocaleString('ko-KR');
    }
    return '$' + Number(value).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/**
 * Format a percentage value.
 */
export function formatPercent(value) {
    if (value === null || value === undefined) return '-';
    return Number(value).toFixed(2) + '%';
}

/**
 * Get cycle display name.
 */
export function getCycleLabel(cycle) {
    var labels = {
        DAILY: '매일',
        EVERY_2_BD: '2영업일',
        EVERY_3_BD: '3영업일',
        WEEKLY_5_BD: '주간(5영업일)',
    };
    return labels[cycle] || cycle;
}

/**
 * Get mode display name.
 */
export function getModeLabel(mode) {
    return mode === 'compound' ? '복리' : '단리';
}
