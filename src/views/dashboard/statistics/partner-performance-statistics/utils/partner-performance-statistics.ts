import { DateTime } from "luxon"
import ExcelJS from "exceljs"
import i18n from "@/plugins/i18n.ts"
import { downloadExternalFile } from "@/lib/files.ts"
import type { PartnerPerformanceListItem } from "@v/dashboard/statistics/partner-performance-statistics/definitions/partner-performance-statistics"
import { formatRound } from "@/lib/utils"

export async function exportXLS(partners: PartnerPerformanceListItem[]) {
    const date = DateTime.now().toFormat("dd.MM.yyyy")
    const workbook = new ExcelJS.Workbook()

    const worksheet = workbook.addWorksheet("Статистика партнеров", {
        views: [{
            state:  "frozen",
            xSplit: 1,
            ySplit: 1,
        }],
    })

    worksheet.columns = [
        { header: "ID", key: "id", width: 10 },
        { header: "Филиал", key: "name", width: 25 },
        { header: "ID компании", key: "company_id", width: 15 },
        { header: "Статус", key: "status", width: 15 },
        { header: "Доход", key: "income_total", width: 20 },
        { header: "Доход по товарам", key: "income_goods", width: 20 },
        { header: "Доход по услугам", key: "income_services", width: 20 },
        { header: "Средний доход", key: "income_average", width: 20 },
        { header: "Средний доход (услуги)", key: "income_average_services", width: 25 },
        { header: "Заполняемость, %", key: "fullness_percent", width: 20 },
    ]

    const fallbackValue = formatRound(0)
    partners.forEach((partner) => {
        worksheet.addRow({
            id:         partner.id,
            name:       partner.name,
            company_id: partner.company_id,
            status:     partner.disabled
                ? i18n.global.t("mc.dashboard.partners.state.disabled")
                : i18n.global.t("mc.dashboard.partners.state.active"),
            income_total:            partner.income_total || fallbackValue,
            income_goods:            partner.income_goods || fallbackValue,
            income_services:         partner.income_services || fallbackValue,
            income_average:          partner.income_average || fallbackValue,
            income_average_services: partner.income_average_services || fallbackValue,
            fullness_percent:        partner.fullness_percent || fallbackValue,
        })
    })

    const headerRow = worksheet.getRow(1)
    headerRow.font = { bold: true }

    const buffer = await workbook.xlsx.writeBuffer()
    const blob = new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    })

    downloadExternalFile(blob, `Статистика партнеров - ${date}.xlsx`)
}
