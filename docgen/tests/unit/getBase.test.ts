import {test} from 'node:test';
import {strict as assert} from 'assert';
import {domain, getBase} from '../../../getBase';

// `isDevelop` is captured at module load time from the DEVELOP_BRANCH env var,
// so to exercise the develop branch we re-require the module with the env set.
function loadFresh() {
    const resolved = require.resolve('../../../getBase');
    delete require.cache[resolved];
    return require('../../../getBase') as typeof import('../../../getBase');
}

test('domain points at the production site', () => {
    assert.equal(domain, 'https://www.zigbee2mqtt.io');
});

test('getBase returns root when DEVELOP_BRANCH is not set', () => {
    assert.equal(getBase(), '/');
});

test('getBase returns the develop prefix when DEVELOP_BRANCH is set', () => {
    const previous = process.env.DEVELOP_BRANCH;
    try {
        process.env.DEVELOP_BRANCH = '1';
        const fresh = loadFresh();
        assert.equal(fresh.isDevelop, true);
        assert.equal(fresh.getBase(), '/develop/');
    } finally {
        if (previous === undefined) {
            delete process.env.DEVELOP_BRANCH;
        } else {
            process.env.DEVELOP_BRANCH = previous;
        }
        // restore the default (non-develop) module state for other tests
        loadFresh();
    }
});
