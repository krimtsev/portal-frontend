<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, useTemplateRef, watch } from "vue"
import {
    BarController,
    BarElement,
    CategoryScale,
    Chart,
    Filler,
    LinearScale,
    LineController,
    LineElement,
    PointElement,
    type ScriptableContext,
} from "chart.js"
import type { PartnerIncomeChartItem } from "@c/charts/partner-income-chart/definitions/partner-income-chart"
import { getCssVar } from "@c/charts/utils/charts"
import ListLoadingState from "@c/common/b-loading-state/list-loading-state.vue"
import { formatNumber } from "@/lib/utils"

interface BarElementCoords {
    x:    number
    y:    number
    base: number
}

interface PointElementCoords {
    x: number
    y: number
}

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

Chart.register(BarController, BarElement, CategoryScale, LinearScale, LineController, LineElement, PointElement, Filler)

const chartCanvasRef = useTemplateRef<HTMLCanvasElement>("chartCanvasRef")
let chart: Chart | null = null

interface ChartItem {
    label:           string
    income_total:    number
    income_goods:    number
    income_services: number
    income_average:  number
    isSkeleton:      boolean
}

const drawRoundedRect = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    width: number,
    height: number,
    radius: number,
) => {
    ctx.beginPath()
    if (typeof ctx.roundRect === "function") {
        ctx.roundRect(x, y, width, height, radius)
    } else {
        const r = Math.min(radius, width / 2, height / 2)
        ctx.moveTo(x + r, y)
        ctx.arcTo(x + width, y, x + width, y + height, r)
        ctx.arcTo(x + width, y + height, x, y + height, r)
        ctx.arcTo(x, y + height, x, y, r)
        ctx.arcTo(x, y, x + width, y, r)
        ctx.closePath()
    }
}

const chartData = computed<ChartItem[]>(() => {
    if (props.isLoading || !props.data?.length) {
        return Array.from({ length: props.limit }, () => ({
            label:           "",
            income_total:    0,
            income_goods:    0,
            income_services: 0,
            income_average:  0,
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
                income_average:  item.income_average || 0,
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
        1000000, // защита от нуля
    )
    const rawStep = maxBarSum / 5
    let stepSize = 1000000
    if (rawStep > 20000000) stepSize = Math.ceil(rawStep / 10000000) * 10000000
    else if (rawStep > 10000000) stepSize = 5000000
    else if (rawStep > 5000000) stepSize = 2000000

    // Добавляем 1 шаг сверху, чтобы верхняя цифра не упиралась в край
    const dynamicMax = Math.ceil(maxBarSum / stepSize) * stepSize + stepSize
    return { max: dynamicMax, stepSize }
})

// Плагин для смещения линии на правый край и ниже верхушки бара
const customLinePlacement = {
    id: "customLinePlacement",
    beforeDatasetsDraw(c: Chart) {
        const metaGoods = c.getDatasetMeta(0)
        const metaServices = c.getDatasetMeta(1)
        const metaLine = c.getDatasetMeta(2)

        if (!metaGoods.data.length || !metaLine.data.length) return

        const chartArea = c.chartArea

        metaLine.data.forEach((element: any, index: number) => {
            const barGoods = metaGoods.data[index] as any
            const barServices = metaServices.data[index] as any

            let topY = Infinity
            if (barGoods && barGoods.y !== undefined) topY = Math.min(topY, barGoods.y)
            if (barServices && barServices.y !== undefined) topY = Math.min(topY, barServices.y)

            if (topY !== Infinity) {
                let targetY = topY * 1.40

                if (chartArea && targetY > chartArea.bottom - 10) {
                    targetY = chartArea.bottom - 10
                }

                element.y = targetY

                if (barGoods) {
                    element.x = barGoods.x + barGoods.width / 2
                }
            }
        })
    },
}

const initChart = () => {
    if (!chartCanvasRef.value) return
    const ctx = chartCanvasRef.value.getContext("2d")
    if (!ctx) return

    const servicesColor = getCssVar("--p-partner-income-chart-income", "#65A30D")
    const goodsColor = getCssVar("--p-partner-income-chart-revenue", "#3F6212")
    const ticksColor = getCssVar("--p-partner-income-chart-ticks", "#C8C8C8")
    const valueColor = getCssVar("--p-partner-income-chart-legend-label", "#C8C8C8")
    const averageColor = getCssVar("--p-partner-income-chart-average", "#EAB308")
    const bgColor = getCssVar("--p-partner-income-chart-background", "#1A1D21")
    const badgeBgColor = getCssVar("--p-partner-income-chart-badge-background", "rgba(26, 29, 33, 0.92)")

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
                        return { topLeft: hasTop ? 0 : 6, topRight: hasTop ? 0 : 6, bottomLeft: 0, bottomRight: 0 }
                    },
                    borderSkipped:   false,
                    stack:           "income",
                    maxBarThickness: 100,
                    minBarLength:    30,
                    order:           1,
                },
                {
                    label:           "Услуги",
                    data:            chartData.value.map((d) => (d.income_services > 0 ? d.income_services : null)),
                    backgroundColor: servicesColor,
                    borderRadius:    () => ({ topLeft: 6, topRight: 6, bottomLeft: 0, bottomRight: 0 }),
                    borderSkipped:   false,
                    stack:           "income",
                    maxBarThickness: 100,
                    minBarLength:    30,
                    order:           1,
                },
                {
                    type:            "line",
                    label:           "Средний чек",
                    data:            chartData.value.map((d) => (d.isSkeleton ? null : 1)),
                    borderColor:     averageColor,
                    backgroundColor: (context: ScriptableContext<"line">) => {
                        const { ctx, chartArea } = context.chart
                        if (!chartArea) return "transparent"

                        const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom)
                        gradient.addColorStop(0, "rgba(212, 163, 115, 0.28)")
                        gradient.addColorStop(0.6, "rgba(212, 163, 115, 0.10)")
                        gradient.addColorStop(1, "rgba(212, 163, 115, 0)")
                        return gradient
                    },
                    borderDash:           [5, 3],
                    borderWidth:          1,
                    pointBackgroundColor: averageColor,
                    pointBorderColor:     bgColor,
                    pointBorderWidth:     2,
                    pointRadius:          4,
                    pointHoverRadius:     6,
                    yAxisID:              "y",
                    fill:                 "start",
                    tension:              0,
                    order:                0,
                },
            ],
        },
        options: {
            responsive:          true,
            maintainAspectRatio: false,
            layout:              {
                padding: { right: 60 },
            },
            interaction: {
                mode:      "nearest",
                intersect: true,
            },
            plugins: {
                legend:  { display: false },
                tooltip: {
                    enabled:         false,
                    backgroundColor: "rgba(30, 30, 30, 0.9)",
                    titleColor:      "#fff",
                    bodyColor:       "#fff",
                    displayColors:   false,
                    padding:         10,
                    callbacks:       {
                        label: (context) => {
                            if (context.datasetIndex === 2) {
                                const dataItem = chartData.value[context.dataIndex]
                                if (dataItem && dataItem.income_average > 0) {
                                    return `Средний чек: ${formatNumber(dataItem.income_average)}`
                                }
                            }
                            return ""
                        },
                    },
                },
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
            customLinePlacement,
            {
                id: "customBarLabels",
                afterDatasetsDraw(instance) {
                    const c = instance.ctx
                    c.save()
                    c.font = "bold 0.85714rem sans-serif"

                    const metaGoods = instance.getDatasetMeta(0)
                    const metaServices = instance.getDatasetMeta(1)
                    const metaAverage = instance.getDatasetMeta(2)

                    chartData.value.forEach((dataItem, i) => {
                        if (dataItem.isSkeleton) return

                        const barGoods = metaGoods.data[i] as unknown as BarElementCoords | undefined
                        const barServices = metaServices.data[i] as unknown as BarElementCoords | undefined
                        const pointAverage = metaAverage.data[i] as unknown as PointElementCoords | undefined

                        // Текст для колонок
                        c.textAlign = "center"

                        if (barServices && dataItem.income_total > 0) {
                            c.fillStyle = valueColor
                            c.textBaseline = "bottom"
                            c.fillText(formatNumber(dataItem.income_total), barServices.x, barServices.y - 8)
                        }

                        if (barGoods && dataItem.income_goods > 0) {
                            const height = barGoods.base - barGoods.y
                            if (height > 22) {
                                c.fillStyle = "#ffffff"
                                c.textBaseline = "middle"
                                c.fillText(formatNumber(dataItem.income_goods), barGoods.x, barGoods.y + height / 2)
                            }
                        }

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

                        // Бейдж с фоном и текст для среднего чека (справа от точки)
                        if (pointAverage && dataItem.income_average > 0) {
                            const labelText = `${formatNumber(dataItem.income_average)}`
                            const paddingX = 8
                            const paddingY = 4
                            const fontSize = 12
                            const badgeHeight = fontSize + paddingY * 2

                            c.save()
                            c.font = `bold ${fontSize}px sans-serif`
                            const textWidth = c.measureText(labelText).width
                            const badgeWidth = textWidth + paddingX * 2

                            const badgeX = pointAverage.x + 4
                            const badgeY = pointAverage.y - 16 - badgeHeight / 2

                            // Фон плашки
                            c.fillStyle = badgeBgColor
                            drawRoundedRect(c, badgeX, badgeY, badgeWidth, badgeHeight, 8)
                            c.fill()

                            // Тонкая рамка в цвет среднего чека
                            c.strokeStyle = averageColor
                            c.lineWidth = 1
                            c.stroke()

                            // Текст внутри плашки
                            c.fillStyle = averageColor
                            c.textAlign = "left"
                            c.textBaseline = "middle"
                            c.fillText(labelText, badgeX + paddingX, badgeY + badgeHeight / 2)
                            c.restore()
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

watch(() => props.isLoading, async (loading) => {
    destroyChart()
    if (!loading) {
        await nextTick()
        initChart()
    }
})

watch(chartData, (newData) => {
    if (!chart) return
    chart.data.labels = newData.map((d) => d.label)
    if (chart.data.datasets[0]) {
        chart.data.datasets[0].data = newData.map((d) => (d.income_goods > 0 ? d.income_goods : null))
    }
    if (chart.data.datasets[1]) {
        chart.data.datasets[1].data = newData.map((d) => (d.income_services > 0 ? d.income_services : null))
    }
    if (chart.data.datasets[2]) {
        chart.data.datasets[2].data = newData.map((d) => (d.isSkeleton ? null : 1))
    }

    const yOptions = chart.options.scales?.y as any
    if (yOptions) {
        yOptions.max = yAxisConfig.value.max
        if (yOptions.ticks) yOptions.ticks.stepSize = yAxisConfig.value.stepSize
    }

    chart.update()
}, { deep: true })

onMounted(() => {
    if (!props.isLoading) initChart()
})
onBeforeUnmount(() => destroyChart())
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
                    <div class="chart-legend-item">
                        <span class="legend-line legend-line-average" />
                        <span class="chart-legend-label">Средний чек</span>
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
        height: 100%;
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
            background-color: var(--p-partner-income-chart-revenue);
        }

        &-services {
            background-color: var(--p-partner-income-chart-income);
        }
    }

    .legend-line {
        position: relative;
        width: 1rem;
        height: 0;
        border-top: 2px dashed var(--p-partner-income-chart-average);
        display: inline-block;

        &::after {
            content: "";
            position: absolute;
            top: -4px;
            left: 50%;
            transform: translateX(-50%);
            width: 6px;
            height: 6px;
            border-radius: 50%;
            background-color: var(--p-partner-income-chart-average);
        }
    }
}
</style>
