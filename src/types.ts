export type Provider = {
    id?: string
    facility?: string
    address?: string
    acceptsMedicare?: boolean
    distanceMiles?: number
    name: string
    specialty: string
    conditions: string[]
    city: string
    state: string
    zip: string
    phone?: string
}

export type Filters = {
    query?: string
    location?: string
    customConditions?: string[]
}
