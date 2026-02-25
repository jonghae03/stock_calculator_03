import Big from 'big.js';

// --- Business Day Utilities ---

/**
 * Check if a date is a business day (not Saturday or Sunday).
 * Extension point: pass holidays array to exclude additional dates.
 */
function isBusinessDay(date, holidays) {
  const day = date.getDay();
  if (day === 0 || day === 6) return false;
  // TODO: Future extension — check against holidays array
  // if (holidays && holidays.some(h => h.getTime() === date.getTime())) return false;
  return true;
}

/**
 * Generate an array of business day dates starting from startDate.
 * Returns N business day Date objects.
 */
export function generateBusinessDays(startDate, n, holidays) {
  if (!startDate || n <= 0) return [];
  const days = [];
  const current = new Date(startDate);
  current.setHours(0, 0, 0, 0);
  while (days.length < n) {
    if (isBusinessDay(current, holidays)) {
      days.push(new Date(current));
    }
    current.setDate(current.getDate() + 1);
  }
  return days;
}

// --- Rounding ---

const ROUNDING_DEFAULTS = {
  KRW: 0,
  USD: 2,
};

export function roundByCurrency(value, currency, decimals) {
  const dp = decimals !== undefined ? decimals : (ROUNDING_DEFAULTS[currency] || 0);
  return new Big(value).round(dp, Big.roundHalfUp).toNumber();
}

// --- Core Calculation ---

const STEP_MAP = {
  DAILY: 1,
  EVERY_2_BD: 2,
  EVERY_3_BD: 3,
  WEEKLY_5_BD: 5,
};

/**
 * Validate inputs. Returns { valid: true } or { valid: false, error: string }.
 */
export function validateInputs(principal, rate, period) {
  if (principal === null || principal === undefined || principal === '') {
    return { valid: false, error: '원금을 입력해주세요.' };
  }
  if (rate === null || rate === undefined || rate === '') {
    return { valid: false, error: '수익률을 입력해주세요.' };
  }
  if (period === null || period === undefined || period === '') {
    return { valid: false, error: '기간(영업일 수)을 입력해주세요.' };
  }
  const p = Number(principal);
  const r = Number(rate);
  const n = Number(period);
  if (isNaN(p) || p <= 0) {
    return { valid: false, error: '원금은 0보다 큰 숫자여야 합니다.' };
  }
  if (isNaN(r) || r < 0) {
    return { valid: false, error: '수익률은 0 이상이어야 합니다.' };
  }
  if (isNaN(n) || n <= 0 || !Number.isInteger(n)) {
    return { valid: false, error: '기간은 1 이상의 정수여야 합니다.' };
  }
  return { valid: true };
}

/**
 * Calculate yield for a scenario.
 * 
 * @param {object} params
 * @param {number} params.principal - 원금
 * @param {number} params.rate - 수익률 (%, e.g. 2 for 2%)
 * @param {number} params.period - 영업일 수
 * @param {string} params.cycle - DAILY | EVERY_2_BD | EVERY_3_BD | WEEKLY_5_BD
 * @param {string} params.mode - 'simple' | 'compound'
 * @param {string} params.currency - 'KRW' | 'USD'
 * @param {Date|null} params.startDate - optional start date
 * @param {number} params.decimals - optional override for decimal places
 * 
 * @returns {object} { events, totalProfit, endingValue, eventCount, ... }
 */
export function calculate(params) {
  const { principal, rate, period, cycle, mode, currency, startDate, decimals } = params;

  const validation = validateInputs(principal, rate, period);
  if (!validation.valid) {
    return { error: validation.error };
  }

  const N = Number(period);
  const step = STEP_MAP[cycle] || 1;
  const rateDecimal = new Big(rate).div(100);
  const principalBig = new Big(principal);

  // Event indices: 1, 1+step, 1+2*step, ... <= N
  // K = 1 + floor((N-1)/step) for N >= 1
  const K = 1 + Math.floor((N - 1) / step);

  // Generate business day dates if startDate is provided
  let businessDays = null;
  if (startDate) {
    businessDays = generateBusinessDays(startDate, N);
  }

  const events = [];
  let cumulativeProfit = new Big(0);

  if (mode === 'compound') {
    // Compound interest
    let currentPrincipal = new Big(principalBig);
    for (let i = 0; i < K; i++) {
      const eventIndex = 1 + i * step; // 1-based business day index
      const profit = currentPrincipal.times(rateDecimal);
      const roundedProfit = roundByCurrency(profit, currency, decimals);
      currentPrincipal = currentPrincipal.plus(new Big(roundedProfit));
      cumulativeProfit = cumulativeProfit.plus(new Big(roundedProfit));

      events.push({
        eventNumber: i + 1,
        businessDayIndex: eventIndex,
        date: businessDays ? businessDays[eventIndex - 1] : null,
        profit: roundedProfit,
        cumulativeProfit: roundByCurrency(cumulativeProfit, currency, decimals),
        balance: roundByCurrency(currentPrincipal, currency, decimals),
      });
    }

    const totalProfit = roundByCurrency(cumulativeProfit, currency, decimals);
    const endingValue = roundByCurrency(currentPrincipal, currency, decimals);

    return {
      events,
      totalProfit,
      endingValue,
      eventCount: K,
      step,
      period: N,
      mode: 'compound',
      currency,
      principal: Number(principal),
      rate: Number(rate),
      cycle,
      growthRate: roundByCurrency(new Big(endingValue).minus(principalBig).div(principalBig).times(100), currency === 'KRW' ? 'USD' : 'USD'), // always 2dp for %
    };
  } else {
    // Simple interest
    const profitPerEvent = roundByCurrency(principalBig.times(rateDecimal), currency, decimals);

    for (let i = 0; i < K; i++) {
      const eventIndex = 1 + i * step;
      cumulativeProfit = cumulativeProfit.plus(new Big(profitPerEvent));

      events.push({
        eventNumber: i + 1,
        businessDayIndex: eventIndex,
        date: businessDays ? businessDays[eventIndex - 1] : null,
        profit: profitPerEvent,
        cumulativeProfit: roundByCurrency(cumulativeProfit, currency, decimals),
        balance: roundByCurrency(principalBig.plus(cumulativeProfit), currency, decimals),
      });
    }

    const totalProfit = roundByCurrency(cumulativeProfit, currency, decimals);
    const endingValue = roundByCurrency(principalBig.plus(cumulativeProfit), currency, decimals);

    return {
      events,
      totalProfit,
      endingValue,
      eventCount: K,
      step,
      period: N,
      mode: 'simple',
      currency,
      principal: Number(principal),
      rate: Number(rate),
      cycle,
      growthRate: roundByCurrency(new Big(totalProfit).div(principalBig).times(100), 'USD'),
    };
  }
}
