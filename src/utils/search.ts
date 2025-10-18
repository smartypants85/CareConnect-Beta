import type { Provider, Filters } from '../types'
import Fuse from 'fuse.js'

export function filterProviders(providers: Provider[], filters: Filters) {
    const q = (filters.query || '').trim()
    const loc = (filters.location || '').trim().toLowerCase()
    const custom = (filters.customConditions || []).map(c => c.trim().toLowerCase()).filter(Boolean)

    // First filter by location if provided
    let byLoc = providers
    if (loc !== '') {
        byLoc = providers.filter(p => [p.city, p.state, p.zip].join(' ').toLowerCase().includes(loc))
    }

    if (q === '') {
        if (custom.length === 0) return byLoc
        return byLoc.filter(p => {
            const conds = (p.conditions || []).map(s => s.toLowerCase())
            return custom.every(c => conds.indexOf(c) !== -1)
        })
    }

    const fuse = new Fuse(byLoc, {
        keys: ['name', 'specialty', 'conditions'],
        threshold: 0.4,
        ignoreLocation: true,
    })

    const res = fuse.search(q).map(r => r.item)
    if (custom.length === 0) return res
    return res.filter(p => {
        const conds = (p.conditions || []).map(s => s.toLowerCase())
        return custom.every(c => conds.indexOf(c) !== -1)
    })
}
