/**
 * Generate a CSV string from a scenario result's events array.
 */
export function generateCSV(result, scenarioName) {
    const headers = [
        '시나리오',
        '이벤트 번호',
        '영업일 인덱스',
        '날짜',
        '이벤트 수익',
        '누적 수익',
        '잔액',
    ];

    const rows = result.events.map(function (e) {
        return [
            scenarioName || '-',
            e.eventNumber,
            e.businessDayIndex,
            e.date ? formatDate(e.date) : '-',
            formatNumber(e.profit, result.currency),
            formatNumber(e.cumulativeProfit, result.currency),
            formatNumber(e.balance, result.currency),
        ].join(',');
    });

    const csvContent = [headers.join(','), ...rows].join('\n');
    return csvContent;
}

/**
 * Trigger a CSV file download in the browser.
 */
export function downloadCSV(csvContent, filename) {
    const BOM = '\uFEFF';
    const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename || 'scenario.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

function formatDate(date) {
    if (!date) return '';
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + d;
}

function formatNumber(num, currency) {
    if (currency === 'USD') {
        return num.toFixed(2);
    }
    return Math.round(num).toString();
}
