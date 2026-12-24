const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const src = path.join(root, 'src');

function walk(dir) {
    let files = [];
    for (const name of fs.readdirSync(dir)) {
        const full = path.join(dir, name);
        const stat = fs.statSync(full);
        if (stat.isDirectory()) files = files.concat(walk(full));
        else if (/\.(ts|tsx|js|jsx)$/.test(name)) files.push(full);
    }
    return files;
}

function extractKeysFromFile(file) {
    const content = fs.readFileSync(file, 'utf8');
    const re = /\bt\(\s*(?:"([^"]+)"|'([^']+)'|`([^`]+)`)/g;
    const re2 = /\bi18n\.t\(\s*(?:"([^"]+)"|'([^']+)')/g;
    const keys = new Set();
    let m;
    while ((m = re.exec(content))) {
        const key = m[1] || m[2] || m[3];
        if (key) keys.add(key);
    }
    while ((m = re2.exec(content))) {
        const key = m[1] || m[2];
        if (key) keys.add(key);
    }
    return [...keys];
}

const files = walk(src);
const allKeys = new Set();
for (const f of files) {
    const keys = extractKeysFromFile(f);
    keys.forEach(k => allKeys.add(k));
}

const enPath = path.join(src, 'app', 'locales', 'en.json');
let en = {};
let enKeys = [];
try {
    en = JSON.parse(fs.readFileSync(enPath, 'utf8'));
    enKeys = Object.keys(en || {});
    // If languageNames is an object, add dotted variants (languageNames.en) so template lookups
    // like `languageNames.${langCode}` are considered covered.
    if (en && en.languageNames && typeof en.languageNames === 'object') {
        Object.keys(en.languageNames).forEach(code => {
            enKeys.push(`languageNames.${code}`);
        });
    }
} catch (e) {
    console.error('Could not read en.json', e.message);
    process.exit(2);
}

const missingInEn = [...allKeys].filter(k => {
    if (enKeys.includes(k)) return false;
    // Treat any languageNames.* dynamic lookup as covered if languageNames exists in en.json
    if (/^languageNames\./.test(k) && en && en.languageNames && typeof en.languageNames === 'object') return false;
    return true;
}).sort();

// Report top-level en keys that don't seem used. Consider a top-level key used if any discovered key
// is that key or a dotted subkey (e.g. languageNames.en).
const topEnKeys = Object.keys(en || {});
const extraInEn = topEnKeys.filter(k => ![...allKeys].some(a => a === k || a.startsWith(`${k}.`))).sort();

console.log(JSON.stringify({ allKeys: [...allKeys].sort(), missingInEn, extraInEn }, null, 2));
