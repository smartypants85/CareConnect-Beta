export type Provider = {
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
