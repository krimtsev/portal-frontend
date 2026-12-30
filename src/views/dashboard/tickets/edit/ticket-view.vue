<script setup lang="ts">
import { computed, nextTick, onMounted, ref, useTemplateRef } from "vue"
import { useI18n } from "vue-i18n"
import { useRoute, useRouter } from "vue-router"
import { useDepartmentStore } from "@s/department/department"
import { useNotify } from "@/composables/notify/use-notify"
import { useVeeForm } from "@/composables/vee-validate/use-validation"
import { dashboardPaths } from "@r/dashboard/path"
import { DashboardRouteName } from "@r/dashboard/route-names"
import { HttpError } from "@/api"
import * as partnersAPI from "@/api/modules/dashboard/partners/partners"
import * as ticketsAPI from "@/api/modules/dashboard/tickets/tickets"
import * as ticketAPI from "@/api/modules/dashboard/tickets/tickets"
import ChatContainer from "@c/chat/chat-container.vue"
import ChatFiles from "@c/chat/chat-files.vue"
import ChatMessage from "@c/chat/chat-message.vue"
import {
    type ChatMessageFile,
    ChatMessageType,
} from "@c/chat/definitions/chat-message"
import BButtonCopy from "@c/common/b-button/b-button-copy.vue"
import BForm from "@c/common/b-form/b-form.vue"
import BFormCard from "@c/common/b-form/b-form-card.vue"
import BFormItem from "@c/common/b-form/b-form-item.vue"
import BInputText from "@c/common/b-input/b-input-text.vue"
import BLink from "@c/common/b-link/b-link.vue"
import BTelnumLink from "@c/common/b-link/b-telnum-link.vue"
import BSelect from "@c/common/b-select/b-select.vue"
import BTextarea from "@c/common/b-textarea/b-textarea.vue"
import BFileUpload from "@c/common/b-upload-file/b-file-upload.vue"
import type { PartnerOptionItem } from "@v/dashboard/partners/company/list/definitions/partners"
import type { TicketStateData } from "@v/dashboard/tickets/edit/definitions/ticket"
import { TicketSchema } from "@v/dashboard/tickets/edit/schemas/ticket.schema"
import {
    AttributeDisplayType,
    type TicketDetails,
    type TicketMessage,
    TicketMessageType,
    TicketState,
    TicketType,
} from "@v/profile/tickets/edit/definitions/ticket"
import {
    formatChanges,
    hasTimelineMessage,
    normalizeAttributes,
} from "@v/profile/tickets/edit/utils/ticket"
import { ticketStateList } from "@v/profile/tickets/list/utils/ticket"
import { downloadExternalFile } from "@/lib/files"
import { maxMessageLength } from "@/constants/messages"

const notify = useNotify()
const route = useRoute()
const router = useRouter()
const { t } = useI18n()

const departmentStore = useDepartmentStore()

function defaultState(): TicketStateData {
    return {
        title:         "",
        type:          TicketType.General,
        partner_id:    null,
        department_id: null,
        message:       "",
        files:         [],
        state:         TicketState.New,
    }
}

const ticketDetails = ref<TicketDetails>({
    title:         "",
    type:          TicketType.General,
    department_id: null,
    partner:       null,
    user:          null,
    state:         TicketState.New,
    attributes:    {},
    timeline:      [],
})

const isFirstLoading = ref(true)
const isLoading = ref(false)
const isLoadingFile = ref(false)

const ticketStateOptions = ticketStateList()
const partnersList = ref<PartnerOptionItem[]>([])

const ticketId = computed(() => route.params.id as string)

const {
    errors,
    resetForm,
    handleSubmit,
    defineLazyField,
    meta,
    setErrors,
} = useVeeForm<TicketStateData>({
    validationSchema: TicketSchema,
    initialValues:    defaultState(),
})

const [titleModel] = defineLazyField("title")
const [partnerIdModel] = defineLazyField("partner_id")
const [departmentIdModel] = defineLazyField("department_id")
const [stateModel] = defineLazyField("state")
const [messageModel] = defineLazyField("message")
const [filesModel] = defineLazyField("files")

const chatRef = useTemplateRef<{ scrollToBottom: () => void }>("chatRef")

onMounted(async () => {
    isFirstLoading.value = true

    const id = route.params.id as string

    const [
        ticketData,
        partnersData,
    ] = await Promise.all([
        ticketsAPI.get(id),
        partnersAPI.options(),
    ])

    if (
        ticketData instanceof HttpError ||
        partnersData instanceof HttpError
    ) {
        notify.error()
        await router.push({ name: DashboardRouteName.DashboardTickets })
        return
    }

    partnersList.value = partnersData.list

    ticketDetails.value = ticketData.data

    resetForm({
        values: {
            title:         ticketDetails.value.title,
            partner_id:    ticketDetails.value.partner?.id || null,
            department_id: ticketDetails.value.department_id || null,
            type:          ticketDetails.value.type || TicketType.General,
            state:         ticketDetails.value.state,
            message:       "",
            files:         [],
        },
    })

    isFirstLoading.value = false
})

const attributes = computed(() => normalizeAttributes(ticketDetails.value))

function getChatMessageType(item: TicketMessage) {
    return ticketDetails.value.user?.login === item.user.login
        ? ChatMessageType.Sent
        : ChatMessageType.Received
}

function getChatAuthor(item: TicketMessage) {
    if (item.user.login) return item.user

    // Заявка из внешнего сервиса: автора нет, подписываем именем клиента
    const name = ticketDetails.value.attributes?.name ?? ""
    return { name, login: name }
}

const hasMessages = computed(() => {
    return hasTimelineMessage(ticketDetails.value.timeline)
})

async function download(item: ChatMessageFile) {
    if (isLoadingFile.value) return

    isLoadingFile.value = true

    try {
        const data = await ticketAPI.download(ticketId.value, item.name)

        if (data instanceof HttpError) {
            notify.error()
            return
        }

        const { title, ext } = item
        downloadExternalFile(data, `${title}.${ext}`)
    } finally {
        isLoadingFile.value = false
    }
}

const onSave = handleSubmit(async (formValues) => {
    if (!meta.value.dirty) {
        notify.success(t("mc.notify.success"))
        await router.push({ name: DashboardRouteName.DashboardTickets })
        return
    }

    isLoading.value = true

    const ticketResponse = await ticketAPI.update(
        ticketId.value,
        formValues,
    )

    isLoading.value = false

    if (ticketResponse instanceof HttpError) {
        if (ticketResponse?.errors) setErrors(ticketResponse.errors)
        notify.error()
        return
    }

    ticketDetails.value = ticketResponse.data

    filesModel.value = []
    messageModel.value = ""

    await nextTick(() => chatRef.value?.scrollToBottom())
})

const copyText = computed(() => {
    if (!attributes.value.length) return ""

    const lines: string[] = []

    if (titleModel.value) {
        lines.push(`Тема запроса: ${titleModel.value}`)
    }

    if (partnerIdModel.value) {
        const currentPartner = partnersList.value.find(p => p.id === partnerIdModel.value)
        if (currentPartner) {
            lines.push(`Филиал: ${currentPartner.name}`)
        }
    }

    attributes.value.forEach(attr => {
        lines.push(`${attr.label}: ${attr.value}`)
    })

    return lines.join("\n\n")
})
</script>

<template>
    <b-form
        title="Редактирование заявки"
        :path-back="dashboardPaths.DashboardTickets"
        :is-loading="isLoading"
        :is-first-loading="isFirstLoading"
        class="ticket-view"
        @save="onSave"
    >
        <template #header-right>
            <b-button-copy
                v-if="ticketDetails?.attributes"
                :text="copyText"
                only-icon
                class="mr-x2"
            />
        </template>

        <b-form-card title="Основные данные">
            <b-form-item
                label="Тема запроса"
                required
            >
                <b-input-text
                    v-model="titleModel"
                    :disabled="isLoading"
                    :error="errors['title']"
                />
            </b-form-item>

            <b-form-item
                v-if="!ticketDetails.is_external"
                label="Филиал"
                required
            >
                <b-select
                    v-model="partnerIdModel"
                    :options="partnersList"
                    :disabled="isLoading"
                    :error="errors['partner_id']"
                    filter
                    option-label="name"
                    option-value="id"
                    :placeholder="t('mc.common.placeholder.partner')"
                />
            </b-form-item>

            <b-form-item
                label="Отдел"
                required
            >
                <b-select
                    v-model="departmentIdModel"
                    :options="departmentStore.options"
                    :disabled="isLoading"
                    :error="errors['department_id']"
                    filter
                    option-label="title"
                    option-value="id"
                    placeholder="Выберите отдел"
                />
            </b-form-item>

            <b-form-item
                label="Статус"
                required
            >
                <b-select
                    v-model="stateModel"
                    :options="ticketStateOptions"
                    :disabled="isLoading"
                    :error="errors['state']"
                    filter
                    option-label="title"
                    option-value="id"
                    placeholder="Выберите статус"
                />
            </b-form-item>
        </b-form-card>

        <b-form-card
            v-if="ticketDetails?.attributes"
            title="Дополнительная информация"
        >
            <b-form-item
                v-for="attribute in attributes"
                :key="attribute.key"
                :label="attribute.label"
                class="label-align-top short-gap"
            >
                <b-link
                    v-if="attribute.displayType === AttributeDisplayType.Link"
                    :href="attribute.value"
                    :label="attribute.text"
                />
                <b-telnum-link
                    v-else-if="attribute.displayType === AttributeDisplayType.Phone"
                    :value="attribute.value"
                />
                <span
                    v-else
                    class="attribute-text"
                >
                    {{ attribute.value }}
                </span>
            </b-form-item>
        </b-form-card>

        <b-form-card>
            <b-form-item label="Чат">
                <chat-container
                    v-if="ticketDetails.timeline.length"
                    ref="chatRef"
                    :empty="!hasMessages"
                    class="chat"
                >
                    <div
                        v-for="item in ticketDetails.timeline"
                        :key="item.id"
                    >
                        <template v-if="item.type === TicketMessageType.Message && (item.text || item.files.length)">
                            <chat-message
                                :type="getChatMessageType(item)"
                                v-bind="getChatAuthor(item)"
                                :text="item.text"
                                :stamp="item.created_at"
                            >
                                <template
                                    v-if="item.files.length"
                                    #files
                                >
                                    <chat-files
                                        :items="item.files"
                                        @click="download"
                                    />
                                </template>
                            </chat-message>
                        </template>

                        <template v-else-if="item.type === TicketMessageType.Event">
                            <chat-message
                                avatar="avatars/system.png"
                                :type="ChatMessageType.System"
                                :name="t('mc.partner.assistant')"
                                :text="formatChanges(item)"
                                :stamp="item.created_at"
                            />
                        </template>
                    </div>
                </chat-container>
            </b-form-item>

            <b-form-item
                label="Сообщение"
                required
            >
                <b-textarea
                    v-model="messageModel"
                    :disabled="isLoading"
                    :error="errors['message']"
                    :maxlength="maxMessageLength"
                    class="message"
                    placeholder="Введите сообщение"
                />
            </b-form-item>

            <b-form-item label="Загрузить файл">
                <b-file-upload
                    v-model="filesModel"
                    :disabled="isLoading"
                    :error="errors['files']"
                    :placeholder="t('mc.ticket.general.placeholder.files')"
                    name="files"
                    class="files full-width"
                />
            </b-form-item>
        </b-form-card>
    </b-form>
</template>

<style scoped lang="scss">
.ticket-view {
    .chat,
    .message,
    .files {
        width: 100%;
    }

    .attribute-text {
        white-space: pre-line;
    }
}
</style>
