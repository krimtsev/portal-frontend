<script setup lang="ts">
import { computed, ref, watch } from "vue"
import { useI18n } from "vue-i18n"
import { useRouter } from "vue-router"
import { useRoute } from "vue-router"
import type { MenuItem } from "primevue/menuitem"
import PrimePanelMenu from "primevue/panelmenu"
import { useAuthStore } from "@s/auth/auth"
import { dashboardPaths } from "@r/dashboard/path"
import { DashboardRouteName } from "@r/dashboard/route-names"
import BImage from "@c/common/b-image/b-image.vue"
import { DashboardSection } from "@/definitions/dashboard"

interface DashboardMenuItem extends MenuItem {
    activeNames?:       string[]
    items?:             DashboardMenuItem[]
    key:                string
    highlightOnExpand?: boolean
}

const { t } = useI18n()
const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()

const HIGHLIGHT_PARENT = false

const expandedKeys = ref<Record<string, boolean>>({})

const items = computed<DashboardMenuItem[]>(() => {
    const menu: DashboardMenuItem[] = []

    if (authStore.canSee(DashboardSection.Panel)) {
        menu.push({
            key:         "home",
            label:       t("mc.dashboard.sidebar.home"),
            icon:        "pi pi-home",
            route:       dashboardPaths.DashboardPanel,
            activeNames: [
                DashboardRouteName.DashboardPanel,
            ],
        })
    }

    if (authStore.canSee(DashboardSection.Users)) {
        menu.push({
            key:         "users",
            label:       t("mc.dashboard.sidebar.users"),
            icon:        "pi pi-users",
            route:       dashboardPaths.DashboardUsers,
            activeNames: [
                DashboardRouteName.DashboardUsers,
                DashboardRouteName.DashboardUser,
            ],
        })
    }

    if (authStore.canSee(DashboardSection.Partners)) {
        menu.push({
            key:         "partners",
            label:       t("mc.dashboard.sidebar.partners"),
            icon:        "pi pi-briefcase",
            route:       dashboardPaths.DashboardPartners,
            activeNames: [
                DashboardRouteName.DashboardPartners,
                DashboardRouteName.DashboardPartner,
                DashboardRouteName.DashboardPartnerGroups,
                DashboardRouteName.DashboardPartnerGroup,
                DashboardRouteName.DashboardPartnerNotifications,
                DashboardRouteName.DashboardPartnerNotification,
            ],
        })
    }

    if (authStore.canSee(DashboardSection.Tickets)) {
        menu.push({
            key:         "tickets",
            label:       t("mc.dashboard.sidebar.tickets"),
            icon:        "pi pi-comments",
            route:       dashboardPaths.DashboardTickets,
            activeNames: [
                DashboardRouteName.DashboardTickets,
                DashboardRouteName.DashboardTicket,
            ],
        })
    }

    if (authStore.canSee(DashboardSection.EventCalendar)) {
        menu.push({
            key:         "eventCalendar",
            label:       t("mc.dashboard.sidebar.eventCalendar"),
            icon:        "pi pi-calendar-clock",
            route:       dashboardPaths.DashboardEventCalendarList,
            activeNames: [
                DashboardRouteName.DashboardEventCalendarList,
                DashboardRouteName.DashboardEventCalendar,
            ],
        })
    }

    if (authStore.canSee(DashboardSection.Royalty)) {
        menu.push({
            key:         "royalty",
            label:       t("mc.dashboard.sidebar.royalty"),
            icon:        "pi pi-chart-line",
            route:       dashboardPaths.DashboardRoyaltyPercent,
            activeNames: [
                DashboardRouteName.DashboardRoyaltyPercent,
                DashboardRouteName.DashboardRoyaltyRecords,
            ],
        })
    }

    if (authStore.canSee(DashboardSection.Statistics)) {
        menu.push({
            key:         "statistics",
            label:       t("mc.dashboard.sidebar.statistics"),
            icon:        "pi pi-chart-bar",
            route:       dashboardPaths.DashboardStatisticsPartner,
            activeNames: [
                DashboardRouteName.DashboardStatisticsPartner,
                DashboardRouteName.DashboardStatisticsStaff,
                DashboardRouteName.DashboardStatisticsPartnerPerformance,
            ],
        })
    }

    if (authStore.canSee(DashboardSection.Telnums)) {
        menu.push({
            key:         "telnums",
            label:       t("mc.dashboard.sidebar.telnums"),
            icon:        "pi pi-phone",
            route:       dashboardPaths.DashboardTelnumsIncoming,
            activeNames: [
                DashboardRouteName.DashboardTelnumsIncoming,
            ],
        })
    }

    if (authStore.canSee(DashboardSection.Cloud)) {
        menu.push({
            key:         "cloud",
            label:       t("mc.dashboard.sidebar.cloud"),
            icon:        "pi pi-folder",
            route:       dashboardPaths.DashboardCloudList,
            activeNames: [
                DashboardRouteName.DashboardCloudList,
                DashboardRouteName.DashboardCloud,
            ],
        })
    }

    if (authStore.canSee(DashboardSection.BankDetails)) {
        menu.push({
            key:         "bank-details",
            label:       t("mc.dashboard.sidebar.bankDetails"),
            icon:        "pi pi-credit-card",
            route:       dashboardPaths.DashboardBankDetails,
            activeNames: [
                DashboardRouteName.DashboardBankDetails,
                DashboardRouteName.DashboardBankDetail,
            ],
        })
    }

    if (authStore.canSee(DashboardSection.PromoDialogs)) {
        menu.push({
            key:         "promo-dialogs",
            label:       t("mc.dashboard.sidebar.promoDialogs"),
            icon:        "pi pi-megaphone",
            route:       dashboardPaths.DashboardPromoDialogs,
            activeNames: [
                DashboardRouteName.DashboardPromoDialogs,
                DashboardRouteName.DashboardPromoDialog,
            ],
        })
    }

    if (authStore.canSee(DashboardSection.Promotions)) {
        menu.push({
            key:         "promotions",
            label:       t("mc.dashboard.sidebar.promotions"),
            icon:        "pi pi-wallet",
            route:       dashboardPaths.DashboardPromotions,
            activeNames: [
                DashboardRouteName.DashboardPromotions,
                DashboardRouteName.DashboardPromotion,
            ],
        })
    }

    if (authStore.canSee(DashboardSection.Settings)) {
        menu.push({
            key:         "settings",
            label:       t("mc.dashboard.sidebar.settings"),
            icon:        "pi pi-cog",
            route:       dashboardPaths.DashboardSettings,
            activeNames: [
                DashboardRouteName.DashboardSettings,
                DashboardRouteName.DashboardMaintenance,
            ],
        })
    }

    return menu
})

const goToHome = () => router.push({ name: DashboardRouteName.DashboardPanel })

const isActive = (item: any): boolean => {
    const currentName = route.name as string

    if (item.items?.length) {
        const hasActiveChild = item.items.some((child: any) =>
            child.activeNames?.includes(currentName),
        )

        if (HIGHLIGHT_PARENT) {
            const isExpanded = !!expandedKeys.value[item.key]
            return isExpanded || hasActiveChild
        }

        return hasActiveChild
    }

    return item.activeNames?.includes(currentName)
}

const autoExpand = () => {
    const newExpandedKeys: Record<string, boolean> = {}

    items.value.forEach(parent => {
        if (parent.items?.length) {
            const hasActiveChild = parent.items.some(child => child.activeNames?.includes(route.name as string))

            if (hasActiveChild) {
                newExpandedKeys[parent.key] = true
            }
        }
    })

    expandedKeys.value = newExpandedKeys
}

watch(
    () => route.name,
    () => autoExpand(),
    { immediate: true },
)
</script>

<template>
    <aside class="dashboard-sidebar">
        <div class="sidebar-wrapper">
            <div class="sidebar-header">
                <span class="logo">
                    <b-image
                        src="logos/logo.svg"
                        class="cursor-pointer"
                        @click="goToHome"
                    />
                </span>
            </div>

            <div class="sidebar-menu">
                <prime-panel-menu
                    :model="items"
                    v-model:expanded-keys="expandedKeys"
                >
                    <template #item="{ item }">
                        <router-link
                            v-if="item.route"
                            v-slot="{ href, navigate }"
                            v-ripple
                            :to="item.route"
                            custom
                        >
                            <a
                                :href="href"
                                class="sidebar-menu-item"
                                :class="{ 'active': isActive(item) }"
                                @click="navigate"
                            >
                                <span
                                    v-if="item.icon"
                                    class="mr-x2"
                                    :class="item.icon"
                                />
                                <span>
                                    {{ item.label }}
                                </span>
                            </a>
                        </router-link>

                        <a
                            v-if="item.items"
                            class="sidebar-menu-item"
                            :class="{ active: isActive(item) }"
                        >
                            <span
                                v-if="item.icon"
                                :class="item.icon"
                                class="mr-x2"
                            />
                            <span>{{ item.label }}</span>
                        </a>
                    </template>
                </prime-panel-menu>
            </div>
        </div>
    </aside>
</template>

<style scoped lang="scss">
.dashboard-sidebar {
    position: absolute;
    top: 0;
    left: 0;
    width: 19rem;
    height: 100%;
    overflow-y: auto;
    transform: translateX(0);
    transition: transform .3s cubic-bezier(0, 0, .2, 1);
    z-index: 100;

    background-color: var(--p-dashboard-sidebar-background);
    border-width: 0 1px 0 0;
    border-style: solid;
    border-color: var(--p-dashboard-sidebar-border-color);
    border-radius: 0 var(--p-dashboard-sidebar-border-radius) var(--p-dashboard-sidebar-border-radius) 0;

    .sidebar-wrapper {
        position: relative;
        padding: 0 1.5rem 2rem 1.5rem; // Добавлен bottom-padding для удобства скролла
        display: flex;
        flex-direction: column;
        min-height: 100%;
    }

    .sidebar-header {
        padding: 2rem 0;
        display: flex;
        justify-content: center;
        align-items: center;
        flex-shrink: 0;
    }

    .sidebar-menu {
        flex: 1;

        .sidebar-menu-item {
            display: flex;
            align-items: center;
            position: relative;
            outline: 0 none;
            cursor: pointer;
            padding: var(--p-button-padding-y) var(--p-button-padding-x);
            color: var(--p-dashboard-sidebar-item-color);
            text-decoration: none;
            border-radius: 8px;
            border-left: 8px solid transparent;

            &.active {
                background-color: var(--p-dashboard-sidebar-item-active-background);
                border-left: 8px solid var(--p-dashboard-sidebar-item-active-border-color);
            }
        }
    }

    :deep(.p-panelmenu) {
        gap: 0;

        .p-panelmenu-panel {
            border: none;
            background: none;
        }

        .p-panelmenu-submenu {
            .p-panelmenu-item {
                margin-top: calc($indent-x1 / 2);
            }
        }
    }
}
</style>
