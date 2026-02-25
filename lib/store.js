import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { calculate } from './calculator';

function createEmptyScenario(nextId) {
    const id = nextId;
    return {
        id,
        name: '시나리오 ' + id,
        currency: 'KRW',
        principal: '',
        rate: '',
        period: '',
        cycle: 'DAILY',
        mode: 'simple',
        startDate: '',
    };
}

const useStore = create(
    persist(
        function (set, get) {
            return {
                scenarios: [createEmptyScenario(1)],
                results: {},
                calculatedOnce: false,
                decimalSettings: { KRW: 0, USD: 2 },
                errors: {},
                nextId: 2,

                addScenario: function () {
                    set(function (state) {
                        const nextId = state.nextId || 1;
                        return {
                            scenarios: [...state.scenarios, createEmptyScenario(nextId)],
                            nextId: nextId + 1,
                        };
                    });
                },

                removeScenario: function (id) {
                    set(function (state) {
                        const filtered = state.scenarios.filter(function (s) { return s.id !== id; });
                        if (filtered.length === 0) {
                            return { scenarios: [createEmptyScenario(state.nextId)], results: {}, errors: {}, nextId: state.nextId + 1 };
                        }
                        var newResults = Object.assign({}, state.results);
                        delete newResults[id];
                        var newErrors = Object.assign({}, state.errors);
                        delete newErrors[id];
                        return { scenarios: filtered, results: newResults, errors: newErrors };
                    });
                },

                updateScenario: function (id, field, value) {
                    set(function (state) {
                        return {
                            scenarios: state.scenarios.map(function (s) {
                                if (s.id !== id) return s;
                                var updated = Object.assign({}, s);
                                updated[field] = value;
                                return updated;
                            }),
                        };
                    });
                },

                updateDecimalSetting: function (currency, decimals) {
                    set(function (state) {
                        var newSettings = Object.assign({}, state.decimalSettings);
                        newSettings[currency] = decimals;
                        return { decimalSettings: newSettings };
                    });
                },

                calculateAll: function () {
                    var state = get();
                    var newResults = {};
                    var newErrors = {};

                    state.scenarios.forEach(function (scenario) {
                        var startDate = scenario.startDate ? new Date(scenario.startDate) : null;
                        var result = calculate({
                            principal: scenario.principal,
                            rate: scenario.rate,
                            period: scenario.period,
                            cycle: scenario.cycle,
                            mode: scenario.mode,
                            currency: scenario.currency,
                            startDate: startDate,
                            decimals: state.decimalSettings[scenario.currency],
                        });

                        if (result.error) {
                            newErrors[scenario.id] = result.error;
                        } else {
                            newResults[scenario.id] = result;
                            newErrors[scenario.id] = null;
                        }
                    });

                    set({ results: newResults, errors: newErrors, calculatedOnce: true });
                },

                resetAll: function () {
                    set({
                        scenarios: [createEmptyScenario(1)],
                        results: {},
                        errors: {},
                        calculatedOnce: false,
                        nextId: 2,
                    });
                },
            };
        },
        {
            name: 'stock-calc-storage',
            storage: createJSONStorage(function () { return localStorage; }),
            skipHydration: true,
        }
    )
);

export default useStore;
