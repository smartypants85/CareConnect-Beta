const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const localesDir = path.join(root, 'src', 'App', 'locales');

function readJson(p) {
    try {
        return JSON.parse(fs.readFileSync(p, 'utf8'));
    } catch (e) {
        console.error('Failed to read', p, e.message);
        return null;
    }
}

const en = readJson(path.join(localesDir, 'en.json')) || {};
const locales = fs.readdirSync(localesDir).filter(f => f.endsWith('.json') && f !== 'en.json');

const enKeys = new Set(Object.keys(en));

const report = {};
for (const loc of locales) {
    const data = readJson(path.join(localesDir, loc)) || {};
    const missing = [...enKeys].filter(k => !(k in data)).sort();
    report[loc] = { missing, count: missing.length };
}

console.log(JSON.stringify(report, null, 2));
