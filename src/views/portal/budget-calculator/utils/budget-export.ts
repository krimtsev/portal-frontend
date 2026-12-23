import { PDFDocument, rgb } from "pdf-lib"
import fontkit from "@pdf-lib/fontkit"
import type { BudgetGroup, BudgetItem } from "@v/portal/budget-calculator/definitions/budget-calculator"
import { itemAmount, pctOfRevenue, sumItems } from "@v/portal/budget-calculator/utils/budget-calculator"
import { formatCurrency, formatPercent } from "@/lib/utils"
import { useAppStore } from "@s/app/app"
import robotoRegularUrl from "@a/fonts/roboto-regular.ttf?url"
import robotoMediumUrl from "@a/fonts/roboto-medium.ttf?url"
import robotoBoldUrl from "@a/fonts/roboto-bold.ttf?url"

// ─── Цвета: только из CSS-переменных текущей темы ────────────────────────
// PrimeVue 4 кладёт семантические токены на :root (--p-primary-500 и т.д.)
// из активного prime-config. Никакого хардкода партнёрских цветов.

type RGBTriple = [number, number, number]

function parseCssColor(raw: string): RGBTriple | null {
    raw = raw.trim()
    if (!raw) return null

    const hex = raw.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i)
    if (hex) {
        let h = hex[1]
        if (h.length === 3) h = h.split("").map(c => c + c)
            .join("")
        return [
            parseInt(h.slice(0, 2), 16) / 255,
            parseInt(h.slice(2, 4), 16) / 255,
            parseInt(h.slice(4, 6), 16) / 255,
        ]
    }

    const rgbM = raw.match(/^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/i)
    if (rgbM) {
        return [
            parseFloat(rgbM[1]) / 255,
            parseFloat(rgbM[2]) / 255,
            parseFloat(rgbM[3]) / 255,
        ]
    }
    return null
}

function readCssVar(name: string): string | null {
    if (typeof document === "undefined") return null
    const raw = getComputedStyle(document.documentElement).getPropertyValue(name)
        .trim()
    return raw || null
}

function resolveCssColor(name: string, fallback: RGBTriple): RGBTriple {
    let raw = readCssVar(name)
    let guard = 0
    while (raw && /^var\(/i.test(raw) && guard++ < 5) {
        const m = raw.match(/var\(\s*(--[\w-]+)\s*(?:,\s*([^)]+))?\)/)
        if (!m) break
        raw = readCssVar(m[1]) ?? (m[2]?.trim() ?? null)
    }
    return (raw && parseCssColor(raw)) || fallback
}

function tintWithWhite(c: RGBTriple, amount: number): RGBTriple {
    return [
        c[0] + (1 - c[0]) * amount,
        c[1] + (1 - c[1]) * amount,
        c[2] + (1 - c[2]) * amount,
    ]
}

// ─── Шрифты / wrap ───────────────────────────────────────────────────────

async function loadFont(url: string): Promise<ArrayBuffer> {
    const r = await fetch(url)
    if (!r.ok) throw new Error(`Шрифт не загружен: ${url}`)
    return r.arrayBuffer()
}

function wrapText(text: string, font: any, size: number, maxWidth: number): string[] {
    const out: string[] = []
    let line = ""
    for (const word of String(text).split(" ")) {
        const test = line ? `${line} ${word}` : word
        if (font.widthOfTextAtSize(test, size) <= maxWidth) {
            line = test
        } else {
            if (line) out.push(line)
            if (font.widthOfTextAtSize(word, size) > maxWidth) {
                let chunk = ""
                for (const ch of word) {
                    if (font.widthOfTextAtSize(chunk + ch, size) > maxWidth) {
                        out.push(chunk); chunk = ch
                    } else chunk += ch
                }
                line = chunk
            } else line = word
        }
    }
    if (line) out.push(line)
    return out.length ? out : [""]
}

// ─── Публичный API ───────────────────────────────────────────────────────

export interface BudgetPDFParams {
    branchTitle: string
    revenue:     number
    target:      number
    items:       BudgetItem[]
    groups:      BudgetGroup[]
}

export async function downloadBudgetPDF(params: BudgetPDFParams): Promise<void> {
    const { branchTitle, revenue, target, items, groups } = params

    // Имя партнёра — из стора, для заголовка и имени файла.
    // Цвет — НЕ из партнёра, а из активной темы (CSS-переменные).
    const appStore = useAppStore()
    const partnerId = String(appStore.currentPartner ?? "budget")
    const partnerName = partnerId.toUpperCase()

    // Реальные токены темы — гарантированно соответствуют prime-config партнёра
    const primary = resolveCssColor("--p-primary-500", [0.30, 0.30, 0.30])
    const textCol = resolveCssColor("--p-primary-950", [0.10, 0.10, 0.10])
    const mutedCol = resolveCssColor("--p-surface-400", [0.40, 0.40, 0.40])
    // Фон группы — светлый тинт бренда, чтобы чёрный текст читался в печати
    const headBgCol = tintWithWhite(primary, 0.88)

    const C_ACCENT = rgb(...primary)
    const C_DARK = rgb(...textCol)
    const C_GRAY = rgb(...mutedCol)
    const C_HEAD_BG = rgb(...headBgCol)

    const pdfDoc = await PDFDocument.create()
    pdfDoc.registerFontkit(fontkit)
    const [rb, mb, bb] = await Promise.all([
        loadFont(robotoRegularUrl), loadFont(robotoMediumUrl), loadFont(robotoBoldUrl),
    ])
    const fReg = await pdfDoc.embedFont(rb)
    const fMed = await pdfDoc.embedFont(mb)
    const fBold = await pdfDoc.embedFont(bb)

    const PAGE_W = 595.28, PAGE_H = 841.89
    const MARGIN_X = 45, MARGIN_TOP = 50, MARGIN_BOTTOM = 50, LINE = 15
    const NAME_X = MARGIN_X, NAME_W = 280, BUDGET_R = 440, PCT_R = PAGE_W - MARGIN_X

    // Горизонтальная геометрия:
    //   NAME_X ─ левый край контента (заголовок, группы, итог, сводка)
    //   FILL_PAD ─ на сколько фон выступает левее NAME_X (визуальный «люфт» строки)
    //   SUB_INDENT ─ небольшой отступ статей от группы (было 15, стало 8)
    const FILL_PAD = 4
    const SUB_INDENT = 8

    let page = pdfDoc.addPage([PAGE_W, PAGE_H])
    let y = PAGE_H - MARGIN_TOP

    const rightText = (t: string, font: any, size: number, rightX: number, color = C_DARK) =>
        page.drawText(t, { x: rightX - font.widthOfTextAtSize(t, size), y, size, font, color })

    const tableHeader = () => {
        page.drawText("Статья расходов", { x: NAME_X, y, size: 11, font: fBold, color: C_DARK })
        rightText("Бюджет", fBold, 11, BUDGET_R)
        rightText("Доля оборота", fBold, 11, PCT_R)
        y -= LINE + 6
    }

    const ensure = (need: number) => {
        if (y - need < MARGIN_BOTTOM) {
            page = pdfDoc.addPage([PAGE_W, PAGE_H])
            y = PAGE_H - MARGIN_TOP
            tableHeader()
        }
    }

    // ── Шапка ────────────────────────────────────────────────────────────
    page.drawText(partnerName, { x: NAME_X, y, size: 30, font: fBold, color: C_ACCENT })
    y -= 12
    page.drawLine({ start: { x: NAME_X, y }, end: { x: PCT_R, y }, thickness: 2.5, color: C_ACCENT })
    y -= 30
    page.drawText("План бюджета", { x: NAME_X, y, size: 20, font: fBold, color: C_DARK })
    rightText(branchTitle || "Филиал", fReg, 14, PCT_R, C_GRAY)
    y -= LINE * 2

    // ── Сводка ───────────────────────────────────────────────────────────
    const total = sumItems(items)
    const profit = revenue - total
    const goal = revenue * target / 100
    const headroom = profit - goal

    // Без цветовой индикации — все строки одним тёмным цветом
    const summary: [string, string][] = [
        ["Оборот", formatCurrency(revenue)],
        ["Все расходы", formatCurrency(total)],
        ["Чистая прибыль", `${formatCurrency(profit)} · ${formatPercent(pctOfRevenue(profit, revenue))}`],
        ["Целевая прибыль", `${formatCurrency(goal)} · ${formatPercent(target)}`],
        ["Запас / дефицит до цели", formatCurrency(headroom)],
    ]
    for (const [label, value] of summary) {
        page.drawText(label, { x: NAME_X, y, size: 12, font: fReg, color: C_DARK })
        rightText(value, fMed, 12, PCT_R, C_DARK)
        y -= LINE
    }
    y -= 14
    tableHeader()

    // ── Строки таблицы ───────────────────────────────────────────────────
    const renderRow = (name: string, amount: number, isHead: boolean, indent = 0) => {
        const font = isHead ? fBold : fReg
        const size = isHead ? 11 : 10
        const lines = wrapText(name, font, size, NAME_W - indent)
        const h = lines.length * LINE + 6
        ensure(h)

        // Вертикальное центрирование фона относительно текста
        const ascent = size * 0.8
        const descent = size * 0.25
        const textCenterY = y + (ascent - ((lines.length - 1) * LINE + descent)) / 2
        const fillY = textCenterY - h / 2

        if (isHead) {
            page.drawRectangle({
                x:      NAME_X - FILL_PAD,
                y:      fillY,
                width:  PCT_R - NAME_X + FILL_PAD * 2,
                height: h,
                color:  C_HEAD_BG,
            })
        }

        lines.forEach((ln, i) => {
            page.drawText(ln, {
                x:     NAME_X + indent,
                y:     y - i * LINE,
                size, font, color: C_DARK,
            })
        })
        rightText(formatCurrency(amount), font, size, BUDGET_R)
        rightText(String(formatPercent(pctOfRevenue(amount, revenue))), font, size, PCT_R)
        y -= h
    }

    const knownIds = new Set(groups.map(g => g.id))
    for (const g of groups) {
        const rows = items.filter(i => i.group === g.id)
        if (!rows.length) continue
        renderRow(g.name, sumItems(rows), true)
        rows.forEach(i => renderRow(i.name, itemAmount(i), false, SUB_INDENT))
        y -= 2
    }

    const rest = items.filter(i => !knownIds.has(i.group))
    if (rest.length) {
        renderRow("Остальные статьи", sumItems(rest), true)
        rest.forEach(i => renderRow(i.name, itemAmount(i), false, SUB_INDENT))
    }

    // ── Итог ─────────────────────────────────────────────────────────────
    ensure(LINE + 10)
    {
        const totalH = LINE + 6
        const totalAscent = 12 * 0.8
        const totalDescent = 12 * 0.25
        const totalCenterY = y + (totalAscent - totalDescent) / 2
        const totalFillY = totalCenterY - totalH / 2

        page.drawRectangle({
            x:      NAME_X - FILL_PAD,
            y:      totalFillY,
            width:  PCT_R - NAME_X + FILL_PAD * 2,
            height: totalH,
            color:  C_HEAD_BG,
        })
    }
    page.drawText("Все расходы", { x: NAME_X, y, size: 12, font: fBold, color: C_DARK })
    rightText(formatCurrency(total), fBold, 12, BUDGET_R)
    rightText(String(formatPercent(pctOfRevenue(total, revenue))), fBold, 12, PCT_R)

    // ── Нумерация ────────────────────────────────────────────────────────
    for (let i = 0; i < pdfDoc.getPageCount(); i++) {
        pdfDoc.getPage(i).drawText(String(i + 1), {
            x:     PCT_R - 20, y:     MARGIN_BOTTOM - 20,
            size:  10, font:  fReg, color: C_GRAY,
        })
    }

    const bytes = await pdfDoc.save()
    const url = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }))
    const a = document.createElement("a")
    a.href = url
    a.download = `${partnerId}-${branchTitle || "budget"}.pdf`
    a.click()
    URL.revokeObjectURL(url)
}
