<script setup lang="ts">
import { computed } from "vue"
import { ArcElement, Chart as ChartJS, Legend, Tooltip } from "chart.js"
import PrimeChart from "primevue/chart"
import { getCssVar } from "@c/charts/utils/charts.ts"
import { itemAmount, itemColor } from "@v/portal/budget-calculator/utils/budget-calculator"
import { useBudget } from "@v/portal/budget-calculator/utils/use-budget"
import { formatCurrency, formatPercent } from "@/lib/utils"

ChartJS.register(ArcElement, Tooltip, Legend)

const { state, profit, profitPct } = useBudget()

const chartData = computed(() => {
    const segments = [...state.items]
        .filter(i => itemAmount(i) > 0)
        .map(i => ({
            name:   i.name,
            amount: itemAmount(i),
            color:  itemColor(i.id),
        }))

    if (profit.value > 0) {
        segments.push({
            name:   "Чистая прибыль",
            amount: profit.value,
            color:  getCssVar("--p-primary-500", "#B0CB1F"),
        })
    }

    return {
        labels:   segments.map(s => s.name),
        datasets: [{
            data:            segments.map(s => s.amount),
            backgroundColor: segments.map(s => s.color),
            borderWidth:     0,
            hoverOffset:     8,
        }],
    }
})

function externalTooltipHandler(context: { chart: any, tooltip: any }): void {
    const { chart, tooltip } = context
    const parent = chart.canvas.parentNode as HTMLElement

    let el = parent.querySelector(".sc-tooltip") as HTMLDivElement | null
    if (!el) {
        el = document.createElement("div")
        el.className = "sc-tooltip"
        parent.appendChild(el)
    }

    if (tooltip.opacity === 0) {
        el.style.opacity = "0"
        return
    }

    const title = tooltip.title?.[0] ?? ""
    const raw = (tooltip.dataPoints?.[0]?.raw ?? 0) as number
    const total = (tooltip.dataPoints?.[0]?.dataset?.data ?? []).reduce((s: number, v: number) => s + v, 0)
    const pct = total > 0 ? (raw / total) * 100 : 0

    el.innerHTML = `
        <div class="sc-tooltip__title">${title}</div>
        <div class="sc-tooltip__value">${formatCurrency(raw)} · ${formatPercent(pct)}</div>
    `

    el.style.opacity = "1"
    el.style.left = `${chart.canvas.offsetLeft + tooltip.caretX}px`
    el.style.top = `${chart.canvas.offsetTop + tooltip.caretY}px`
}

const chartOptions = {
    animation:           false,
    cutout:              "68%",
    responsive:          true,
    maintainAspectRatio: false,
    layout:              {
        padding: 12,
    },
    plugins: {
        legend:  { display: false },
        tooltip: {
            enabled:  false,
            external: externalTooltipHandler,
        },
    },
}
</script>

<template>
    <div class="summary-chart">
        <prime-chart
            type="doughnut"
            :data="chartData"
            :options="chartOptions"
            class="sc-canvas"
        />
        <div class="sc-center">
            <span class="sc-caption">Чистая прибыль</span>
            <span
                class="sc-big"
                :style="{
                    color: profitPct >= 0 ? 'var(--p-primary-500)' : 'var(--p-red-400)',
                }"
            >
                {{ formatPercent(profitPct) }}
            </span>
            <span class="sc-amount">{{ formatCurrency(profit) }}</span>
        </div>
    </div>
</template>

<style scoped lang="scss">
.summary-chart {
    position: relative;
    width: 300px;
    height: 300px;
    flex-shrink: 0;
    padding: $indent-x1;
}

.sc-canvas {
    width: 100%;
    height: 100%;
}

.sc-center {
    position: absolute;
    inset: $indent-x8;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    pointer-events: none;
    gap: $indent-x1;
}

.sc-caption {
    color: var(--p-budget-calculator-summary-caption);
}

.sc-big {
    font-size: 2rem;
    font-weight: 700;
    text-wrap: nowrap;
}

.sc-amount {
    color: var(--p-budget-calculator-summary-amount);
    text-wrap: nowrap;
}

:deep(.sc-tooltip) {
    position: absolute;
    z-index: 20;
    pointer-events: none;
    transform: translate(-50%, calc(-100% - 12px));
    background: var(--p-budget-calculator-content-background);
    color: var(--p-primary-500);
    border: 1px solid var(--p-divider-border-color);
    border-radius: $indent-x1;
    padding: $indent-x1;
    font-size: 0.8125rem;
    line-height: 1.4;
    white-space: nowrap;
    opacity: 0;
    transition: opacity 0.12s ease;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.25);
}

:deep(.sc-tooltip__title) {
    font-weight: 600;
    margin-bottom: 2px;
}

:deep(.sc-tooltip__value) {
    color: var(--p-text-muted-color);
    font-variant-numeric: tabular-nums;
}
</style>
