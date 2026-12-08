<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, useTemplateRef } from "vue"

interface RaringCardProps {
    place?: number | null
    total?: number | null
    title?: string
}

interface RingParticle {
    angle:  number
    radius: number
    size:   number
    speed:  number
    alpha:  number
    phase:  number
}

const props = withDefaults(defineProps<RaringCardProps>(), {
    place: null,
    total: null,
    title: "Ваш рейтинг филиала за месяц",
})

const canvasRef = useTemplateRef<HTMLCanvasElement>("particlesCanvas")

let animationFrameId: number | null = null
let particles: RingParticle[] = []

const hasPlace = computed(() => {
    return props.place !== null && props.place > 0
})

const hasTotal = computed(() => {
    return props.total !== null && props.total > 0
})

const placeText = computed(() => {
    if (!hasPlace.value || props.place === null) return "—"
    return `#${props.place}`
})

const zoneLabel = computed(() => {
    if (!hasPlace.value || props.place === null) {
        return "—"
    }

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
    cx: number,
    cy: number,
    ringRadius: number,
    time: number,
    active: boolean,
) {
    ctx.beginPath()
    ctx.arc(cx, cy, ringRadius, 0, Math.PI * 2)
    ctx.strokeStyle = active
        ? "rgba(133, 214, 26, 0.24)"
        : "rgba(255, 255, 255, 0.1)"
    ctx.lineWidth = 4.5
    ctx.stroke()

    if (!active) return

    const sweepAngle = time * 0.00075
    const gx = cx + Math.cos(sweepAngle) * ringRadius
    const gy = cy + Math.sin(sweepAngle) * ringRadius
    const oppX = cx - Math.cos(sweepAngle) * ringRadius
    const oppY = cy - Math.sin(sweepAngle) * ringRadius

    const sweepGradient = ctx.createLinearGradient(oppX, oppY, gx, gy)
    sweepGradient.addColorStop(0, "rgba(116, 196, 18, 0.35)")
    sweepGradient.addColorStop(0.55, "rgba(155, 242, 36, 0.72)")
    sweepGradient.addColorStop(1, "rgba(204, 255, 102, 0.98)")

    ctx.save()
    ctx.shadowColor = "rgba(155, 242, 36, 0.38)"
    ctx.shadowBlur = 10
    ctx.beginPath()
    ctx.arc(cx, cy, ringRadius, 0, Math.PI * 2)
    ctx.strokeStyle = sweepGradient
    ctx.lineWidth = 4.5
    ctx.stroke()
    ctx.restore()
}

function renderFrame(time: number) {
    const canvas = canvasRef.value
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const size = 156
    if (canvas.width !== size * dpr || canvas.height !== size * dpr) {
        canvas.width = size * dpr
        canvas.height = size * dpr
    }

    ctx.save()
    ctx.scale(dpr, dpr)
    ctx.clearRect(0, 0, size, size)

    const cx = size / 2
    const cy = size / 2
    const ringRadius = 56

    drawFullRotatingRing(ctx, cx, cy, ringRadius, time, hasPlace.value)

    if (!particles.length) {
        particles = createParticles(28, ringRadius + 7)
    }

    for (const p of particles) {
        p.angle += p.speed
        const breathe = 0.65 + 0.35 * Math.sin(time * 0.0024 + p.phase)
        const px = cx + Math.cos(p.angle) * p.radius
        const py = cy + Math.sin(p.angle) * p.radius

        ctx.beginPath()
        ctx.arc(px, py, p.size, 0, Math.PI * 2)
        ctx.fillStyle = hasPlace.value
            ? `rgba(164, 245, 44, ${(p.alpha * breathe).toFixed(3)})`
            : `rgba(255, 255, 255, ${(p.alpha * 0.35 * breathe).toFixed(3)})`
        ctx.fill()
    }

    ctx.restore()

    animationFrameId = requestAnimationFrame(renderFrame)
}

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
    startAnimation()
})

onBeforeUnmount(() => {
    stopAnimation()
})
</script>

<template>
    <aside class="rating-card" :aria-label="title">
        <h2 class="rating-card-title">{{ title }}</h2>

        <div class="rating-card-stage">
            <canvas
                ref="particlesCanvas"
                class="rating-card-canvas"
                aria-hidden="true"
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

        <div class="rating-card-footer">
            <span>Позиция среди филиалов</span>
            <strong>{{ zoneLabel }}</strong>
        </div>
    </aside>
</template>

<style scoped lang="scss">
.rating-card {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: space-between;
    gap: 14px;
    padding: 22px;
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 16px;
    background:
        radial-gradient(circle at 50% 36%, rgba(124, 194, 28, 0.16), transparent 62%),
        linear-gradient(180deg, #171915 0%, #111210 100%);
    text-align: center;
    transition:
        border-color 0.25s ease,
        box-shadow 0.25s ease;
}

.rating-card-title {
    margin: 0;
    color: rgba(255, 255, 255, 0.92);
    font-size: 16px;
    font-weight: 600;
    line-height: 1.3;
}

.rating-card-stage {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 156px;
    height: 156px;
}

.rating-card-canvas {
    display: block;
    width: 156px;
    height: 156px;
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
    color: #9bf224;
    font-size: 34px;
    font-weight: 800;
    line-height: 1;
    letter-spacing: -0.02em;
    font-variant-numeric: tabular-nums;
}

.rating-card-place-empty {
    color: rgba(255, 255, 255, 0.4);
}

.rating-card-total {
    color: rgba(255, 255, 255, 0.68);
    font-size: 14px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
}

.rating-card-footer {
    display: flex;
    flex-direction: column;
    gap: 3px;
    width: 100%;
    padding-top: 12px;
    border-top: 1px solid rgba(255, 255, 255, 0.07);
    color: rgba(255, 255, 255, 0.5);
    font-size: 12px;

    strong {
        color: #b5ea5e;
        font-size: 13px;
        font-weight: 600;
    }
}
</style>
