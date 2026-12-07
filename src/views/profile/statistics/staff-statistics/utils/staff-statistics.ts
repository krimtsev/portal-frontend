import type {
    StaffDetails,
    StaffServiceStatisticsItem,
} from "@v/profile/statistics/staff-statistics/definitions/staff-statistics"
import { DateTime } from "luxon"
import ExcelJS from "exceljs"
import { downloadExternalFile } from "@/lib/files"

export async function exportXLS(services: StaffServiceStatisticsItem[], details: StaffDetails) {
    const date = DateTime.fromISO(details.date)
        .toFormat("LLLL yyyy")

    const workbook = new ExcelJS.Workbook()
    const worksheet = workbook.addWorksheet("Услуги", {
        views: [{
            state:  "frozen",
            xSplit: 1,
            ySplit: 1,
        }],
    })

    worksheet.columns = [
        { header: "Название", key: "title", width: 40 },
        { header: "Количество", key: "count", width: 15 },
        { header: "Сумма", key: "total", width: 20 },
    ]

    services.forEach((service) => {
        worksheet.addRow({
            title: service.title,
            count: service.count,
            total: service.total,
        })
    })

    const headerRow = worksheet.getRow(1)
    headerRow.font = { bold: true }

    const buffer = await workbook.xlsx.writeBuffer()
    const blob = new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    })

    downloadExternalFile(blob, `${details.name} - Дополнительные услуги (${date}).xlsx`)
}
