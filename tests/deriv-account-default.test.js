const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const bundle = fs.readFileSync(path.join(__dirname, '..', 'static', 'js', 'index.8211b674.js'), 'utf8');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const defaultAccountMethod = bundle.match(/static getDefaultAccount\(\)\{([^}]*)\}/);

function getDefaultAccount(accounts) {
    const method = vm.runInNewContext(`(function () { ${defaultAccountMethod[1]} })`);
    return method.call({ getStoredAccounts: () => accounts });
}

test('Deriv default account prefers an active real account over an earlier demo account', () => {
    const demo = { account_id: 'VRTC1234567', account_type: 'demo', status: 'active' };
    const real = { account_id: 'CR1234567', account_type: 'real', status: 'active' };

    assert.equal(getDefaultAccount([demo, real]), real);
});

test('Deriv default account uses an active account when no active real account exists', () => {
    const inactiveReal = { account_id: 'CR1234567', account_type: 'real', status: 'inactive' };
    const activeDemo = { account_id: 'VRTC1234567', account_type: 'demo', status: 'active' };

    assert.equal(getDefaultAccount([inactiveReal, activeDemo]), activeDemo);
    assert.equal(getDefaultAccount([]), null);
});

test('OAuth login and socket fallback paths use the real-first default account', () => {
    assert.ok(defaultAccountMethod, 'default-account selector exists');
    assert.ok(bundle.includes('e.storeAccounts(t);let r=e.getDefaultAccount();'));
    assert.ok(bundle.includes('r&&t.find(e=>e.account_id===r)||this.getDefaultAccount()'));
    assert.ok(bundle.includes('o.DerivWSAccountsService.getDefaultAccount()'));
    assert.match(html, /index\.8211b674\.js\?v=20270102-4/);
});
