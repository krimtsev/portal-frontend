import type { RouteRecordRaw } from "vue-router"
import { dashboardPaths } from "@r/dashboard/path"
import { DashboardRouteName } from "@r/dashboard/route-names"
import { Partner } from "@/definitions/partner"
import { DashboardSection } from "@/definitions/dashboard"

const routes: RouteRecordRaw[] = [
    {
        path:      dashboardPaths.DashboardPanel,
        name:      DashboardRouteName.DashboardPanel,
        component: () => import("@v/dashboard/panel/panel-view.vue"),
        meta:      {
            section:    DashboardSection.Panel,
            breadcrumb: "mc.dashboard.sidebar.home",
        },
    },
    {
        path:      dashboardPaths.DashboardTickets,
        name:      DashboardRouteName.DashboardTickets,
        component: () => import("@v/dashboard/tickets/list/tickets-list-view.vue"),
        meta:      {
            section:    DashboardSection.Tickets,
            breadcrumb: "mc.dashboard.sidebar.tickets",
        },
    },
    {
        path:      dashboardPaths.DashboardTicket,
        name:      DashboardRouteName.DashboardTicket,
        component: () => import("@v/dashboard/tickets/edit/ticket-view.vue"),
        meta:      {
            section:    DashboardSection.Tickets,
            breadcrumb: "mc.dashboard.sidebar.tickets",
        },
    },
    {
        path:      dashboardPaths.DashboardUsers,
        name:      DashboardRouteName.DashboardUsers,
        component: () => import("@v/dashboard/users/list/users-list-view.vue"),
        meta:      {
            section:    DashboardSection.Users,
            breadcrumb: "mc.dashboard.sidebar.users",
        },
    },
    {
        path:      dashboardPaths.DashboardUser,
        name:      DashboardRouteName.DashboardUser,
        component: () => import("@v/dashboard/users/edit/user-view.vue"),
        meta:      {
            section:    DashboardSection.Users,
            breadcrumb: "mc.dashboard.sidebar.users",
        },
    },
    {
        path:      dashboardPaths.DashboardPartners,
        component: () => import("@v/dashboard/partners/partners-view.vue"),
        meta:      {
            breadcrumb: "mc.dashboard.sidebar.partners",
        },
        children: [
            {
                path:      dashboardPaths.DashboardPartners,
                name:      DashboardRouteName.DashboardPartners,
                component: () => import("@v/dashboard/partners/company/list/partners-list-view.vue"),
                meta:      {
                    section: DashboardSection.Partners,
                },
            },
            {
                path:      dashboardPaths.DashboardPartnerGroups,
                name:      DashboardRouteName.DashboardPartnerGroups,
                component: () => import("@v/dashboard/partners/groups/list/partner-groups-list-view.vue"),
                meta:      {
                    section: DashboardSection.PartnerGroups,
                },
            },
            {
                path:      dashboardPaths.DashboardPartnerNotifications,
                name:      DashboardRouteName.DashboardPartnerNotifications,
                component: () => import("@v/dashboard/partners/notifications/list/partner-notifications-list-view.vue"),
                meta:      {
                    section: DashboardSection.PartnerNotifications,
                },
            },
        ],
    },
    {
        path:      dashboardPaths.DashboardPartner,
        name:      DashboardRouteName.DashboardPartner,
        component: () => import("@v/dashboard/partners/company/edit/partner-view.vue"),
        meta:      {
            section:    DashboardSection.Partners,
            breadcrumb: "mc.dashboard.sidebar.partners",
        },
    },
    {
        path:      dashboardPaths.DashboardPartnerGroup,
        name:      DashboardRouteName.DashboardPartnerGroup,
        component: () => import("@v/dashboard/partners/groups/edit/partner-group-view.vue"),
        meta:      {
            section:    DashboardSection.PartnerGroups,
            breadcrumb: "mc.dashboard.sidebar.partners",
        },
    },
    {
        path:      dashboardPaths.DashboardPartnerNotification,
        name:      DashboardRouteName.DashboardPartnerNotification,
        component: () => import("@v/dashboard/partners/notifications/edit/partner-notification-view.vue"),
        meta:      {
            section:    DashboardSection.PartnerNotifications,
            breadcrumb: "mc.dashboard.sidebar.partners",
        },
    },
    {
        path:      dashboardPaths.DashboardPartnerMessage,
        name:      DashboardRouteName.DashboardPartnerMessage,
        component: () => import("@v/dashboard/partners/notifications/message/partner-notification-message-view.vue"),
        meta:      {
            section:    DashboardSection.PartnerMessages,
            breadcrumb: "mc.dashboard.sidebar.partners",
        },
    },
    {
        path:      dashboardPaths.DashboardRoyaltyPercent,
        component: () => import("@v/dashboard/royalty/royalty-view.vue"),
        meta:      {
            section:    DashboardSection.Royalty,
            breadcrumb: "mc.dashboard.sidebar.royalty",
        },
        children: [
            {
                path:      dashboardPaths.DashboardRoyaltyPercent,
                name:      DashboardRouteName.DashboardRoyaltyPercent,
                component: () => import("@v/dashboard/royalty/percent/royalty-percent-view.vue"),
            },
            {
                path:      dashboardPaths.DashboardRoyaltyRecords,
                name:      DashboardRouteName.DashboardRoyaltyRecords,
                component: () => import("@v/dashboard/royalty/records/royalty-records-view.vue"),
                meta:      {
                    partners: [Partner.Britva],
                },
            },
        ],
    },
    {
        path:      dashboardPaths.DashboardStatisticsStaff,
        component: () => import("@v/dashboard/statistics/statistics-view.vue"),
        meta:      {
            section:    DashboardSection.Statistics,
            breadcrumb: "mc.dashboard.sidebar.statistics",
        },
        children: [
            {
                path:      dashboardPaths.DashboardStatisticsStaff,
                name:      DashboardRouteName.DashboardStatisticsStaff,
                component: () => import("@v/dashboard/statistics/staff-statistics/staff-statistics-view.vue"),
            },
            {
                path:      dashboardPaths.DashboardStatisticsPartner,
                name:      DashboardRouteName.DashboardStatisticsPartner,
                component: () => import("@v/dashboard/statistics/partner-statistics/partner-statistics-view.vue"),
            },
            {
                path:      dashboardPaths.DashboardStatisticsPartnerPerformance,
                name:      DashboardRouteName.DashboardStatisticsPartnerPerformance,
                component: () => import("@v/dashboard/statistics/partner-performance-statistics/partner-performance-statistics-view.vue"),
            },
        ],
    },
    {
        path:      dashboardPaths.DashboardCloudList,
        name:      DashboardRouteName.DashboardCloudList,
        component: () => import("@v/dashboard/cloud/list/cloud-list-view.vue"),
        meta:      {
            section:    DashboardSection.Cloud,
            breadcrumb: "mc.dashboard.sidebar.cloud",
        },
    },
    {
        path:      dashboardPaths.DashboardCloud,
        name:      DashboardRouteName.DashboardCloud,
        component: () => import("@v/dashboard/cloud/edit/cloud-view.vue"),
        meta:      {
            section:    DashboardSection.Cloud,
            breadcrumb: "mc.dashboard.sidebar.cloud",
        },
    },
    {
        path:      dashboardPaths.DashboardEventCalendar,
        name:      DashboardRouteName.DashboardEventCalendar,
        component: () => import("@v/dashboard/event-calendar/edit/event-calendar-view.vue"),
        meta:      {
            section:    DashboardSection.EventCalendar,
            breadcrumb: "mc.dashboard.sidebar.eventCalendar",
        },
    },
    {
        path:      dashboardPaths.DashboardEventCalendarList,
        name:      DashboardRouteName.DashboardEventCalendarList,
        component: () => import("@v/dashboard/event-calendar/list/event-calendar-list-view.vue"),
        meta:      {
            section:    DashboardSection.EventCalendar,
            breadcrumb: "mc.dashboard.sidebar.eventCalendar",
        },
    },
    {
        path:      dashboardPaths.DashboardSettings,
        name:      DashboardRouteName.DashboardSettings,
        component: () => import("@v/dashboard/settings/_settings/settings-view.vue"),
        meta:      {
            section:    DashboardSection.Settings,
            breadcrumb: "mc.dashboard.sidebar.settings",
        },
    },
    {
        path:      dashboardPaths.DashboardMaintenance,
        name:      DashboardRouteName.DashboardMaintenance,
        component: () => import("@v/dashboard/settings/maintenance/maintenance-view.vue"),
        meta:      {
            section:    DashboardSection.Settings,
            breadcrumb: "mc.dashboard.sidebar.settings",
        },
    },
    {
        path:      dashboardPaths.DashboardTelnumsIncoming,
        component: () => import("@v/dashboard/telnums/telnums-view.vue"),
        meta:      {
            section:    DashboardSection.Telnums,
            breadcrumb: "mc.dashboard.sidebar.telnums",
        },
        children: [
            {
                path:      dashboardPaths.DashboardTelnumsIncoming,
                name:      DashboardRouteName.DashboardTelnumsIncoming,
                component: () => import("@v/dashboard/telnums/telnums-incoming/telnums-incoming-view.vue"),
            },
        ],
    },
    {
        path:      dashboardPaths.DashboardPromoDialogs,
        name:      DashboardRouteName.DashboardPromoDialogs,
        component: () => import("@v/dashboard/promo-dialogs/list/promo-dialogs-list-view.vue"),
        meta:      {
            section:    DashboardSection.PromoDialogs,
            breadcrumb: "mc.dashboard.sidebar.promoDialogs",
        },
    },
    {
        path:      dashboardPaths.DashboardPromoDialog,
        name:      DashboardRouteName.DashboardPromoDialog,
        component: () => import("@v/dashboard/promo-dialogs/edit/promo-dialog-view.vue"),
        meta:      {
            section:    DashboardSection.PromoDialogs,
            breadcrumb: "mc.dashboard.sidebar.promoDialogs",
        },
    },
    {
        path:      dashboardPaths.DashboardPromotions,
        name:      DashboardRouteName.DashboardPromotions,
        component: () => import("@v/dashboard/promotions/list/promotions-list-view.vue"),
        meta:      {
            section:    DashboardSection.Promotions,
            breadcrumb: "mc.dashboard.sidebar.promotions",
        },
    },
    {
        path:      dashboardPaths.DashboardPromotion,
        name:      DashboardRouteName.DashboardPromotion,
        component: () => import("@v/dashboard/promotions/edit/promotion-view.vue"),
        meta:      {
            section:    DashboardSection.Promotions,
            breadcrumb: "mc.dashboard.sidebar.promotions",
        },
    },
    {
        path:      dashboardPaths.DashboardBankDetails,
        name:      DashboardRouteName.DashboardBankDetails,
        component: () => import("@v/dashboard/bank-details/list/bank-details-list-view.vue"),
        meta:      {
            section:    DashboardSection.BankDetails,
            breadcrumb: "mc.dashboard.sidebar.bankDetails",
        },
    },
    {
        path:      dashboardPaths.DashboardBankDetail,
        name:      DashboardRouteName.DashboardBankDetail,
        component: () => import("@v/dashboard/bank-details/edit/bank-detail-view.vue"),
        meta:      {
            section:    DashboardSection.BankDetails,
            breadcrumb: "mc.dashboard.sidebar.bankDetails",
        },
    },
]

export default routes
