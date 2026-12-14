import type { ChartData } from "@c/charts/months-bar-chart/definitions/charts"

export function createGradient(
    ctx: CanvasRenderingContext2D,
    startColorPrefix: string,
    endColorPrefix: string,
) {
    if (typeof document === "undefined") return "rgba(0,0,0,0.1)"

    const startColor = getComputedStyle(document.documentElement)
        .getPropertyValue(`${startColorPrefix}`)
        .trim()
    const endColor = getComputedStyle(document.documentElement)
        .getPropertyValue(`${endColorPrefix}`)
        .trim()

    const gradient = ctx.createLinearGradient(0, 0, 0, 250)
    gradient.addColorStop(0, startColor)
    gradient.addColorStop(1, endColor)
    return gradient
}

export function createDiagonalPattern(ctx: CanvasRenderingContext2D) {
    const patternCanvas = document.createElement("canvas")
    const size = 20
    patternCanvas.width = size
    patternCanvas.height = size
    const pctx = patternCanvas.getContext("2d")

    const fillStyle = getComputedStyle(document.documentElement)
        .getPropertyValue("--p-chart-bar-empty-color")
        .trim()
    const strokeStyle = getComputedStyle(document.documentElement)
        .getPropertyValue("--p-chart-bar-empty-background")
        .trim()

    if (!pctx) return strokeStyle

    pctx.fillStyle = fillStyle
    pctx.fillRect(0, 0, size, size)

    pctx.strokeStyle = strokeStyle
    pctx.lineWidth = 3
    pctx.beginPath()
    pctx.moveTo(0, size)
    pctx.lineTo(size, 0)
    pctx.stroke()

    return ctx.createPattern(patternCanvas, "repeat") || strokeStyle
}

export function getBackgroundColors(
    ctx: CanvasRenderingContext2D,
    data: ChartData[],
    highlightLast: boolean,
) {
    const pattern = createDiagonalPattern(ctx)

    return data.map((d, index) => {
        if (d.isMock) return pattern

        if (highlightLast) {
            const isLast = index === data.length - 1
            if (isLast) {
                return createGradient(
                    ctx,
                    d.percent >= 0 ? "--p-chart-bar-column-start" : "--p-red-400",
                    d.percent >= 0 ? "--p-chart-bar-column-end" : "--p-red-700",
                )
            }
            return createGradient(ctx, "--p-chart-bar-past-start", "--p-chart-bar-past-end")
        }

        return createGradient(ctx, "--p-chart-bar-column-start", "--p-chart-bar-column-end")
    })
}

export const getCssVar = (varName: string, fallback: string = "") => {
    if (typeof document === "undefined") return fallback
    return getComputedStyle(document.documentElement)
        .getPropertyValue(varName)
        .trim() || fallback
}
