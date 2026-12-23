<script setup lang="ts">
import BButton from "@c/common/b-button/b-button.vue"
import BButtonIcon from "@c/common/b-button-icon/b-button-icon.vue"
import BInputNumber from "@c/common/b-input/b-input-number.vue"
import AdvicePanel from "@v/portal/budget-calculator/components/advice-panel.vue"
import BudgetTable from "@v/portal/budget-calculator/components/budget-table.vue"
import StatsCards from "@v/portal/budget-calculator/components/stats-cards.vue"
import SummaryChart from "@v/portal/budget-calculator/components/summary-chart.vue"
import { useBudget } from "@v/portal/budget-calculator/utils/use-budget"

const {
    state,
    fitToTarget,
    reset,
    lockAll,
    unlockAll,
} = useBudget()
</script>

<template>
    <div class="budget-panel">
        <div class="bp-hint">
            <p>Все статьи редактируются. </p>
            <ul>
                <li>Нажмите на категорию, чтобы скрыть или раскрыть её.</li>
                <li>Замок защищает статью от автоматического сокращения.</li>
            </ul>
        </div>

        <div class="bp-controls">
            <label class="bp-field">
                <span>Оборот ₽</span>

                <b-input-number
                    :model-value="state.revenue"
                    @update:model-value="(v) => { state.revenue = Number(v) || 0 }"
                    class="full-width"
                />
            </label>

            <label class="bp-field">
                <span>Целевая прибыль %</span>

                <b-input-number
                    :model-value="state.target"
                    @update:model-value="(v) => { state.target = Number(v) || 0 }"
                    class="full-width"
                />
            </label>

            <b-button
                label="Подогнать расходы под цель"
                @click="fitToTarget"
            />

            <b-button
                label="Сбросить"
                severity="secondary"
                @click="reset"
            />
        </div>

        <div class="bp-summary">
            <summary-chart />

            <stats-cards />
        </div>

        <advice-panel />

        <div class="bp-controls">
            <b-button-icon
                label="Защитить все"
                severity="secondary"
                icon="pi-lock"
                variant="outlined"
                @click="lockAll"
            />

            <b-button-icon
                label="Разрешить сокращать все"
                severity="secondary"
                icon="pi-lock-open"
                variant="outlined"
                @click="unlockAll"
            />
        </div>

        <budget-table />
    </div>
</template>

<style scoped lang="scss">
.budget-panel {
    .bp-hint {
        @include text-content;

        p {
            margin: 0;
        }
    }

    .bp-controls {
        display: flex;
        gap: $indent-x2;
        flex-wrap: wrap;
        align-items: end;
        margin: $indent-x3 0;

        .bp-field {
            display: flex;
            flex-direction: column;
            gap: $indent-x1;
            flex: 0 0 200px;
            min-width: 0;
        }

        .bp-field > span {
            color: var(--p-budget-calculator-label);
        }
    }

    .bp-summary {
        display: flex;
        gap: $indent-x8;
        align-items: center;
        flex-wrap: wrap;
        margin: $indent-x3 0;
    }
}
</style>
