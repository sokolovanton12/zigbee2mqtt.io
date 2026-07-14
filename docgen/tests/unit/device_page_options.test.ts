import {test} from 'node:test';
import {strict as assert} from 'assert';
import {generateOptions} from '../../device_page_options';

test('returns an empty string when there are no options', () => {
    assert.equal(generateOptions({options: []}), '');
});

test('renders the Options heading and the how-to link', () => {
    const out = generateOptions({options: [{type: 'text', property: 'foo', description: 'A foo'}]});
    assert.match(out, /## Options/);
    assert.match(out, /How to use device type specific configuration/);
});

test('documents numeric options with their min and max bounds', () => {
    const out = generateOptions({
        options: [{type: 'numeric', property: 'transition', description: 'Transition time', value_min: 0, value_max: 100}],
    });
    assert.match(out, /`transition`/);
    assert.match(out, /The value must be a number/);
    assert.match(out, /minimum value of `0`/);
    assert.match(out, /maximum value of `100`/);
});

test('documents binary options with their on/off values', () => {
    const out = generateOptions({options: [{type: 'binary', property: 'invert', description: 'Invert', value_on: true, value_off: false}]});
    assert.match(out, /The value must be `true` or `false`/);
});

test('documents enum options with their allowed values', () => {
    const out = generateOptions({options: [{type: 'enum', property: 'mode', description: 'Mode', values: ['auto', 'manual']}]});
    assert.match(out, /The value must be one of `auto`, `manual`/);
});

test('documents list options with their item type', () => {
    const out = generateOptions({options: [{type: 'list', property: 'schedule', description: 'Schedule', item_type: 'number'}]});
    assert.match(out, /The value must be a list of number/);
});

test('documents text options', () => {
    const out = generateOptions({options: [{type: 'text', property: 'label', description: 'A label'}]});
    assert.match(out, /The value must be textual/);
});

test('renders a YAML example for the simulated_brightness composite option', () => {
    const out = generateOptions({options: [{type: 'composite', property: 'simulated_brightness', description: 'Simulated brightness'}]});
    assert.match(out, /simulated_brightness:/);
    assert.match(out, /delta: 20/);
    assert.match(out, /interval: 200/);
});

test('renders a YAML example for the switch_actions composite option', () => {
    const out = generateOptions({options: [{type: 'composite', property: 'switch_actions', description: 'Switch actions'}]});
    assert.match(out, /switch_actions:/);
    assert.match(out, /sceneid: 1/);
});

test('appends a trailing dot to descriptions that lack punctuation', () => {
    const out = generateOptions({options: [{type: 'text', property: 'label', description: 'A label'}]});
    assert.match(out, /`label`: A label\./);
});

test('does not add a trailing dot when the description already ends with a dot or code span', () => {
    const out = generateOptions({options: [{type: 'text', property: 'label', description: 'Already ends with dot.'}]});
    assert.match(out, /Already ends with dot\. The value/);
    assert.doesNotMatch(out, /dot\.\./);
});

test('throws when there is no documentation generator for the option type', () => {
    assert.throws(() => generateOptions({options: [{type: 'unknown-type', property: 'x', description: 'y'}]}), /No option doc generator/);
});
