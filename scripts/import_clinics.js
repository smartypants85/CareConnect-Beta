/*
 * Rebuilds src/data/clinics.json.
 *
 *   curl -o sites.csv https://data.hrsa.gov/DataDownload/DD_Files/Health_Center_Service_Delivery_and_LookAlike_Sites.csv
 *   node scripts/import_clinics.js sites.csv
 *
 * HRSA's file gives each site's address, phone, and position. Websites, languages, insurance, and services
 * come from scripts/clinic_organizations.json, which is researched by hand. Clinics that are not
 * HRSA health centers go in scripts/clinic_extras.json.
 */
const fs = require('fs')
const path = require('path')

const organizations = require('./clinic_organizations.json')
const extras = require('./clinic_extras.json')

const MIN_HOURS_PER_WEEK = 20
// Children's dentists are left out because the app doesn't ask whether dental care is for a child.
// Offices, mobile units, senior day programs, shelters, and specialists that a new patient can't simply book.
const SKIP = /admin|mobile|senior|pardee|homeless|shelter|rescue mission|opportunity house|hospitality house|salvation army|helping ministries|roof above|safelight|may's care|oak city cares|beacon point|orthopedics|diabetology|specialty care|medical specialist|pediatric dentistry|TAPM dental/i
const SERVICE_WORDS = [
    ['dental', /dental|dentistry/i],
    ['mental', /behavioral|psychiatry|meridian|- BH$/i],
    ['children', /pediatric/i],
    ['women', /wom[ae]n|ob\/?gyn/i],
    ['pharmacy', /pharmacy/i],
]

function parseCsv(text) {
    const rows = [[]]
    let field = ''
    let quoted = false
    for (let i = 0; i < text.length; i++) {
        const ch = text[i]
        if (quoted) {
            if (ch !== '"') field += ch
            else if (text[i + 1] === '"') field += text[++i]
            else quoted = false
        } else if (ch === '"') quoted = true
        else if (ch === ',' || ch === '\n') {
            rows[rows.length - 1].push(field.replace(/\r$/, ''))
            field = ''
            if (ch === '\n') rows.push([])
        } else field += ch
    }
    const [header, ...body] = rows
    return body.filter((r) => r.length > 1).map((r) => Object.fromEntries(header.map((h, i) => [h, r[i]])))
}

/** What the site's own name says it does. A general name means primary care. */
function servicesFromName(name) {
    const found = SERVICE_WORDS.filter(([, words]) => words.test(name)).map(([service]) => service)
    if (!found.length || /family medicine|primary care|and dental$/i.test(name)) found.unshift('primary')
    return found
}

const SMALL_WORDS = /^(at|of|and|the)$/i
const titleCase = (s) =>
    s.replace(/[A-Za-z][A-Za-z']*/g, (w) =>
        SMALL_WORDS.test(w) ? w.toLowerCase() : (w.length > 3 || w === 'NEW') && w !== 'HRMC' && w === w.toUpperCase() ? w[0] + w.slice(1).toLowerCase() : w)

/** The site's name without the organization's name, or its city when nothing else is left. */
function siteLabel(row, org) {
    let name = row['Site Name']
        .trim()
        .replace(/\s+/g, ' ')
        .replace(/^new construction - | - new construction$|new (?=lumberton)/gi, '')
        .replace(/ \(.*\)$/, '')
        .replace(/,? inc\.?(?= |$)/i, '')
        .replace(/\bCommm?unity\b/i, 'Community')
        .replace(/\bPrimay\b/, 'Primary')
        .replace(/\bCTR\b/, 'Center')
        .replace(/\bCHC\b/, 'Community Health Center')
    const strip = (prefix) => {
        if (name.toLowerCase().startsWith(prefix.toLowerCase())) name = name.slice(prefix.length)
    }
    for (const prefix of [org.name, ...(org.aliases ?? [])]) strip(prefix)
    name = name.replace(/^(\d )?[\s\-–@,]*((at|of) )?[\s\-–@]*/i, '').trim()
    return name ? titleCase(name) : row['Site City']
}

const today = new Date().toISOString().slice(0, 10)
const seen = new Set()
const unknown = new Set()
const clinics = []

for (const row of parseCsv(fs.readFileSync(process.argv[2], 'utf8').replace(/^\uFEFF/, ''))) {
    if (row['Site State Abbreviation'] !== 'NC' || row['Site Status Description'] !== 'Active') continue
    if (row['Health Center Location Type Description'] !== 'Permanent') continue
    if (/school/i.test(row['Health Center Service Delivery Site Location Setting Description'])) continue
    if (Number(row['Operating Hours per Week']) < MIN_HOURS_PER_WEEK || SKIP.test(row['Site Name'])) continue
    // The state farmworker program lists other organizations' sites.
    if (/DEPARTMENT OF HEALTH & HUMAN SERVICES/.test(row['Health Center Name'])) continue
    const org = organizations[row['Health Center Name']]
    if (!org) {
        unknown.add(row['Health Center Name'])
        continue
    }
    const address = row['Site Address'].trim().replace(/\s+/g, ' ')
    const phone = row['Site Telephone Number'].replace(/x.*$/, '').replace(/\D/g, '')
    const services = org.siteServices?.[address] ?? servicesFromName(siteLabel(row, org))
    const key = `${org.name}|${address}|${services}`
    if (!address || phone.length !== 10 || seen.has(key)) continue
    seen.add(key)
    const label = org.siteNames?.[address] ?? siteLabel(row, org)
    clinics.push({
        id: row['BPHC Assigned Number'].toLowerCase(),
        name: `${org.name} – ${label}`,
        address,
        city: row['Site City'],
        state: 'NC',
        zip: row['Site Postal Code'].slice(0, 5),
        lat: Number(Number(row['Geocoding Artifact Address Primary Y Coordinate']).toFixed(4)),
        lng: Number(Number(row['Geocoding Artifact Address Primary X Coordinate']).toFixed(4)),
        phone,
        website: org.website,
        bookingUrl: org.bookingUrl,
        services,
        // A dental or pharmacy site doesn't share the organization's other services.
        orgServices: services.includes('primary') ? org.services.filter((s) => !services.includes(s)) : [],
        languages: { ...org.languages, ...org.siteLanguages?.[address] },
        insurance: org.insurance,
        federallyFunded: true,
        source: org.source,
        checked: today,
    })
}

const count = {}
for (const c of clinics) count[c.name] = (count[c.name] ?? 0) + 1
for (const c of clinics) if (count[c.name] > 1) c.name += `, ${c.address}`

clinics.push(...extras)
clinics.sort((a, b) => a.id.localeCompare(b.id))
fs.writeFileSync(path.join(__dirname, '..', 'src', 'data', 'clinics.json'), `[\n${clinics.map((c) => JSON.stringify(c)).join(',\n')}\n]\n`)
console.log(`Wrote ${clinics.length} clinics.`)
if (unknown.size) console.log('Not in clinic_organizations.json, skipped:', [...unknown])
