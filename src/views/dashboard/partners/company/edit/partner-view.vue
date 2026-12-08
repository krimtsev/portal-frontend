<script setup lang="ts">
import { computed, onMounted, ref } from "vue"
import { useI18n } from "vue-i18n"
import { useRoute, useRouter } from "vue-router"
import { useNotify } from "@/composables/notify/use-notify"
import { useVeeForm } from "@/composables/vee-validate/use-validation"
import { dashboardPaths } from "@r/dashboard/path"
import { DashboardRouteName } from "@r/dashboard/route-names"
import { HttpError } from "@/api"
import * as partnerGroupsAPI from "@/api/modules/dashboard/partners/partner-groups"
import * as partnersAPI from "@/api/modules/dashboard/partners/partners"
import BButtonSecondary from "@c/common/b-button/b-button-secondary.vue"
import BDatePicker from "@c/common/b-date-picker/b-date-picker.vue"
import BForm from "@c/common/b-form/b-form.vue"
import BFormCard from "@c/common/b-form/b-form-card.vue"
import BFormItem from "@c/common/b-form/b-form-item.vue"
import BInputText from "@c/common/b-input/b-input-text.vue"
import BSelect from "@c/common/b-select/b-select.vue"
import BSelectButton from "@c/common/b-select-button/b-select-button.vue"
import DadataPartyDialog from "@c/dadata/dadata-party-dialog.vue"
import type { PartyData } from "@c/dadata/definitions/dadata"
import PartnerTelnums from "@v/dashboard/partners/company/edit/components/partner-telnums.vue"
import type { PartnerData } from "@v/dashboard/partners/company/edit/definitions/partner"
import { PartnerSchema } from "@v/dashboard/partners/company/edit/schemas/partner.schema"
import {
    partnerStateOptions,
    partnerTariffOptions,
} from "@v/dashboard/partners/company/list/utils/partners"
import type { PartnerGroupOptionItem } from "@v/dashboard/partners/groups/list/definitions/partner-groups"
import { formatJSDateToStringDate, formatStringDateToJSDate } from "@/lib/date-helpers"
import { Status } from "@/definitions/status"


const notify = useNotify()
const route = useRoute()
const router = useRouter()
const { t } = useI18n()

function defaultState(): PartnerData {
    return {
        group_id:        null,
        organization:    "",
        inn:             "",
        ogrnip:          "",
        name:            "",
        contract_number: "",
        email:           "",
        yclients_id:     "",
        mango_telnum:    "",
        address:         "",
        tariff:          null,
        start_at:        null,
        opened_at:       null,
        disabled:        true,
        telnums:         [],
    }
}

const isFirstLoading = ref(true)
const isLoading = ref(false)
const partnerGroups = ref<PartnerGroupOptionItem[]>([])
const isDaDataPartyDialogVisible = ref(false)

const partnerId = computed(() => route.params.id as string)
const isNew = computed(() => partnerId.value === "!new")

const {
    errors,
    resetForm,
    handleSubmit,
    defineLazyField,
    meta,
    setErrors,
} = useVeeForm<PartnerData>({
    validationSchema: PartnerSchema,
    initialValues:    defaultState(),
})

const [groupIdModel] = defineLazyField("group_id")
const [organizationModel] = defineLazyField("organization")
const [innModel] = defineLazyField("inn")
const [ogrnipModel] = defineLazyField("ogrnip")
const [nameModel] = defineLazyField("name")
const [contractNumberModel] = defineLazyField("contract_number")
const [emailModel] = defineLazyField("email")
const [yclientsIdModel] = defineLazyField("yclients_id")
const [mangoTelnumModel] = defineLazyField("mango_telnum")
const [addressModel] = defineLazyField("address")
const [tariffModel] = defineLazyField("tariff")
const [startAtModel] = defineLazyField("start_at")
const [openedAtModel] = defineLazyField("opened_at")
const [disabledModel] = defineLazyField("disabled")
const [telnumsModel] = defineLazyField("telnums")

onMounted(async () => {
    isFirstLoading.value = true

    const [
        partnerData,
        partnerGroupsData,
    ] = await Promise.all([
        !isNew.value ? partnersAPI.get(partnerId.value) : null,
        partnerGroupsAPI.options(),
    ])

    if (
        partnerData instanceof HttpError ||
        partnerGroupsData instanceof HttpError
    ) {
        notify.error()
        return
    }

    partnerGroups.value = partnerGroupsData.list

    if (partnerData) {
        const partner = partnerData.data

        resetForm({
            values: {
                group_id:        partner.group_id || null,
                organization:    partner.organization,
                inn:             partner.inn,
                ogrnip:          partner.ogrnip,
                name:            partner.name,
                contract_number: partner.contract_number,
                email:           partner.email,
                yclients_id:     partner.yclients_id,
                mango_telnum:    partner.mango_telnum,
                address:         partner.address,
                tariff:          partner.tariff,
                start_at:        partner.start_at || null,
                opened_at:       partner.opened_at || null,
                disabled:        partner.disabled,
                telnums:         partner.telnums || [],
            },
        })
    }

    isFirstLoading.value = false
})

const onSave = handleSubmit(async (formValues) => {
    if (!isNew.value && !meta.value.dirty) {
        notify.success(t("mc.notify.success"))
        await router.push({ name: DashboardRouteName.DashboardPartners })
        return
    }

    isLoading.value = true

    const [partnerResponse] = await Promise.all([
        isNew.value
            ? partnersAPI.create(partnerId.value, formValues)
            : partnersAPI.update(partnerId.value, formValues),
    ])

    isLoading.value = false

    if (partnerResponse instanceof HttpError) {
        if (partnerResponse?.errors) setErrors(partnerResponse.errors)
        notify.error()
        return
    }

    if (isNew.value) {
        notify.success(t("mc.dashboard.partners.notify.created"))
    } else {
        notify.success(t("mc.notify.success"))
    }

    await router.push({
        name: DashboardRouteName.DashboardPartners,
    })
})

const partnerState = computed({
    get() {
        return disabledModel.value
            ? Status.DISABLED
            : Status.ACTIVE
    },
    set(newValue: Status) {
        disabledModel.value = newValue === Status.DISABLED
    },
})

const openedAt = computed({
    get() {
        return formatStringDateToJSDate(openedAtModel.value)
    },
    set(date: Date | null) {
        openedAtModel.value = formatJSDateToStringDate(date)
    },
})

const startAt = computed({
    get() {
        return formatStringDateToJSDate(startAtModel.value)
    },
    set(date: Date | null) {
        startAtModel.value = formatJSDateToStringDate(date)
    },
})

function onDaDataPartySelect(data: PartyData) {
    if (!organizationModel.value && data.name) {
        organizationModel.value = data.name
    }
    if (!innModel.value && data.inn) {
        innModel.value = data.inn
    }
    if (!ogrnipModel.value && data.ogrn) {
        ogrnipModel.value = data.ogrn
    }
    if (!emailModel.value && data.emails) {
        emailModel.value = data.emails
    }
}
</script>

<template>
    <b-form
        :title="isNew
            ? 'Создание филиала'
            : 'Редактирование филиала'"
        :path-back="dashboardPaths.DashboardPartners"
        :is-loading="isLoading"
        :is-first-loading="isFirstLoading"
        class="partner-view"
        @save="onSave"
    >
        <dadata-party-dialog
            v-model="isDaDataPartyDialogVisible"
            @select="onDaDataPartySelect"
        />

        <template #header-right>
            <b-button-secondary
                v-if="!isFirstLoading"
                label="Поиск компании"
                icon="pi pi-database"
                :disabled="isLoading"
                class="mr-x2"
                @click="isDaDataPartyDialogVisible = true"
            />
        </template>

        <b-form-card title="Основные данные">
            <b-form-item
                label="Название филиала"
                required
            >
                <b-input-text
                    v-model="nameModel"
                    :disabled="isLoading"
                    :error="errors['name']"
                />
            </b-form-item>

            <b-form-item label="Имя партнера">
                <b-input-text
                    v-model="organizationModel"
                    :disabled="isLoading"
                    :error="errors['organization']"
                />
            </b-form-item>

            <b-form-item label="Номер договора">
                <b-input-text
                    v-model="contractNumberModel"
                    :disabled="isLoading"
                    :error="errors['contract_number']"
                    :maxlength="50"
                />
            </b-form-item>

            <b-form-item label="ИНН">
                <b-input-text
                    v-model="innModel"
                    :disabled="isLoading"
                    :error="errors['inn']"
                    :maxlength="12"
                />
            </b-form-item>

            <b-form-item label="ОГРНИП">
                <b-input-text
                    v-model="ogrnipModel"
                    :disabled="isLoading"
                    :error="errors['ogrnip']"
                    :maxlength="15"
                />
            </b-form-item>

            <b-form-item label="Электронная почта">
                <b-input-text
                    v-model="emailModel"
                    :disabled="isLoading"
                    :error="errors['email']"
                />
            </b-form-item>

            <b-form-item label="Адрес организации">
                <b-input-text
                    v-model="addressModel"
                    :disabled="isLoading"
                    :error="errors['address']"
                />
            </b-form-item>

            <b-form-item label="Тариф">
                <b-select
                    v-model="tariffModel"
                    :disabled="isLoading"
                    :options="partnerTariffOptions"
                    :error="errors['tariff']"
                    option-label="name"
                    option-value="id"
                    filter
                    show-clear
                />
            </b-form-item>

            <b-form-item label="Дата подписания">
                <b-date-picker
                    v-model="startAt"
                    :disabled="isLoading"
                    :error="errors['start_at']"
                    show-button-bar
                />
            </b-form-item>

            <b-form-item label="Дата открытия">
                <b-date-picker
                    v-model="openedAt"
                    :disabled="isLoading"
                    :error="errors['opened_at']"
                    show-button-bar
                />
            </b-form-item>

            <b-form-item
                label="Статус"
                class="label-align-center"
            >
                <b-select-button
                    v-model="partnerState"
                    :disabled="isLoading"
                    :options="partnerStateOptions"
                    :error="errors['disabled']"
                    option-label="name"
                    option-value="id"
                    :option-class="{
                        [Status.DISABLED]: 'status-danger',
                    }"
                />
            </b-form-item>

            <b-form-item label="Группа филиалов">
                <b-select
                    v-model="groupIdModel"
                    :disabled="isLoading"
                    :options="partnerGroups"
                    :error="errors['group_id']"
                    option-label="title"
                    option-value="id"
                    filter
                    show-clear
                />
            </b-form-item>
        </b-form-card>

        <b-form-card title="Контакты">
            <b-form-item label="Список контактов">
                <partner-telnums
                    v-model="telnumsModel"
                    :disabled="isLoading"
                />
            </b-form-item>
        </b-form-card>

        <b-form-card title="Интеграции">
            <b-form-item label="Yclients ID">
                <b-input-text
                    v-model="yclientsIdModel"
                    :disabled="isLoading"
                    :error="errors['yclients_id']"
                />
            </b-form-item>

            <b-form-item label="Mango телефон">
                <b-input-text
                    v-model="mangoTelnumModel"
                    :disabled="isLoading"
                    :error="errors['mango_telnum']"
                />
            </b-form-item>
        </b-form-card>
    </b-form>
</template>
