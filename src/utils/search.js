function filterProviders(providers, filters) {
    const q = (filters.query || '').trim()
    const loc = (filters.location || '').trim().toLowerCase()
    var custom = (filters.customConditions || []).map(function (c) { return (c || '').trim().toLowerCase() }).filter(Boolean)

    // filter by location first
    var byLoc = providers
    if (loc !== '') {
        byLoc = providers.filter(function (p) { return [p.city, p.state, p.zip].join(' ').toLowerCase().includes(loc) })
    }

    if (q === '') {
        if (custom.length === 0) return byLoc
        return byLoc.filter(function (p) {
            var conds = (p.conditions || []).map(function (s) { return s.toLowerCase() })
            return custom.every(function (c) { return conds.indexOf(c) !== -1 })
        })
    }

    // use fuse if available
    var Fuse
    try { Fuse = require('fuse.js') } catch (e) { Fuse = null }

    if (Fuse) {
        var fuse = new Fuse(byLoc, { keys: ['name', 'specialty', 'conditions'], threshold: 0.4, ignoreLocation: true })
        var res = fuse.search(q).map(function (r) { return r.item })
        if (custom.length === 0) return res
        return res.filter(function (p) {
            var conds = (p.conditions || []).map(function (s) { return s.toLowerCase() })
            return custom.every(function (c) { return conds.indexOf(c) !== -1 })
        })
    }

    // fallback: token match
    var tokens = q === '' ? [] : q.split(/\s+/).filter(Boolean)
    return byLoc.filter(function (p) {
        var hay = [p.name, p.specialty].concat(p.conditions || []).join(' ').toLowerCase()
        var okQ = tokens.length === 0 || tokens.every(function (tok) { return hay.includes(tok) })
        if (!okQ) return false
        if (custom.length === 0) return true
        var conds = (p.conditions || []).map(function (s) { return s.toLowerCase() })
        return custom.every(function (c) { return conds.indexOf(c) !== -1 })
    })
}

module.exports = { filterProviders }
