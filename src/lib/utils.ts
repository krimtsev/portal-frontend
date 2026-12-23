export function getUnlocalizedFileName(path: string) {
    const filePath = path.split("?")[0]
    const localizedFileName = filePath.split("/").pop() || ""
    return localizedFileName.replace(/\{.+}(\..+)$/, "$1")
}

export function valueOrDash(val?: string | number | null): string {
    if (val === 0) return "0"
    if (!val) return "—"
    return String(val)
}

export function generatePassword(length: number = 10): string {
    const charset = "abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789!@#$%^&*"
    let password = ""

    const values = new Uint32Array(length)
    window.crypto.getRandomValues(values)

    for (let i = 0; i < length; i++) {
        password += charset[values[i] % charset.length]
    }

    return password
}

export function sleep(ms = 0) {
    return new Promise((resolve) => setTimeout(resolve, ms))
}

export function formatPrice(price: number, digits = 2) {
    const pow = Math.pow(10, digits)
    const truncatedPrice = Math.trunc(price * pow) / pow

    return new Intl.NumberFormat("ru-RU", {
        style:                 "decimal",
        minimumFractionDigits: digits,
        maximumFractionDigits: digits,
    }).format(truncatedPrice)
}

export function formatCurrency(price: number, digits = 0) {
    const currency = formatPrice(price, digits)
    return `${currency}\u00A0₽`
}

export function formatShortPrice(val: number): string {
    const numberFormatter = new Intl.NumberFormat("ru-RU")

    if (val >= 1_000_000) {
        return `${(val / 1_000_000).toFixed(2).replace(".", ",")} млн ₽`
    }

    if (val >= 10_000) {
        return `${(val / 1_000).toFixed(0)} тыс ₽`
    }

    return `${numberFormatter.format(val)} ₽`
}

export function formatNumber(value: number) {
    return formatPrice(value, 0)
}

export function formatPercent(value: number | null | undefined): string | null {
    if (value == null) return null

    const formatted = value.toLocaleString("ru-RU", {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
    })

    return `${formatted} %`
}

export function formatRound(value: number): string {
    const rounded = Math.round(value * 100) / 100
    return rounded.toFixed(2)
}

export function toString(value: number | string) {
    return value.toString()
}

export function formatMinutes(totalMinutes: number) {
    if (!totalMinutes || totalMinutes <= 0) return "0м."

    const MINUTES_IN_DAY = 24 * 60 // 1440
    const MINUTES_IN_HOUR = 60

    const days = Math.floor(totalMinutes / MINUTES_IN_DAY)
    const hours = Math.floor((totalMinutes % MINUTES_IN_DAY) / MINUTES_IN_HOUR)
    const minutes = totalMinutes % MINUTES_IN_HOUR

    const parts = []
    if (days > 0) parts.push(`${days}д.`)
    if (hours > 0) parts.push(`${hours}ч.`)
    if (minutes > 0 || parts.length === 0) parts.push(`${minutes}м.`)

    return parts.join(" ")
}

export function clearName(text: string) {
    return text.replace(/\s*\(.*\)/g, "")
}

export function clearSpecialization(text: string) {
    return text.replace(/\s*\[.*]/g, "")
}

