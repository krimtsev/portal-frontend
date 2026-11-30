import ExcelJS from "exceljs"
import { DateTime } from "luxon"
import { downloadExternalFile } from "@/lib/files"
import {
    type PartnersExportItem,
    PartnerTariff,
} from "@v/dashboard/partners/company/list/definitions/partners"
import i18n from "@/plugins/i18n"
import { Status } from "@/definitions/status"

export const partnerStateOptions: { id: string, name: string }[] = [
    {
        id:   Status.ACTIVE,
        name: i18n.global.t("mc.dashboard.partners.state.active"),
    },
    {
        id:   Status.DISABLED,
        name: i18n.global.t("mc.dashboard.partners.state.disabled"),
    },
]

export const partnerTariffOptions: { id: string, name: string }[] = [
    {
        id:   PartnerTariff.Standard,
        name: i18n.global.t("mc.dashboard.partners.tariff.standard"),
    },
    {
        id:   PartnerTariff.Basic,
        name: i18n.global.t("mc.dashboard.partners.tariff.basic"),
    },
    {
        id:   PartnerTariff.Regions,
        name: i18n.global.t("mc.dashboard.partners.tariff.regions"),
    },
    {
        id:   PartnerTariff.Prime,
        name: i18n.global.t("mc.dashboard.partners.tariff.prime"),
    },
]

export function getPartnerTariffName(type?: string | null): string {
    if (!type) return ""
    return i18n.global.te(`mc.dashboard.partners.tariff.${type}`)
        ? i18n.global.t(`mc.dashboard.partners.tariff.${type}`)
        : ""
}

export async function exportXLS(partners: PartnersExportItem[]) {
    const date = DateTime.now().toFormat("dd.MM.yyyy")
    const workbook = new ExcelJS.Workbook()
    const worksheet = workbook.addWorksheet("Пользователи", {
        views: [{
            state:  "frozen",
            xSplit: 1,
            ySplit: 1,
        }],
    })

    worksheet.columns = [
        { header: "ID", key: "id", width: 10 },
        { header: "Имя партнера", key: "name", width: 25 },
        { header: "Организация", key: "organization", width: 35 },
        { header: "ИНН", key: "inn", width: 20 },
        { header: "ОГРНИП", key: "ogrnip", width: 20 },
        { header: "Номер договора", key: "contract_number", width: 20 },
        { header: "Адрес организации", key: "address", width: 30 },
        { header: "Тариф", key: "tariff", width: 20 },
        { header: "Электронная почта", key: "email", width: 20 },
        { header: "Yclients ID", key: "yclients_id", width: 20 },
        { header: "Mango телефон ", key: "mango_telnum", width: 20 },
        { header: "Статус", key: "status", width: 15 },
        { header: "Дата открытия", key: "opened_at", width: 20 },
        { header: "Дата подписания", key: "start_at", width: 20 },
    ]

    partners.forEach((partner) => {
        worksheet.addRow({
            id:              partner.id,
            name:            partner.name,
            organization:    partner.organization,
            inn:             partner.inn,
            ogrnip:          partner.ogrnip,
            contract_number: partner.contract_number,
            address:         partner.address,
            tariff:          getPartnerTariffName(partner.tariff),
            email:           partner.email,
            yclients_id:     partner.yclients_id,
            mango_telnum:    partner.mango_telnum,
            status:          partner.disabled
                ? i18n.global.t("mc.dashboard.partners.state.disabled")
                : i18n.global.t("mc.dashboard.partners.state.active"),
            opened_at: partner.opened_at,
            start_at:  partner.start_at,
        })
    })

    const headerRow = worksheet.getRow(1)
    headerRow.font = { bold: true }

    const buffer = await workbook.xlsx.writeBuffer()
    const blob = new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    })

    downloadExternalFile(blob, `Филиалы - ${date}.xlsx`)
}
