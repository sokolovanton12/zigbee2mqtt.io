import {test} from 'node:test';
import {strict as assert} from 'assert';
import * as path from 'path';
import {resolveDeviceFile} from '../../generate_device';

test('resolveDeviceFile builds an absolute .md path under docs/devices', () => {
    const result = resolveDeviceFile('TS 01');
    assert.ok(path.isAbsolute(result));
    assert.equal(path.basename(result), 'TS_01.md');
    assert.ok(result.split(path.sep).includes('devices'));
});

test('resolveDeviceFile normalizes special characters in the model', () => {
    assert.equal(path.basename(resolveDeviceFile('a/b:c')), 'a_b_c.md');
});
