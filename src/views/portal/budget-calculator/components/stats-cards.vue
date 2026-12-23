<script setup lang="ts">
import { computed } from "vue"
import { useBudget } from "@v/portal/budget-calculator/utils/use-budget"
import { formatCurrency } from "@/lib/utils"

const {
    totalExpenses,
    goalProfit,
    headroom,
    availableToCut,
} = useBudget()

const headroomColor = computed(() => {
    return headroom.value >= 0
        ? "var(--p-primary-500)"
        : "var(--p-red-400)"
})
</script>

<template>
    <div class="stats-cards">
        <div class="st-row">
            <span class="st-label">Все расходы</span>
            <strong class="st-value">{{ formatCurrency(totalExpenses) }}</strong>
        </div>
        <div class="st-row">
            <span class="st-label">Целевая прибыль</span>
            <strong class="st-value">{{ formatCurrency(goalProfit) }}</strong>
        </div>
        <div class="st-row">
            <span class="st-label">Запас / дефицит до цели</span>
            <strong
                class="st-value"
                :style="{ color: headroomColor }"
            >
                {{ formatCurrency(headroom) }}
            </strong>
        </div>
        <div class="st-row">
            <span class="st-label">Доступно для сокращения</span>
            <strong class="st-value">{{ formatCurrency(availableToCut) }}</strong>
        </div>
    </div>
</template>

<style scoped lang="scss">
.stats-cards {
    display: grid;
    gap: $indent-x2;

    .st-row {
        display: flex;
        flex-direction: column;
    }

    .st-label {
        @include h4;

        color: var(--p-budget-calculator-stats-label);
    }

    .st-value {
        @include h4;

        font-weight: 600;
        color: var(--p-budget-calculator-stats-value);
    }
}
</style>
