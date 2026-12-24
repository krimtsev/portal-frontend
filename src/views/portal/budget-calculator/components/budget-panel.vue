<script setup lang="ts">
import { ref } from "vue"
import BButton from "@c/common/b-button/b-button.vue"
import BButtonIcon from "@c/common/b-button-icon/b-button-icon.vue"
import BDialogConfirm from "@c/common/b-dialog/b-dialog-confirm.vue"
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

const resetDialogVisible = ref(false)

function onResetClick(): void {
    resetDialogVisible.value = true
}

function onResetConfirm(): void {
    reset()
    resetDialogVisible.value = false
}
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
                    v-model="state.target"
                    :min="0"
                    :max="100"
                    :step="0.5"
                    :min-fraction-digits="0"
                    :max-fraction-digits="2"
                    locale="ru-RU"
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
                @click="onResetClick"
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

        <b-dialog-confirm
            v-model="resetDialogVisible"
            title="Сброс бюджета"
            @confirm="onResetConfirm"
            @cancel="resetDialogVisible = false"
        >
            <p>
                Вы уверены, что хотите сбросить бюджет к значениям по умолчанию?
                Все внесённые изменения будут потеряны.
            </p>
        </b-dialog-confirm>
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
