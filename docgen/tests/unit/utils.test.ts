import {test} from 'node:test';
import {strict as assert} from 'assert';
import * as path from 'path';
import {checkFileExists, getAddedAt, getImage, normalizeModel} from '../../utils';

test('normalizeModel replaces slashes, spaces and colons with underscores', () => {
    assert.equal(normalizeModel('a/b c:d'), 'a_b_c_d');
    assert.equal(normalizeModel('TS011F_plug_1'), 'TS011F_plug_1');
});

test('getAddedAt reads an existing addedAt front-matter value', () => {
    const content = ['---', 'title: "x"', 'addedAt: 2020-01-02T03:04:05Z', '---'].join('\n');
    assert.equal(getAddedAt(content), '2020-01-02T03:04:05Z');
});

test('getAddedAt falls back to a valid ISO timestamp when none is present', () => {
    const result = getAddedAt('no front matter here');
    assert.doesNotThrow(() => new Date(result).toISOString());
    assert.equal(new Date(result).toISOString(), result);
});

test('checkFileExists resolves true for an existing file and false otherwise', async () => {
    assert.equal(await checkFileExists(__filename), true);
    assert.equal(await checkFileExists(path.join(__dirname, 'this-file-does-not-exist.xyz')), false);
});

test('getImage builds an image url from the model name', async () => {
    const result = await getImage({model: 'TS011F'}, '/tmp/does-not-matter', 'https://img.example');
    assert.equal(result, 'https://img.example/TS011F.png');
});

test('getImage sanitizes special characters in the model name', async () => {
    const result = await getImage({model: "TS/01 F:'x"}, '/tmp/does-not-matter', 'https://img.example');
    assert.equal(result, 'https://img.example/TS-01-F--x.png');
});
