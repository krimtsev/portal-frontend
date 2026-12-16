import { DateTime } from "luxon"
import ExcelJS from "exceljs"
import i18n from "@/plugins/i18n.ts"
import { downloadExternalFile } from "@/lib/files.ts"
import type { PartnerPerformanceExportItem } from "@v/dashboard/statistics/partner-performance-statistics/definitions/partner-performance-statistics"
import { formatRound } from "@/lib/utils"


export async function exportXLS(partners: PartnerPerformanceExportItem[]) {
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
        { header: "Филиал", key: "name", width: 25 },
        { header: "ID компании", key: "company_id", width: 15 },
        { header: "Статус", key: "status", width: 15 },
        { header: "Валовая выручка", key: "income_total", width: 20 },
        { header: "Средний чек", key: "income_average", width: 20 },
        { header: "Средний чек услуг", key: "income_average_services", width: 25 },
        { header: "Услуги", key: "income_services", width: 20 },
        { header: "Товары", key: "income_goods", width: 20 },
        { header: "Возвращаемость", key: "retention_percent", width: 20 },
        { header: "Новые клиенты", key: "client_new", width: 20 },
        { header: "Повторные клиенты", key: "client_return", width: 20 },
        { header: "Потерянные клиенты", key: "client_lost", width: 20 },
    ]

    partners.forEach((partner) => {
        worksheet.addRow({
            id:         partner.id,
            name:       partner.name,
            company_id: partner.company_id,
            status:     partner.disabled
                ? i18n.global.t("mc.dashboard.partners.state.disabled")
                : i18n.global.t("mc.dashboard.partners.state.active"),
            income_total:            formatRound(partner.income_total ?? 0),
            income_goods:            formatRound(partner.income_goods ?? 0),
            income_services:         formatRound(partner.income_services ?? 0),
            income_average:          formatRound(partner.income_average ?? 0),
            income_average_services: formatRound(partner.income_average_services ?? 0),
            retention_percent:       partner.retention_percent ?? 0,
            client_new:              partner.client_new,
            client_return:           partner.client_return,
            client_lost:             partner.client_lost,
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
