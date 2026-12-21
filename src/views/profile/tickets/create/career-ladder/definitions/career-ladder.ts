import type { Ticket } from "@v/profile/tickets/edit/definitions/ticket"

export interface TicketAttributes {
    name:       string
    phone:      string
    experience: string
    statistics: string
}

export interface TicketCareerLadder extends Ticket {
    attributes: TicketAttributes
}

