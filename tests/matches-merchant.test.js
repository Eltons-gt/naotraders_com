const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const xml = fs.readFileSync(path.join(root, 'xml', 'matches_merchant_v2.xml'), 'utf8');
const bundle = fs.readFileSync(path.join(root, 'static', 'js', 'async', '94.351b72d7.js'), 'utf8');

test('Matches_merchant is a regular bot with a mirrored template', () => {
    for (const directory of ['xml', path.join('xml', 'localhost')]) {
        const catalog = JSON.parse(fs.readFileSync(path.join(root, directory, 'bots.json'), 'utf8'));
        assert.ok(catalog.some(bot => bot.name === 'Matches_merchant' && bot.file === 'matches_merchant_v2.xml'));
        assert.equal(fs.readFileSync(path.join(root, directory, 'matches_merchant_v2.xml'), 'utf8'), xml);
    }
    const ids = [...xml.matchAll(/<block\b[^>]*\bid="([^"]+)"/g)].map(match => match[1]);
    assert.ok(ids.length > 0);
    assert.equal(new Set(ids).size, ids.length);
});

test('Trading Bots catalog includes Matches_merchant alongside existing bots', async () => {
    const start = bundle.indexOf('let iu=async()=>');
    const end = bundle.indexOf(',i_=', start);
    assert.ok(start !== -1 && end !== -1);
    const context = {
        fetch: async () => ({
            ok: true,
            json: async () => [
                { name: 'Matches_merchant', file: 'matches_merchant_v2.xml' },
                { name: 'Nano Tech v27', file: 'nano_tech_v27.xml' }
            ]
        })
    };
    vm.runInNewContext(`${bundle.slice(start, end)}; globalThis.getPremiumBots = iu;`, context);
    const bots = await context.getPremiumBots();
    assert.deepEqual(Array.from(bots, bot => bot.name), ['Matches_merchant', 'Nano Tech v27']);
    assert.match(bundle, /className:e\.isFree\?"free-bot-card free-bot-card--free":"free-bot-card"/);
    assert.match(bundle, /children:e\.xml\?e\.isFree\?"LOAD FREE BOT":"LOAD PREMIUM BOT":"LOADING\.\.\."/);
});

test('template selects Matches/Differs with the default market and purchase blocks', () => {
    assert.match(xml, /<field name="SYMBOL_LIST">1HZ10V<\/field>/);
    assert.match(xml, /<field name="TRADETYPE_LIST">matchesdiffers<\/field>/);
    assert.match(xml, /<field name="TYPE_LIST">both<\/field>/);
    assert.match(xml, /<field name="PURCHASE_LIST">DIGITMATCH<\/field>/);
    assert.match(xml, /<field name="PURCHASE_LIST">DIGITDIFF<\/field>/);
    assert.match(xml, /<field name="RESTARTONERROR">FALSE<\/field>/);
});

test('template contains rolling digit analysis and loss-budget controls', () => {
    assert.match(xml, /<block type="tick_analysis"/);
    assert.match(xml, /<block type="last_digit"/);
    assert.match(xml, /<block type="lists_length"[\s\S]*?<field name="NUM">100<\/field>/);
    assert.match(xml, /<block type="controls_forEach"/);
    assert.match(xml, /<block type="contract_check_result"/);
    assert.match(xml, /<block type="total_profit"/);
    assert.match(xml, /<block type="trade_again"/);
    for (const value of ['0.35', '10', '50', '2']) {
        assert.ok(xml.includes('<field name="NUM">' + value + '</field>'));
    }
});
