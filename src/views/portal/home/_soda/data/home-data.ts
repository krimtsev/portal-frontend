import { portalPaths } from "@r/portal/path"
import type { Section } from "@c/portal/portal-information-menu/definitions/portal-information-menu"
import { computed } from "vue"
import { useAppStore } from "@s/app/app"

export const sections = computed((): Section[] => {
    const appStore = useAppStore()

    const list: Section[] = [
        {
            title: "Инструкции",
            items: [
                {
                    label: "Как сделать переадресацию звонков?",
                    path:  portalPaths.InstructionMangoRedirect,
                },
                {
                    label: "Как включить всплывающие уведомления?",
                    path:  portalPaths.InstructionYclientNotifications,
                },
                {
                    label: "Что делать, если телефония не работает?",
                    path:  portalPaths.IpTelephonyTroubleshooting,
                },
            ],
        },
        {
            title: "Обучение",
            items: [
                {
                    label:    "Перейти на портал обучения",
                    external: "https://learn.mybritva.ru",
                },
                {
                    label:    "Курс для администраторов",
                    external: "https://britva.kassa.bizon365.ru/buy/kurs-dlya-administratorov-soda",
                },
                {
                    label:    "Курс для мастера ногтевого сервиса",
                    external: "https://britva.kassa.bizon365.ru/buy/kurs-mastera-nogtevogo-servisa",
                },
                {
                    label:    "Курс для стилистов",
                    external: "https://britva.kassa.bizon365.ru/buy/vvodnaya-informaciya-dlya-stilistov-soda",
                },
            ],
        },
        {
            title: "Отчеты",
            items: [
                {
                    label:    "Таблица оплаты телефонии",
                    external: "https://docs.google.com/spreadsheets/d/1EllHBxOGbK61fOl7rMqenM7oCF59e3_30F_JA3xTAw8",
                },
            ],
        },
        {
            title: "Документация",
            items: [
                {
                    label: "Система работы абонементов",
                    path:  portalPaths.DocumentSubscription,
                },
                {
                    label: "Система работы сертификатов",
                    path:  portalPaths.DocumentCertificate,
                },
                {
                    label: "Штрафы",
                    path:  portalPaths.DocumentFines,
                },
                {
                    label: "Штрафы по аудиту",
                    path:  portalPaths.DocumentFinesAudit,
                },
            ],
        },
        {
            title: "Дополнительные услуги",
            items: [
                {
                    label: "Подписка Яндекс.Карты и 2ГИС",
                    path:  portalPaths.ServiceSubscription,
                },
                {
                    label: "Сервис пропущенных звонков",
                    path:  portalPaths.ServiceMissedCalls,
                },
            ],
        },
        {
            title: "Торговые марки",
            items: [
                {
                    label: "Ногтевой сервис",
                    path:  portalPaths.TrademarksNailService,
                },
                {
                    label: "Стилисты",
                    path:  portalPaths.TrademarksStylists,
                },
                {
                    label: "Бровисты и визажисты",
                    path:  portalPaths.TrademarksEyebrowArtists,
                },
            ],
        },
        {
            title: "Контакты",
            items: [
                {
                    label: "Сотрудники центрального офиса",
                    path:  portalPaths.ContactCentralOffice,
                },
                {
                    label: "Владельцы франшиз",
                    path:  portalPaths.ContactFranchisee,
                },
                {
                    label: "Партнеры",
                    path:  portalPaths.ContactPartners,
                },
            ],
        },
        {
            title: "Обязательные интеграции",
            items: [
                {
                    label: "Система видеoаналитики IVIDEON",
                    path:  portalPaths.IntegrationVideoAnalytics,
                },
                {
                    label: "Контроль качества телефонии DIALOGIC AI",
                    path:  portalPaths.IntegrationTelephonyQuality,
                },
            ],
        },
    ]

    const additionally = {
        title: "Дополнительно",
        items: [
            {
                label: "Корпоративные скидки",
                path:  portalPaths.AdditionallyDiscount,
            },
            {
                label: "Конструктор бюджета",
                path:  portalPaths.BudgetCalculator,
            },
        ],
    }

    if (appStore.showLocationMap) {
        additionally.items.push({
            label: "Карта для стройки",
            path:  portalPaths.LocationMap,
        })
    }

    list.push(additionally)

    return list
})
