// Базовый интерфейс, наследуется экземплярами заявлений
export interface Ticket {
    title:         string
    type:          TicketType
    partner_id:    number | null
    department_id: number | null
    message:       string
    files:         File[]
}

export enum TicketType {
    General = "general",
    Blacklist = "blacklist",
    Certificate = "certificate",
    Design = "design",
    Specialist = "specialist",
    Flagman = "flagman",
    Administrator = "administrator",
    Opening = "opening",
    Makeup = "makeup",
    Podiatrist = "podiatrist",
    CareerLadder = "careerLadder",
    Refund = "refund",
}

export enum TicketState {
    New = "new",
    InProgress = "in_progress",
    Waiting = "waiting",
    Success = "success",
    Closed = "closed",
    Cancel = "cancel",
}


export enum TicketMessageType {
    Message = "message",
    Event = "event",
}

interface TicketPartner {
    id:   number
    name: string
}

interface TicketUser {
    login: string
    name:  string
}

export interface TicketFile {
    id:    number
    title: string
    name:  string
    ext:   string
    path:  string
}

export interface TicketMessage {
    id:         number
    type:       TicketMessageType.Message
    text:       string
    created_at: string
    user:       TicketUser
    files:      TicketFile[]
}

export interface TicketChangeField {
    old: string | number
    new: string | number
}

export interface TicketEvent {
    id:         number
    type:       TicketMessageType.Event
    changes:    Record<string, TicketChangeField>
    created_at: string
    user:       TicketUser
}

export type TicketTimeline = Array<TicketMessage | TicketEvent>

export interface TicketDetails {
    title:         string
    type:          TicketType
    department_id: number | null
    partner:       TicketPartner | null
    user:          TicketUser | null
    state:         TicketState
    is_external?:  boolean
    attributes?:   Record<string, string>
    timeline:      TicketTimeline
}

export interface TicketResponse {
    data: TicketDetails
}

export enum AttributeDisplayType {
    Text = "text",
    Link = "link",
    Phone = "phone",
    Date = "Date",
    DateTime = "DateTime",
}

export interface FieldConfig {
    key:          string
    displayType?: AttributeDisplayType
}

export interface Attribute {
    key:         string
    label:       string
    value:       string
    text:        string // Записываем дол. информацию
    displayType: AttributeDisplayType
}
