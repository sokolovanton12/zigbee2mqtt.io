import {test} from 'node:test';
import {strict as assert} from 'assert';
import {generateExpose} from '../../device_page_exposes';

const ACCESS_STATE = 1;
const ACCESS_ALL = 7;

test('renders the Exposes heading', () => {
    const definition = {toZigbee: [], exposes: [{type: 'enum', label: 'Mode', property: 'mode', access: ACCESS_STATE, values: ['a']}]};
    assert.match(generateExpose(definition), /## Exposes/);
});

test('documents a readable/writable numeric expose with bounds, unit and heading', () => {
    const definition = {
        toZigbee: [],
        exposes: [
            {
                type: 'numeric',
                label: 'Temperature',
                property: 'temperature',
                description: 'Measured temperature',
                access: ACCESS_ALL,
                value_min: 0,
                value_max: 100,
                unit: '°C',
            },
        ],
    };
    const out = generateExpose(definition);
    assert.match(out, /### Temperature \(numeric\)/);
    assert.match(out, /Measured temperature\./);
    assert.match(out, /Value can be found in the published state on the `temperature` property\./);
    assert.match(out, /To read \(`\/get`\) the value/);
    assert.match(out, /To write \(`\/set`\) a value/);
    assert.match(out, /The minimal value is `0` and the maximum value is `100`\./);
    assert.match(out, /The unit of this value is `°C`\./);
});

test('marks a state-only numeric expose as not readable/writable', () => {
    const definition = {
        toZigbee: [],
        exposes: [{type: 'numeric', label: 'Battery', property: 'battery', access: ACCESS_STATE}],
    };
    const out = generateExpose(definition);
    assert.match(out, /It's not possible to read \(`\/get`\) or write \(`\/set`\) this value\./);
});

test('documents a binary expose with its on/off semantics', () => {
    const definition = {
        toZigbee: [],
        exposes: [{type: 'binary', label: 'Occupancy', property: 'occupancy', access: ACCESS_STATE, value_on: true, value_off: false}],
    };
    const out = generateExpose(definition);
    assert.match(out, /If value equals `true` occupancy is ON, if `false` OFF\./);
});

test('documents an enum expose with its possible values', () => {
    const definition = {
        toZigbee: [],
        exposes: [{type: 'enum', label: 'Mode', property: 'mode', access: ACCESS_ALL, values: ['auto', 'manual']}],
    };
    const out = generateExpose(definition);
    assert.match(out, /The possible values are: `auto`, `manual`\./);
});

test('documents a switch expose with control and read payloads', () => {
    const definition = {
        toZigbee: [],
        exposes: [
            {
                type: 'switch',
                features: [{name: 'state', property: 'state', value_on: 'ON', value_off: 'OFF', value_toggle: 'TOGGLE', access: ACCESS_ALL}],
            },
        ],
    };
    const out = generateExpose(definition);
    assert.match(out, /The current state of this switch is in the published state under the `state` property/);
    assert.match(out, /To control this switch/);
    assert.match(out, /"state": "ON"/);
    assert.match(out, /"state": "TOGGLE"/);
    assert.match(out, /To read the current state of this switch/);
});

test('adds the "On with timed off" section when the switch supports on_time', () => {
    const definition = {
        toZigbee: [{key: ['state', 'on_time']}],
        exposes: [
            {
                type: 'switch',
                features: [{name: 'state', property: 'state', value_on: 'ON', value_off: 'OFF', value_toggle: 'TOGGLE', access: ACCESS_ALL}],
            },
        ],
    };
    assert.match(generateExpose(definition), /#### On with timed off/);
});

test('documents a light expose listing its supported features', () => {
    const definition = {
        toZigbee: [],
        exposes: [
            {
                type: 'light',
                features: [
                    {name: 'state', property: 'state', value_on: 'ON', value_off: 'OFF', value_toggle: 'TOGGLE'},
                    {name: 'brightness', property: 'brightness', value_min: 0, value_max: 254},
                ],
            },
        ],
    };
    const out = generateExpose(definition);
    assert.match(out, /This light supports the following features: `state`, `brightness`\./);
    assert.match(out, /- `state`: To control the state/);
    assert.match(out, /- `brightness`: To control the brightness/);
});

test('calls the exposes function form with a dummy device', () => {
    let receivedDummy = false;
    const definition = {
        toZigbee: [],
        exposes: (device: {isDummyDevice?: boolean}) => {
            receivedDummy = device.isDummyDevice === true;
            return [{type: 'enum', label: 'Mode', property: 'mode', access: ACCESS_ALL, values: ['x']}];
        },
    };
    const out = generateExpose(definition);
    assert.equal(receivedDummy, true);
    assert.match(out, /### Mode \(enum\)/);
});
