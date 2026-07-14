import {test} from 'node:test';
import {strict as assert} from 'assert';
import {getNotes} from '../../device_page_notes';

const lightExpose = {type: 'light'};

test('returns an empty string when no note generator matches', () => {
    const definition = {vendor: 'Generic', description: 'Some device'};
    assert.equal(getNotes(definition, []), '');
});

test('adds the AwoX network-performance warning for AwoX devices (case-insensitive)', () => {
    const definition = {vendor: 'AwoX', description: 'AwoX bulb'};
    const notes = getNotes(definition, []);
    assert.match(notes, /degrades network performance/);
    assert.match(notes, /NO_NETWORK_ROUTE/);
});

test('does not add the AwoX warning for other vendors', () => {
    const definition = {vendor: 'IKEA', description: 'Some bulb'};
    assert.doesNotMatch(getNotes(definition, []), /degrades network performance/);
});

test('adds the Philips Hue pairing notes for Philips lights', () => {
    const definition = {vendor: 'Philips', description: 'Hue white'};
    const notes = getNotes(definition, [lightExpose]);
    assert.match(notes, /## Pairing/);
    assert.match(notes, /Touchlink factory reset/);
    // The "Hue Go" specific reset section only appears for " go" descriptions.
    assert.doesNotMatch(notes, /Hue Go can be reset/);
});

test('adds the Hue Go specific reset section when the description mentions " go"', () => {
    const definition = {vendor: 'Philips', description: 'Hue Go portable light'};
    const notes = getNotes(definition, [lightExpose]);
    assert.match(notes, /Hue Go can be reset/);
});

test('does not add Philips notes when the device is not a light', () => {
    const definition = {vendor: 'Philips', description: 'Hue motion sensor'};
    assert.doesNotMatch(getNotes(definition, [{type: 'occupancy'}]), /## Pairing/);
});

test('adds the IKEA transition note for IKEA lights', () => {
    const definition = {vendor: 'IKEA', description: 'TRADFRI bulb'};
    const notes = getNotes(definition, [lightExpose]);
    assert.match(notes, /## Transition/);
    assert.match(notes, /IKEA lights only support transitions/);
});

test('adds the Sengled end-device note for Sengled lights', () => {
    const definition = {vendor: 'Sengled', description: 'Sengled bulb'};
    const notes = getNotes(definition, [lightExpose]);
    assert.match(notes, /Sengled bulbs are Zigbee/);
});
