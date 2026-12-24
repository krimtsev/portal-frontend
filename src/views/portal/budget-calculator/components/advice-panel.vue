<script setup lang="ts">
import { computed } from "vue"
import PrimeColumn from "primevue/column"
import PrimeDataTable from "primevue/datatable"
import BInputNumber from "@c/common/b-input/b-input-number.vue"
import type { AdviceStatus } from "@v/portal/budget-calculator/definitions/budget-calculator"
import { useBudget } from "@v/portal/budget-calculator/utils/use-budget"
import { formatCurrency, formatPercent } from "@/lib/utils"

const {
    state,
    headroom,
    salaryPct,
    adviceChecks,
    zeroItemsCount,
} = useBudget()

const profitMet = computed(() => headroom.value >= 0)

const salaryStatus = computed<AdviceStatus>(() => {
    const p = salaryPct.value
    const lim = state.limits.salary
    if (p >= lim) return "exceeded"
    if (p >= lim * 0.95) return "review"
    return "within"
})
</script>

<template>
    <details class="advice-panel" open>
        <summary class="adv-summary">Подсказки по расходам</summary>

        <p class="adv-caption">
            Зарплаты — не выше 50% оборота. Остальные пороги — стартовые управленческие
            ориентиры для проверки, а не нормы BRITVA или рынка. Они меняются ниже.
            Подсказки относятся к плановому бюджету.
        </p>

        <div aria-live="polite">
            <div v-if="profitMet" class="adv-item adv-item-within">
                <h3>Цель по прибыли выполнена</h3>
                <p>
                    Запас сверх цели: {{ formatCurrency(headroom) }}.
                    Прибыль рассчитана только по заполненным расходам.
                </p>
            </div>
            <div v-else class="adv-item adv-item-exceeded">
                <h3>Цель по прибыли не выполнена</h3>
                <p>
                    Дефицит до цели: {{ formatCurrency(-headroom) }}.
                    Уменьшите расходы или пересмотрите цель.
                </p>
            </div>

            <div class="adv-item" :class="`adv-item-${salaryStatus}`">
                <h3>Зарплаты: {{ formatPercent(salaryPct) }}</h3>
                <p v-if="salaryStatus === 'exceeded'">
                    Превышен жёсткий потолок {{ state.limits.salary }}%.
                </p>

                <p v-else-if="salaryStatus === 'review'">
                    Близко к потолку {{ state.limits.salary }}%.
                    Учитываются все строки категории «Зарплаты», включая премии.
                </p>

                <p v-else>В пределах потолка {{ state.limits.salary }}%.</p>
            </div>

            <div v-if="zeroItemsCount > 0" class="adv-item adv-item-review">
                <h3>Есть незаполненные бюджеты: {{ zeroItemsCount }}</h3>
                <p>
                    Проверь нулевые статьи. Если расход ожидается, внеси сумму — иначе расчёт завышает прибыль.
                    Ноль допустим, если статья действительно не используется.
                </p>
            </div>
        </div>

        <details class="adv-nested">
            <summary>Пороги и состав расходов</summary>

            <div class="adv-limits">
                <label class="adv-field">
                    <span>Аренда, %</span>
                    <b-input-number
                        v-model="state.limits.rent"
                        :min="0"
                        :max="100"
                        :step="0.5"
                        :min-fraction-digits="0"
                        :max-fraction-digits="2"
                        locale="ru-RU"
                        class="full-width"
                    />
                </label>

                <label class="adv-field">
                    <span>Закупки, %</span>
                    <b-input-number
                        v-model="state.limits.purchases"
                        :min="0"
                        :max="100"
                        :step="0.5"
                        :min-fraction-digits="0"
                        :max-fraction-digits="2"
                        locale="ru-RU"
                        class="full-width"
                    />
                </label>

                <label class="adv-field">
                    <span>Реклама + маркетсбор, %</span>
                    <b-input-number
                        v-model="state.limits.marketing"
                        :min="0"
                        :max="100"
                        :step="0.5"
                        :min-fraction-digits="0"
                        :max-fraction-digits="2"
                        locale="ru-RU"
                        class="full-width"
                    />
                </label>

                <label class="adv-field">
                    <span>Связь и сервисы, %</span>
                    <b-input-number
                        v-model="state.limits.services"
                        :min="0"
                        :max="100"
                        :step="0.5"
                        :min-fraction-digits="0"
                        :max-fraction-digits="2"
                        locale="ru-RU"
                        class="full-width"
                    />
                </label>
            </div>

            <prime-data-table
                :value="adviceChecks"
                scrollable
                size="small"
                class="adv-table"
            >
                <prime-column
                    field="name"
                    header="Расходы и состав"
                >
                    <template #body="{ data }">
                        <div class="adv-value">
                            {{ data.name }}
                        </div>
                        <div class="adv-hint">
                            {{ data.composition }}
                        </div>
                    </template>
                </prime-column>

                <prime-column
                    header="Сейчас"
                    header-class="num"
                    body-class="num"
                >
                    <template #body="{ data }">
                        <div class="adv-value">
                            {{ formatPercent(data.current) }}
                        </div>
                    </template>
                </prime-column>

                <prime-column
                    header="Порог"
                    header-class="num"
                    body-class="num"
                >
                    <template #body="{ data }">
                        <div class="adv-value">
                            {{ formatPercent(data.limit) }} · {{ data.limitKind }}
                        </div>
                    </template>
                </prime-column>

                <prime-column
                    header="Выше порога"
                    header-class="num"
                    body-class="num"
                >
                    <template #body="{ data }">
                        <div class="adv-value">
                            {{ data.current > data.limit ? formatPercent(data.current - data.limit) : '—' }}
                        </div>
                    </template>
                </prime-column>
            </prime-data-table>

            <p class="adv-caption">
                Состав определяется категориями и названиями статей; для своих статей проверь
                его в таблице. Роялти, обязательные платежи и налоги не предлагаются
                к произвольному сокращению. Превышения разных ориентиров не складываются
                в обещанную экономию.
            </p>
        </details>
    </details>
</template>

<style scoped lang="scss">
.advice-panel {
    margin: $indent-x2 0;
    padding: $indent-x2;
    background: var(--p-budget-calculator-content-background);
    border: 1px solid var(--p-divider-border-color);
    border-radius: var(--p-form-field-border-radius);
}

.adv-summary {
    cursor: pointer;
    color: var(--p-primary-color);
}

.adv-nested {
    container-type: inline-size;

    summary {
        color: var(--p-primary-color);
        cursor: pointer;
    }
}

.adv-caption {
    color: var(--p-budget-calculator-advice-caption-color);
    margin: $indent-x1 0;
}

.adv-item {
    padding: $indent-x1 0;
    border-bottom: 1px solid var(--p-divider-border-color);

    &:last-child {
        border: 0;
    }

    h3 {
        margin: 0 0 $indent-x1;
    }

    p  {
        margin: 0;
        color: var(--p-budget-calculator-advice-item-text-color);
    }
}

.adv-item-within h3 {
    color: var(--p-budget-calculator-advice-status-within-color);
}

.adv-item-review h3 {
    color: var(--p-budget-calculator-advice-status-review-color);
}

.adv-item-exceeded h3 {
    color: var(--p-budget-calculator-advice-status-exceeded-color);
}

.adv-limits {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: $indent-x2;
    margin: $indent-x2 0;

    @container (max-width: calc(4 * 250px + 3 * #{$indent-x2})) {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    @container (max-width: calc(2 * 250px + #{$indent-x2})) {
        grid-template-columns: 1fr;
    }
}
.adv-field {
    display: flex;
    flex-direction: column;
    gap: $indent-x1;

    & > span {
        color: var(--p-budget-calculator-advice-field-label-color);
    }
}

.adv-hint {
    @include hint;

    color: var(--p-budget-calculator-advice-hint-color);
}

.adv-table {
    border-bottom: 1px solid var(--p-divider-border-color);

    :deep(.p-datatable-tbody > tr:last-child > td) {
        border-bottom: 0 !important;
    }
}
</style>
