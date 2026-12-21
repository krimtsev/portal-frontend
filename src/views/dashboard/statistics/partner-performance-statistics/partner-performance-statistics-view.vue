<script setup lang="ts">
import { computed, onMounted, ref } from "vue"
import { useI18n } from "vue-i18n"
import PrimeColumn from "primevue/column"
import PrimeDataTable, { type DataTableSortEvent } from "primevue/datatable"
import { usePartnerPerformanceStatisticsStore } from "@s/dashboard/statistics/partner-performance-statistics"
import { useNotify } from "@/composables/notify/use-notify"
import { HttpError } from "@/api"
import * as statisticsAPI from "@/api/modules/dashboard/statistics/statistics"
import BDatePicker from "@c/common/b-date-picker/b-date-picker.vue"
import BEmptyResult from "@c/common/b-empty/b-empty-result.vue"
import BExport from "@c/common/b-export/b-export.vue"
import BInputSearch from "@c/common/b-input-search/b-input-search.vue"
import ListLoadingState from "@c/common/b-loading-state/list-loading-state.vue"
import BSelect from "@c/common/b-select/b-select.vue"
import BTableText from "@c/common/b-table/b-table-text.vue"
import BToolbar from "@c/common/b-toolbar/b-toolbar.vue"
import BToolbarItem from "@c/common/b-toolbar/b-toolbar-item.vue"
import { partnerTariffOptions } from "@v/dashboard/partners/company/list/utils/partners.ts"
import type {
    PartnerPerformanceListItem,
} from "@v/dashboard/statistics/partner-performance-statistics/definitions/partner-performance-statistics"
import {
    exportXLS,
} from "@v/dashboard/statistics/partner-performance-statistics/utils/partner-performance-statistics"
import {
    formatJSDateToStartDate,
    formatStringDateToJSDate,
    getAnalyticsStartJSDate,
    getPreviousMonthJSDate,
} from "@/lib/date-helpers"
import { disabledToStatus, statusToDisabled } from "@/lib/status"
import { formatNumber, formatPercent } from "@/lib/utils"
import { controlOptions } from "@/constants/controls"


const notify = useNotify()
const { t, n } = useI18n()

const minDate = ref(getAnalyticsStartJSDate())
const maxDate = ref(getPreviousMonthJSDate())
const partnerPerformanceStatisticsStore = usePartnerPerformanceStatisticsStore()

const partners = ref<PartnerPerformanceListItem[]>([])
const isExporting = ref(false)

const paginationInfo = computed(() => {
    return t("mc.pagination.table",
        {
            from:  n(partnerPerformanceStatisticsStore.pagination.from),
            to:    n(partnerPerformanceStatisticsStore.pagination.to),
            total: n(partnerPerformanceStatisticsStore.pagination.total),
        },
        Number(partnerPerformanceStatisticsStore.pagination.total),
    )
})

const firstPage = computed(() => {
    return (partnerPerformanceStatisticsStore.filter.page - 1) * partnerPerformanceStatisticsStore.pagination.perPage
})

const showPaginator = computed(() => {
    return !!partners.value.length && partnerPerformanceStatisticsStore.isShowPagination
})

function onPageChange({ page }: { page: number }) {
    if (partnerPerformanceStatisticsStore.isLoading) return

    partnerPerformanceStatisticsStore.setPage(page + 1)
    refreshPartners()
}

onMounted(async () => {
    partnerPerformanceStatisticsStore.setIsLoading(true)

    const [
        partnerPerformanceData,
    ] = await Promise.all([
        statisticsAPI.getPartnerPerformanceList(partnerPerformanceStatisticsStore.filter),
    ])

    if (partnerPerformanceData instanceof HttpError) {
        notify.error()
        return
    }

    partners.value = partnerPerformanceData.list

    partnerPerformanceStatisticsStore.setPagination(partnerPerformanceData.page)
    partnerPerformanceStatisticsStore.setIsLoading(false)
})

async function refreshPartners() {
    partnerPerformanceStatisticsStore.setIsLoading(true)

    const partnersData = await statisticsAPI.getPartnerPerformanceList(partnerPerformanceStatisticsStore.filter)

    if (partnersData instanceof HttpError) {
        notify.error()
        partnerPerformanceStatisticsStore.setIsLoading(false)
        return
    }

    partners.value = partnersData.list
    partnerPerformanceStatisticsStore.setPagination(partnersData.page)
    partnerPerformanceStatisticsStore.setIsLoading(false)
}

function onChangeFilter() {
    if (!partnerPerformanceStatisticsStore.isChanged) return

    partnerPerformanceStatisticsStore.resetPage()
    partnerPerformanceStatisticsStore.commitFilter()

    refreshPartners()
}

async function onExportXLS() {
    isExporting.value = true

    try {
        const partnersData = await statisticsAPI.partnerPerformanceExportData(partnerPerformanceStatisticsStore.filter)

        if (partnersData instanceof HttpError) {
            notify.error()
            return
        }

        await exportXLS(partnersData)
    } finally {
        isExporting.value = false
    }
}

const filterDate = computed({
    get: () => formatStringDateToJSDate(partnerPerformanceStatisticsStore.filter.filters.date),
    set: (value) => {
        partnerPerformanceStatisticsStore.filter.filters.date = formatJSDateToStartDate(value)
    },
})

const filterState = computed({
    get: () => disabledToStatus(partnerPerformanceStatisticsStore.filter.filters.disabled),
    set: (val) => partnerPerformanceStatisticsStore.filter.filters.disabled = statusToDisabled(val),
})

const filterTariff = computed({
    get: () => partnerPerformanceStatisticsStore.filter.filters.tariff,
    set: (val) => partnerPerformanceStatisticsStore.filter.filters.tariff = val,
})

function onSort(event: DataTableSortEvent) {
    if (partnerPerformanceStatisticsStore.isLoading || !event.sortField) return

    const field = event.sortField as string
    const isNewField = field !== partnerPerformanceStatisticsStore.filter.sortBy

    const DESC_FIRST_FIELDS = [
        "income_total",
        "income_goods",
        "income_services",
        "income_average",
        "income_average_services",
        "fullness_percent",
    ]

    const order = (isNewField && DESC_FIRST_FIELDS.includes(field)) || event.sortOrder === -1
        ? "desc"
        : "asc"

    partnerPerformanceStatisticsStore.filter.sortBy = field
    partnerPerformanceStatisticsStore.filter.sortOrder = order

    onChangeFilter()
}
</script>

<template>
    <div class="partner-performance-statistics-view">
        <b-toolbar no-paddings>
            <b-toolbar-item header="Период">
                <b-date-picker
                    v-model="filterDate"
                    :placeholder="t('mc.common.placeholder.period')"
                    date-format="MM yy"
                    :min-date="minDate"
                    :max-date="maxDate"
                    view="month"
                    :disabled="partnerPerformanceStatisticsStore.isLoading"
                    class="filter-period"
                    @date-select="onChangeFilter"
                />
            </b-toolbar-item>

            <b-toolbar-item header="Статус">
                <b-select
                    v-model="filterState"
                    :options="controlOptions"
                    :disabled="partnerPerformanceStatisticsStore.isLoading"
                    option-label="name"
                    option-value="id"
                    show-clear
                    placeholder="Выберите статус"
                    class="filter-state"
                    @change="onChangeFilter"
                />
            </b-toolbar-item>

            <b-toolbar-item header="Тариф">
                <b-select
                    v-model="filterTariff"
                    :options="partnerTariffOptions"
                    :disabled="partnerPerformanceStatisticsStore.isLoading"
                    option-label="name"
                    option-value="id"
                    show-clear
                    placeholder="Выберите тариф"
                    class="filter-tariff"
                    @change="onChangeFilter"
                />
            </b-toolbar-item>

            <template #right-side>
                <b-toolbar-item>
                    <b-export
                        :types="{ xls: true }"
                        :disabled="{ xls: partnerPerformanceStatisticsStore.isLoading || isExporting }"
                        :loading="{ xls: isExporting }"
                        @export-xls="onExportXLS"
                    />
                </b-toolbar-item>

                <b-toolbar-item>
                    <b-input-search
                        v-model="partnerPerformanceStatisticsStore.filter.search"
                        :disabled="partnerPerformanceStatisticsStore.isLoading"
                        placeholder="Найти филиал"
                        class="search"
                        @change="onChangeFilter"
                    />
                </b-toolbar-item>
            </template>
        </b-toolbar>

        <div class="table-wrapper">
            <list-loading-state v-if="partnerPerformanceStatisticsStore.isLoading" />

            <b-empty-result
                v-else-if="!partnerPerformanceStatisticsStore.isLoading && !partners.length"
                title="Нет филиалов"
            />

            <prime-data-table
                v-else
                :value="partners"
                :rows="partnerPerformanceStatisticsStore.pagination.perPage"
                :total-records="partnerPerformanceStatisticsStore.pagination.total"
                :first="firstPage"
                :paginator="showPaginator"
                :sort-field="partnerPerformanceStatisticsStore.filter.sortBy"
                :sort-order="partnerPerformanceStatisticsStore.sortOrder"
                class="table"
                data-key="id"
                lazy
                @page="onPageChange"
                @sort="onSort"
            >
                <template #paginatorstart>
                    {{ paginationInfo }}
                </template>

                <prime-column
                    header="#"
                    field="row_number"
                    class="table-row-number"
                >
                    <template #body="{ data }">
                        <b-table-text :text="data?.row_number" />
                    </template>
                </prime-column>

                <prime-column
                    header="Филиал"
                    field="name"
                    sortable
                    class="table-name"
                >
                    <template #body="{ data }">
                        <b-table-text :text="data?.name" />
                    </template>
                </prime-column>

                <prime-column
                    header="Валовая выручка"
                    field="income_total"
                    sortable
                    class="table-income-total"
                >
                    <template #body="{ data }">
                        <b-table-text :text="formatNumber(data?.income_total)" />
                    </template>
                </prime-column>

                <prime-column
                    header="Средний чек"
                    field="income_average"
                    sortable
                    class="table-income-average"
                >
                    <template #body="{ data }">
                        <b-table-text :text="formatNumber(data?.income_average)" />
                    </template>
                </prime-column>

                <prime-column
                    header="Средний чек услуг"
                    field="income_average_services"
                    sortable
                    class="table-income-average-services"
                >
                    <template #body="{ data }">
                        <b-table-text :text="formatNumber(data?.income_average_services)" />
                    </template>
                </prime-column>

                <prime-column
                    header="Услуги"
                    field="income_services"
                    sortable
                    class="table-income-services"
                >
                    <template #body="{ data }">
                        <b-table-text :text="formatNumber(data?.income_services)" />
                    </template>
                </prime-column>

                <prime-column
                    header="Продажи"
                    field="income_goods"
                    sortable
                    class="table-income-goods"
                >
                    <template #body="{ data }">
                        <b-table-text :text="formatNumber(data?.income_goods)" />
                    </template>
                </prime-column>

                <prime-column
                    header="Возвращаемость"
                    field="retention_percent"
                    sortable
                    class="table-retention-percent"
                >
                    <template #body="{ data }">
                        <b-table-text :text="formatPercent(data?.retention_percent)" />
                    </template>
                </prime-column>
            </prime-data-table>
        </div>
    </div>
</template>

<style scoped lang="scss">
.partner-performance-statistics-view {
    @include list-view;

    padding-top: $indent-x2;

    .table-wrapper {
        margin-top: $indent-x2;
    }

    :deep(.p-datatable) {
        @include table;

        .table {
            &-name {
                @include col-fixed(300px);
            }

            &-row-number {
                @include col-fixed(60px);
            }
        }
    }

    .filter {
        &-period,
        &-state,
        &-tariff {
            @include col-width(250px);
        }

    }

    .search {
        @include col-width(210px);
    }
}
</style>
