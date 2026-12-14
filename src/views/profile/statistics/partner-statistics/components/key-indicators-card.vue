<script setup lang="ts">
import { computed } from "vue"
import type { PartnerKeyIndicators } from "@v/profile/statistics/partner-statistics/definitions/partner-statistics"
import { formatShortPrice } from "@/lib/utils"

const props = defineProps<{
    data: PartnerKeyIndicators
}>()

// Выручка
const revenueCurrentPercent = computed(() => {
    return props.data.revenue.max > 0
        ? (props.data.revenue.current / props.data.revenue.max) * 100
        : 0
})
const revenueAvgPercent = computed(() => {
    return props.data.revenue.max > 0
        ? (props.data.revenue.average / props.data.revenue.max) * 100
        : 0
})

// Средний чек
const checkCurrentPercent = computed(() => {
    return props.data.average_check.max > 0
        ? (props.data.average_check.current / props.data.average_check.max) * 100
        : 0
})
const checkAvgPercent = computed(() => {
    return props.data.average_check.max > 0
        ? (props.data.average_check.average / props.data.average_check.max) * 100
        : 0
})
</script>

<template>
    <div class="key-indicators-card">
        <h3 class="key-indicators-title">Ключевые показатели по сети</h3>

        <!-- Выручка -->
        <div class="indicator-row">
            <div class="indicator-header">
                <span class="indicator-label">Валовая выручка</span>
                <span class="indicator-value">{{ formatShortPrice(data.revenue.current) }}</span>
            </div>

            <div class="indicator-bar-wrapper">
                <div class="indicator-bar-track">
                    <div
                        class="indicator-bar-fill"
                        :style="{ width: `${revenueCurrentPercent}%` }"
                    />
                    <div
                        class="indicator-bar-tick"
                        :style="{ left: `${revenueAvgPercent}%` }"
                        title="Среднее по сети"
                    />
                </div>
            </div>

            <div class="indicator-footer">
                <span>Среднее по сети: {{ formatShortPrice(data.revenue.average) }}</span>
            </div>
        </div>

        <!-- Средний чек -->
        <div class="indicator-row">
            <div class="indicator-header">
                <span class="indicator-label">Средний чек</span>
                <span class="indicator-value">{{ formatShortPrice(data.average_check.current) }}</span>
            </div>

            <div class="indicator-bar-wrapper">
                <div class="indicator-bar-track">
                    <div
                        class="indicator-bar-fill"
                        :style="{ width: `${checkCurrentPercent}%` }"
                    />
                    <div
                        class="indicator-bar-tick"
                        :style="{ left: `${checkAvgPercent}%` }"
                        title="Среднее по сети"
                    />
                </div>
            </div>

            <div class="indicator-footer">
                <span>Среднее по сети: {{ formatShortPrice(data.average_check.average) }}</span>
            </div>
        </div>
    </div>
</template>

<style scoped lang="scss">
.key-indicators-card {
    display: flex;
    flex-direction: column;
    gap: $indent-x1;
    padding: $indent-x2;
    border: 1px solid var(--p-divider-border-color);
    border-radius: $border-radius;
    background: var(--p-dashboard-card-background);
}

.key-indicators-title {
    @include h4();
}

.indicator-row {
    display: flex;
    flex-direction: column;
    gap: $indent-x1;
}

.indicator-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
}

.indicator-label {
    color: var(--p-surface-300);
}

.indicator-value {
    @include p();
}

.indicator-bar-track {
    position: relative;
    height: 8px;
    border-radius: $border-radius;
    background: rgba(255, 255, 255, 0.08);
    overflow: visible;
}

.indicator-bar-fill {
    height: 100%;
    border-radius: $border-radius;
    background: var(--p-primary-500);
    transition: width 0.6s cubic-bezier(0.4, 0, 0.2, 1);
}

.indicator-bar-tick {
    position: absolute;
    top: -4px;
    width: 2px;
    height: 16px;
    background: var(--p-surface-0);
    border-radius: 1px;
    transform: translateX(-50%);
    transition: left 0.6s cubic-bezier(0.4, 0, 0.2, 1);
    z-index: 2;
}

.indicator-footer {
    @include small-text(1rem);

    display: flex;
    justify-content: space-between;
    color: var(--p-surface-400);
}
</style>
