<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, useTemplateRef, watch } from "vue"
import {
    BarController,
    BarElement,
    CategoryScale,
    Chart,
    LinearScale,
    type ScriptableContext,
} from "chart.js"
import type { PartnerIncomeChartItem } from "@c/charts/partner-income-chart/definitions/partner-income-chart"
import { getCssVar } from "@c/charts/utils/charts"
import ListLoadingState from "@c/common/b-loading-state/list-loading-state.vue"
import { formatNumber } from "@/lib/utils"

const props = withDefaults(
    defineProps<{
        data:       PartnerIncomeChartItem[]
        isLoading?: boolean
        limit?:     number
    }>(),
    {
        data:      () => [],
        isLoading: false,
        limit:     6,
    },
)

Chart.register(BarController, BarElement, CategoryScale, LinearScale)

const chartCanvasRef = useTemplateRef<HTMLCanvasElement>("chartCanvasRef")
let chart: Chart<"bar", (number | null)[], string> | null = null

interface ChartItem {
    label:           string
    income_total:    number
    income_goods:    number
    income_services: number
    isSkeleton:      boolean
}

const chartData = computed<ChartItem[]>(() => {
    if (props.isLoading || !props.data?.length) {
        return Array.from({ length: props.limit }, () => ({
            label:           "",
            income_total:    0,
            income_goods:    0,
            income_services: 0,
            isSkeleton:      true,
        }))
    }

    return [...props.data]
        .sort((a, b) => a.month.localeCompare(b.month))
        .slice(-props.limit)
        .map((item) => {
            const date = new Date(item.month)
            const monthName = new Intl.DateTimeFormat("ru-RU", { month: "long" }).format(date)
            return {
                label:           monthName.charAt(0).toUpperCase() + monthName.slice(1),
                income_total:    item.income_total,
                income_goods:    item.income_goods,
                income_services: item.income_services,
                isSkeleton:      false,
            }
        })
})

const yAxisConfig = computed(() => {
    if (chartData.value.length === 0 || chartData.value[0].isSkeleton) {
        return { max: 20000000, stepSize: 5000000 }
    }

    const maxBarSum = Math.max(
        ...chartData.value.map((d) => Math.max(d.income_total, d.income_goods + d.income_services)),
        1000000,
    )

    const rawStep = maxBarSum / 5
    let stepSize = 1000000

    if (rawStep > 20000000) {
        stepSize = Math.ceil(rawStep / 10000000) * 10000000
    } else if (rawStep > 10000000) {
        stepSize = 5000000
    } else if (rawStep > 5000000) {
        stepSize = 2000000
    }

    const dynamicMax = Math.ceil(maxBarSum / stepSize) * stepSize + stepSize

    return { max: dynamicMax, stepSize }
})

const initChart = () => {
    if (!chartCanvasRef.value) return
    const ctx = chartCanvasRef.value.getContext("2d")
    if (!ctx) return

    const servicesColor = getCssVar("--p-panel-royalty-income", "#65A30D")
    const goodsColor = getCssVar("--p-panel-royalty-revenue", "#3F6212")
    const ticksColor = getCssVar("--p-panel-royalty-ticks", "#C8C8C8")
    const valueColor = getCssVar("--p-panel-royalty-legend-label", "#C8C8C8")

    chart = new Chart(ctx, {
        type: "bar",
        data: {
            labels:   chartData.value.map((d) => d.label),
            datasets: [
                {
                    label:           "Товары",
                    data:            chartData.value.map((d) => (d.income_goods > 0 ? d.income_goods : null)),
                    backgroundColor: goodsColor,
                    borderRadius:    (context: ScriptableContext<"bar">) => {
                        const item = chartData.value[context.dataIndex]
                        const hasTop = item && item.income_services > 0
                        return {
                            topLeft:     hasTop ? 0 : 6,
                            topRight:    hasTop ? 0 : 6,
                            bottomLeft:  0,
                            bottomRight: 0,
                        }
                    },
                    borderSkipped:   false,
                    stack:           "income",
                    maxBarThickness: 120,
                    minBarLength:    30,
                },
                {
                    label:           "Услуги",
                    data:            chartData.value.map((d) => (d.income_services > 0 ? d.income_services : null)),
                    backgroundColor: servicesColor,
                    borderRadius:    () => {
                        return {
                            topLeft:     6,
                            topRight:    6,
                            bottomLeft:  0,
                            bottomRight: 0,
                        }
                    },
                    borderSkipped:   false,
                    stack:           "income",
                    maxBarThickness: 120,
                    minBarLength:    30,
                },
            ],
        },
        options: {
            responsive:          true,
            maintainAspectRatio: false,
            events:              [],
            plugins:             {
                legend:  { display: false },
                tooltip: { enabled: false },
            },
            scales: {
                x: {
                    stacked: true,
                    grid:    { display: false },
                    ticks:   { color: ticksColor },
                },
                y: {
                    stacked:  true,
                    type:     "linear",
                    position: "left",
                    max:      yAxisConfig.value.max,
                    grid:     { color: "rgba(51, 65, 85, 0.3)" },
                    ticks:    {
                        color:    ticksColor,
                        stepSize: yAxisConfig.value.stepSize,
                        callback: (value) => `${(Number(value) / 1_000_000).toFixed(1)} млн`,
                    },
                    title: {
                        display: true,
                        text:    "Сумма в рублях",
                        color:   ticksColor,
                    },
                },
            },
        },
        plugins: [
            {
                id: "customBarLabels",
                afterDraw(instance) {
                    const c = instance.ctx
                    c.save()
                    c.font = "bold 0.85714rem sans-serif"
                    c.textAlign = "center"

                    const metaGoods = instance.getDatasetMeta(0)
                    const metaServices = instance.getDatasetMeta(1)

                    chartData.value.forEach((dataItem, i) => {
                        if (dataItem.isSkeleton) return

                        const barGoods = metaGoods.data[i] as unknown as
                            | { x: number, y: number, base: number }
                            | undefined
                        const barServices = metaServices.data[i] as unknown as
                            | { x: number, y: number, base: number }
                            | undefined

                        // income_total — над стеком
                        if (barServices && dataItem.income_total > 0) {
                            c.fillStyle = valueColor
                            c.textBaseline = "bottom"
                            c.fillText(formatNumber(dataItem.income_total), barServices.x, barServices.y - 8)
                        }

                        // income_goods — внутри нижнего сегмента
                        if (barGoods && dataItem.income_goods > 0) {
                            const height = barGoods.base - barGoods.y
                            if (height > 22) {
                                c.fillStyle = "#ffffff"
                                c.textBaseline = "middle"
                                c.fillText(
                                    formatNumber(dataItem.income_goods),
                                    barGoods.x,
                                    barGoods.y + height / 2,
                                )
                            }
                        }

                        // income_services — внутри верхнего сегмента
                        if (barServices && dataItem.income_services > 0) {
                            const height = barServices.base - barServices.y
                            if (height > 22) {
                                c.fillStyle = "#ffffff"
                                c.textBaseline = "middle"
                                c.fillText(
                                    formatNumber(dataItem.income_services),
                                    barServices.x,
                                    barServices.y + height / 2,
                                )
                            }
                        }
                    })

                    c.restore()
                },
            },
        ],
    })
}

const destroyChart = () => {
    if (chart) {
        chart.destroy()
        chart = null
    }
}

watch(
    () => props.isLoading,
    async (loading) => {
        destroyChart()
        if (!loading) {
            await nextTick()
            initChart()
        }
    },
)

watch(
    chartData,
    (newData) => {
        if (!chart) return

        chart.data.labels = newData.map((d) => d.label)
        if (chart.data.datasets[0]) {
            chart.data.datasets[0].data = newData.map((d) => (d.income_goods > 0 ? d.income_goods : null))
        }
        if (chart.data.datasets[1]) {
            chart.data.datasets[1].data = newData.map((d) => (d.income_services > 0 ? d.income_services : null))
        }

        const yOptions = chart.options.scales?.y as
            | { max?: number, ticks?: { stepSize?: number } }
            | undefined
        if (yOptions) {
            yOptions.max = yAxisConfig.value.max
            if (yOptions.ticks) {
                yOptions.ticks.stepSize = yAxisConfig.value.stepSize
            }
        }

        chart.update()
    },
    { deep: true },
)

onMounted(() => {
    if (!props.isLoading) {
        initChart()
    }
})

onBeforeUnmount(() => {
    destroyChart()
})
</script>

<template>
    <div class="partner-income-chart">
        <list-loading-state v-if="props.isLoading" />

        <template v-else>
            <div class="partner-income-chart-header">
                <div class="partner-income-chart-header-group">
                    <div class="title">Доход филиала</div>
                    <div class="description">Соотношение дохода от услуг и товаров по месяцам</div>
                </div>

                <div class="chart-legend">
                    <div class="chart-legend-item">
                        <span class="legend-color legend-color-services" />
                        <span class="chart-legend-label">Услуги</span>
                    </div>
                    <div class="chart-legend-item">
                        <span class="legend-color legend-color-goods" />
                        <span class="chart-legend-label">Товары</span>
                    </div>
                </div>
            </div>

            <div class="partner-income-chart-body">
                <canvas ref="chartCanvasRef" />
            </div>
        </template>
    </div>
</template>

<style scoped lang="scss">
.partner-income-chart {
    @include list-view;

    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: $indent-x2;
    border: 1px solid var(--p-panel-border-color);

    &-header {
        display: flex;
        flex-direction: row;
        justify-content: space-between;
        align-items: center;
        gap: $indent-x1;
        margin-bottom: $indent-x2;

        &-group {
            .description {
                @include small-text;

                color: var(--p-panel-subtext);
            }
        }
    }

    &-body {
        position: relative;
        min-height: 400px;
        width: 100%;
    }

    .chart-legend {
        display: flex;
        align-items: center;
        gap: $indent-x1;

        &-item {
            display: flex;
            align-items: center;
            gap: $indent-x1;
        }

        &-label {
            @include small-text;

            color: var(--p-panel-royalty-legend-label);
        }
    }

    .legend-color {
        width: 0.75rem;
        height: 0.75rem;
        border-radius: 2px;
        display: inline-block;

        &-goods {
            background-color: var(--p-panel-royalty-revenue);
        }

        &-services {
            background-color: var(--p-panel-royalty-income);
        }
    }
}
</style>
