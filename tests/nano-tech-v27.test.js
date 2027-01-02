const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const root = path.join(__dirname, '..');
const xml = fs.readFileSync(path.join(root, 'xml', 'nano_tech_v27.xml'), 'utf8');

test('Nano Tech v27 is listed in both bot catalogs', () => {
    const matchesNanoTech = entry => entry.name === 'Nano Tech v27' && entry.file === 'nano_tech_v27.xml';
    assert.ok(JSON.parse(fs.readFileSync(path.join(root, 'xml', 'bots.json'), 'utf8')).some(matchesNanoTech));
    assert.ok(JSON.parse(fs.readFileSync(path.join(root, 'xml', 'localhost', 'bots.json'), 'utf8')).some(matchesNanoTech));
});

test('Nano Tech v27 has a mirrored Blockly template with unique IDs', () => {
    assert.equal(fs.readFileSync(path.join(root, 'xml', 'localhost', 'nano_tech_v27.xml'), 'utf8'), xml);
    const ids = [...xml.matchAll(/<(?:block|shadow)\b[^>]*\bid="([^"]+)"/g)].map(match => match[1]);
    assert.ok(ids.length > 0);
    assert.equal(new Set(ids).size, ids.length);
});

test('Nano Tech v27 combines digit-streak entries and Magic Recovery risk controls', () => {
    assert.match(xml, /<field name="MARKET_LIST">synthetic_index<\/field>/);
    assert.match(xml, /<field name="SYMBOL_LIST">1HZ10V<\/field>/);
    assert.match(xml, /<block type="tick_analysis"/);
    assert.match(xml, /<block type="last_digit"/);
    assert.match(xml, /id="nano_required_streak">[\s\S]*?<field name="NUM">2<\/field>/);
    assert.match(xml, /id="nano_digit_limit">[\s\S]*?<field name="NUM">5<\/field>/);
    assert.match(xml, /id="nano_num_mult">[\s\S]*?<field name="NUM">3\.4<\/field>/);
    assert.match(xml, /<block type="total_profit"/);
    assert.match(xml, /<block type="trade_again"/);
    assert.match(xml, /<field name="NUM">10<\/field>/);
    assert.match(xml, /<field name="NUM">50<\/field>/);
});
