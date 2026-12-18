<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, useTemplateRef } from "vue"
import { DateTime } from "luxon"
import { usePartnerStatisticsStore } from "@s/profile/statistics/partner-statistics"
import { getCssVar } from "@c/charts/utils/charts.ts"
import type { PartnerRatingCompetitor } from "@v/profile/statistics/partner-statistics/definitions/partner-statistics"

interface RaringCardProps {
    place?:       number | null
    total?:       number | null
    competitors?: PartnerRatingCompetitor[]
    title?:       string
}

interface RingParticle {
    angle:  number
    radius: number
    size:   number
    speed:  number
    alpha:  number
    phase:  number
}

interface CanvasTokens {
    strokeActive:          string
    strokeInactive:        string
    sweepStart:            string
    sweepMid:              string
    sweepEnd:              string
    glow:                  string
    particleActiveColor:   string
    particleInactiveColor: string
}

const props = withDefaults(defineProps<RaringCardProps>(), {
    place:       null,
    total:       null,
    competitors: () => [],
    title:       "Рейтинг филиала за месяц",
})

const partnerStatisticsStore = usePartnerStatisticsStore()

const canvasRef = useTemplateRef<HTMLCanvasElement>("particlesCanvas")

let tokens: CanvasTokens | null = null

let animationFrameId: number | null = null
let particles: RingParticle[] = []

function loadCanvasTokens(): CanvasTokens {
    return {
        strokeActive:          getCssVar("--p-rating-card-ring-stroke-active", "rgba(178, 203, 30, 0.24)"),
        strokeInactive:        getCssVar("--p-rating-card-ring-stroke-inactive", "rgba(255, 255, 255, 0.10)"),
        sweepStart:            getCssVar("--p-rating-card-ring-sweep-start", "rgba(151, 173, 26, 0.35)"),
        sweepMid:              getCssVar("--p-rating-card-ring-sweep-mid", "rgba(193, 213, 73, 0.72)"),
        sweepEnd:              getCssVar("--p-rating-card-ring-sweep-end", "rgba(207, 223, 116, 0.98)"),
        glow:                  getCssVar("--p-rating-card-ring-glow", "rgba(193, 213, 73, 0.38)"),
        particleActiveColor:   getCssVar("--p-rating-card-particle-active-color", "#c1d549"),
        particleInactiveColor: getCssVar("--p-rating-card-particle-inactive-color", "#ffffff"),
    }
}

const hasPlace = computed(() => props.place !== null && props.place > 0)
const hasTotal = computed(() => props.total !== null && props.total > 0)
const hasCompetitors = computed(() => props.competitors.length > 0)

const placeText = computed(() => {
    if (!hasPlace.value || props.place === null) return "—"
    return `#${props.place}`
})

const zoneLabel = computed(() => {
    if (!hasPlace.value || props.place === null) return "—"

    if (props.place === 1) return "Лидер сети"
    if (props.place <= 3) return "В тройке лучших"
    if (props.place <= 10) return "Топ-10 сети"
    if (props.place <= 25) return "Топ-25 сети"

    if (hasTotal.value && props.total !== null && props.total > 1) {
        const share = props.place / props.total
        if (share <= 0.15) return "В числе сильнейших"
        if (share <= 0.4) return "Уверенный темп"
        if (share <= 0.7) return "Рабочий ритм"
    }

    return "Есть запас для роста"
})

const numberFormatter = new Intl.NumberFormat("ru-RU")

function formatMoney(value: number | null | undefined): string {
    if (value === null || value === undefined) return "—"
    return `${numberFormatter.format(Math.round(value))} ₽`
}

function createParticles(count: number, baseRadius: number): RingParticle[] {
    return Array.from({ length: count }, (_, idx) => {
        const angle = (idx / count) * Math.PI * 2
        const radiusOffset = ((idx % 5) - 2) * 2.4
        return {
            angle,
            radius: baseRadius + radiusOffset,
            size:   1.2 + (idx % 3) * 0.65,
            speed:  (0.0022 + (idx % 4) * 0.0007) * (idx % 2 === 0 ? 1 : -1),
            alpha:  0.28 + (idx % 5) * 0.12,
            phase:  idx * 0.75,
        }
    })
}

function drawFullRotatingRing(
    ctx: CanvasRenderingContext2D,
    cx: number, cy: number, ringRadius: number,
    time: number, active: boolean,
    t: CanvasTokens,
) {
    ctx.beginPath()
    ctx.arc(cx, cy, ringRadius, 0, Math.PI * 2)
    ctx.strokeStyle = active ? t.strokeActive : t.strokeInactive
    ctx.lineWidth = 4.5
    ctx.stroke()

    if (!active) return

    const sweepAngle = time * 0.00075
    const gx = cx + Math.cos(sweepAngle) * ringRadius
    const gy = cy + Math.sin(sweepAngle) * ringRadius
    const oppX = cx - Math.cos(sweepAngle) * ringRadius
    const oppY = cy - Math.sin(sweepAngle) * ringRadius

    const sweepGradient = ctx.createLinearGradient(oppX, oppY, gx, gy)
    sweepGradient.addColorStop(0, t.sweepStart)
    sweepGradient.addColorStop(0.55, t.sweepMid)
    sweepGradient.addColorStop(1, t.sweepEnd)

    ctx.save()
    ctx.shadowColor = t.glow
    ctx.shadowBlur = 6
    ctx.beginPath()
    ctx.arc(cx, cy, ringRadius, 0, Math.PI * 2)
    ctx.strokeStyle = sweepGradient
    ctx.lineWidth = 4.5
    ctx.stroke()
    ctx.restore()
}

function renderFrame(time: number) {
    const canvas = canvasRef.value
    if (!canvas || !tokens) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const size = 160
    if (canvas.width !== size * dpr || canvas.height !== size * dpr) {
        canvas.width = size * dpr
        canvas.height = size * dpr
    }

    ctx.save()
    ctx.scale(dpr, dpr)
    ctx.clearRect(0, 0, size, size)

    const cx = size / 2
    const cy = size / 2

    // Кольцо Ø126: 126/2 − lineWidth/2 = 63 − 2.25 = 60.75
    const ringRadius = 60.75

    drawFullRotatingRing(ctx, cx, cy, ringRadius, time, hasPlace.value, tokens)

    if (!particles.length) {
        // Частицы СНАРУЖИ кольца: 60.75 + 10 = 70.75, ±4.8 → 65.95…75.55
        particles = createParticles(28, ringRadius + 10)
    }

    const color = hasPlace.value
        ? tokens.particleActiveColor
        : tokens.particleInactiveColor

    for (const p of particles) {
        p.angle += p.speed
        const breathe = 0.65 + 0.35 * Math.sin(time * 0.0024 + p.phase)
        const px = cx + Math.cos(p.angle) * p.radius
        const py = cy + Math.sin(p.angle) * p.radius
        const alpha = hasPlace.value
            ? p.alpha * breathe
            : p.alpha * 0.35 * breathe

        ctx.beginPath()
        ctx.arc(px, py, p.size, 0, Math.PI * 2)
        ctx.globalAlpha = alpha
        ctx.fillStyle = color
        ctx.fill()
    }

    ctx.globalAlpha = 1

    ctx.restore()

    animationFrameId = requestAnimationFrame(renderFrame)
}

const monthLabel = computed(() => {
    const dateStr = partnerStatisticsStore.filter.filters.date
    if (!dateStr) return ""

    const dt = DateTime.fromFormat(dateStr, "yyyy-MM-dd")
    if (!dt.isValid) return ""

    const month = dt.toFormat("LLLL")
    const year = dt.toFormat("yyyy")

    return `${month.charAt(0).toUpperCase() + month.slice(1)} ${year}`
})

function startAnimation() {
    if (animationFrameId !== null) return

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (prefersReducedMotion) {
        renderFrame(0)
        if (animationFrameId !== null) {
            cancelAnimationFrame(animationFrameId)
            animationFrameId = null
        }
        return
    }

    animationFrameId = requestAnimationFrame(renderFrame)
}

function stopAnimation() {
    if (animationFrameId !== null) {
        cancelAnimationFrame(animationFrameId)
        animationFrameId = null
    }
}

onMounted(() => {
    tokens = loadCanvasTokens()
    startAnimation()
})

onBeforeUnmount(() => {
    stopAnimation()
})
</script>

<template>
    <aside class="rating-card">
        <div class="rating-card-header">
            <h2 class="rating-card-title">{{ title }}</h2>
            <span v-if="monthLabel" class="rating-card-month">{{ monthLabel }}</span>
        </div>

        <div class="rating-card-main">
            <div class="rating-card-stage">
                <canvas
                    ref="particlesCanvas"
                    class="rating-card-canvas"
                />
                <div class="rating-card-center">
                    <span
                        class="rating-card-place"
                        :class="{ 'rating-card-place-empty': !hasPlace }"
                    >
                        {{ placeText }}
                    </span>
                </div>
            </div>

            <div class="rating-card-info">
                <div class="rating-card-zone">{{ zoneLabel }}</div>
                <div v-if="hasTotal" class="rating-card-total">
                    Среди {{ total }} филиалов сети
                </div>
            </div>
        </div>

        <div v-if="hasCompetitors" class="rating-card-competitors">
            <ul class="rating-card-competitors-list">
                <li
                    v-for="item in competitors"
                    :key="item.place"
                    class="rating-card-competitor"
                    :class="{ 'rating-card-competitor--current': item.is_current }"
                >
                    <span class="rating-card-competitor-place">{{ item.place }}</span>
                    <span class="rating-card-competitor-name">{{ item.name }}</span>

                    <span class="rating-card-competitor-value">
                        <!-- Сумма только у текущего филиала -->
                        <template v-if="item.is_current">
                            <strong>{{ formatMoney(item.income) }}</strong>
                            <span class="rating-card-competitor-badge">Вы</span>
                        </template>
                        <!-- У конкурентов сумма всегда скрыта -->
                        <span
                            v-else
                            class="rating-card-competitor-hidden"
                            title="Сумма конкурента скрыта"
                        >
                            скрыто
                        </span>
                    </span>
                </li>
            </ul>
        </div>
    </aside>
</template>

<style scoped lang="scss">
$circle-size: 126px;

.rating-card {
    display: flex;
    flex-direction: column;
    gap: $indent-x2;
    padding: $indent-x2;
    border: 1px solid var(--p-divider-border-color);
    border-radius: $border-radius;
    background:
        radial-gradient(circle at 30% 22%, var(--p-rating-card-background-radial), transparent 62%),
        linear-gradient(
            180deg,
            var(--p-rating-card-background-color) 0%,
            var(--p-rating-card-background-color) 100%
        );
    text-align: left;

    .rating-card-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: $indent-x1;

        .rating-card-title {
            @include h4();

            color: var(--p-rating-card-title-color);
        }

        .rating-card-month {
            @include small-text(1rem);

            color: var(--p-surface-400);
        }
    }

    .rating-card-main {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: $indent-x2;
    }

    .rating-card-stage {
        position: relative;
        flex: 0 0 auto;
        display: flex;
        align-items: center;
        justify-content: center;
        width: $circle-size;
        height: $circle-size;
    }

    .rating-card-canvas {
        display: block;
        width: $circle-size;
        height: $circle-size;
    }

    .rating-card-center {
        position: absolute;
        inset: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        pointer-events: none;
    }

    .rating-card-place {
        @include h2();

        color: var(--p-rating-card-place-color);
        font-weight: 600;
    }

    .rating-card-place-empty {
        color: var(--p-rating-card-place-empty);
    }

    .rating-card-info {
        display: flex;
        flex-direction: column;
        gap: calc($indent-x1 / 2);
        min-width: 0;
    }

    .rating-card-zone {
        align-self: flex-start;
        padding: calc($indent-x1 / 2) $indent-x1;
        border-radius: $border-radius;
        background: var(--p-rating-card-zone-background);
        color: var(--p-rating-card-zone-color);
        white-space: nowrap;
    }

    .rating-card-total {
        @include small-text(1rem);

        color: var(--p-rating-card-total-color);
    }

    .rating-card-competitors {
        padding-top: $indent-x2;
        border-top: 1px solid var(--p-divider-border-color);
    }

    .rating-card-competitors-list {
        display: flex;
        flex-direction: column;
        gap: calc($indent-x1 / 2);
        margin: 0;
        padding: 0;
        list-style: none;
    }

    .rating-card-competitor {
        @include small-text(1rem);

        display: grid;
        grid-template-columns: $indent-x3 1fr auto;
        align-items: center;
        gap: $indent-x1;
        padding: $indent-x1;
        border-radius: $border-radius;
        color: var(--p-rating-card-competitors-item-color);
    }

    .rating-card-competitor--current {
        background: var(--p-rating-card-competitors-item-current-background);
        color:      var(--p-rating-card-competitors-item-current-color);
    }

    .rating-card-competitor-place {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 22px;
        height: 22px;
        border-radius: 6px;
        background: var(--p-rating-card-competitors-item-place-background);
        color:      var(--p-rating-card-competitors-item-place-color);
        font-size: 12px;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
    }

    .rating-card-competitor--current .rating-card-competitor-place {
        background: var(--p-rating-card-competitors-item-place-current-background);
        color:      var(--p-rating-card-competitors-item-place-current-color);
    }

    .rating-card-competitor-name {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .rating-card-competitor-value {
        display: inline-flex;
        align-items: center;
        gap: $indent-x1;

        strong {
            color: var(--p-rating-card-competitors-item-current-color);
            font-weight: 600;
        }
    }

    .rating-card-competitor-hidden {
        @include small-text(1rem);

        color: var(--p-rating-card-competitors-item-hidden-color);
    }

    .rating-card-competitor-badge {
        @include small-text(1rem);

        padding: calc($indent-x1 / 2) $indent-x1;
        border-radius: $border-radius;
        background: var(--p-rating-card-competitors-item-badge-background);
        color: var(--p-rating-card-competitors-item-badge-color);
    }
}
</style>
