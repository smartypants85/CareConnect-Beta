const assert = require('assert')
const fs = require('fs')
const path = require('path')
const ts = require('typescript')

const source = fs.readFileSync(path.join(__dirname, 'match.ts'), 'utf8')
const mod = { exports: {} }
new Function('module', 'exports', ts.transpileModule(source, { compilerOptions: { module: 'CommonJS', target: 'ES2020' } }).outputText)(mod, mod.exports)
const { matchClinics, WEIGHTS, NEEDS, LANGUAGES, INSURANCES } = mod.exports
const clinics = require('../data/clinics.json')
const zips = require('../data/ncZips.json')

function check(msg, fn) {
    try {
        fn()
        console.log('OK:', msg)
    } catch (e) {
        console.error('FAIL:', msg, '\n', e.message)
        process.exitCode = 1
    }
}

const table = { '00001': [35, -80] }
const perfect = { lat: 35, lng: -80, services: ['primary', 'dental'], orgServices: [], languages: { es: 'staff' }, insurance: ['medicaid'], federallyFunded: false }
const answers = { need: 'dental', language: 'es', insurance: 'medicaid', zip: '00001' }
const best = (a, b) => matchClinics(answers, [b, a], table)[0].clinic.id

check('weights add up to 100 in the requested order', () => {
    assert.equal(WEIGHTS.language + WEIGHTS.insurance + WEIGHTS.need + WEIGHTS.distance, 100)
    assert(WEIGHTS.language > WEIGHTS.insurance && WEIGHTS.insurance > WEIGHTS.need && WEIGHTS.need > WEIGHTS.distance)
})
check('each factor outranks the next', () => {
    const noLanguage = { ...perfect, id: 'noLanguage', languages: {} }
    const noInsurance = { ...perfect, id: 'noInsurance', insurance: [] }
    const noNeed = { ...perfect, id: 'noNeed', services: ['primary'] }
    const farther = { ...perfect, id: 'farther', lat: 35.3 }
    assert.equal(best(noInsurance, noLanguage), 'noInsurance')
    assert.equal(best(noNeed, noInsurance), 'noNeed')
    assert.equal(best(farther, noNeed), 'farther')
})
check('a distant clinic only fills an empty place', () => {
    const near = ['a', 'b', 'c'].map((id) => ({ ...perfect, id, languages: {} }))
    const far = { ...perfect, id: 'far', lat: 38 }
    assert.deepEqual(matchClinics(answers, [far, ...near], table).map((m) => m.clinic.id), ['a', 'b', 'c'])
    assert.deepEqual(matchClinics(answers, [far, near[0], near[1]], table).map((m) => m.clinic.id), ['a', 'b', 'far'])
})
check('a site with only another service is never suggested', () => {
    const pharmacy = { ...perfect, id: 'pharmacy', services: ['pharmacy'] }
    assert.deepEqual(matchClinics(answers, [pharmacy, { ...perfect, id: 'dentist' }], table).map((m) => m.clinic.id), ['dentist'])
})
check('unknown ZIP codes are reported', () => {
    assert.equal(matchClinics({ ...answers, zip: '90210' }, clinics, zips), undefined)
})
check('clinic data is complete', () => {
    assert.equal(new Set(clinics.map((c) => c.id)).size, clinics.length)
    for (const c of clinics) {
        assert.match(c.zip, /^\d{5}$/, c.id)
        assert(c.lat > 33.7 && c.lat < 36.7 && c.lng > -84.4 && c.lng < -75.4, `${c.id} is outside North Carolina`)
        assert.match(c.phone, /^\d{10}$/, c.id)
        for (const url of [c.website, c.source, ...(c.bookingUrl ? [c.bookingUrl] : [])]) assert.match(url, /^https:\/\//, c.id)
        assert(c.services.length && [...c.services, ...c.orgServices].every((s) => NEEDS.includes(s)), c.id)
        assert(c.insurance.every((i) => i !== 'unsure' && INSURANCES.includes(i)), c.id)
        for (const [lang, how] of Object.entries(c.languages)) {
            assert(lang === '*' || LANGUAGES.includes(lang), c.id)
            assert(['staff', 'interpreter', 'written'].includes(how), c.id)
        }
    }
})
check('every ZIP code gets three clinics, at least two within 50 miles', () => {
    for (const zip of Object.keys(zips)) {
        const matches = matchClinics({ ...answers, need: 'primary', zip }, clinics, zips)
        assert.equal(matches.length, 3, zip)
        assert(matches[1].miles <= 50, `${zip} has fewer than two clinics nearby`)
    }
})
check('a Spanish speaker in north Charlotte is sent to Camino first', () => {
    const [first] = matchClinics({ need: 'primary', language: 'es', insurance: 'uninsured', zip: '28262' }, clinics, zips)
    assert.equal(first.clinic.id, 'camino-charlotte')
})
