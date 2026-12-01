// Run: node verify-studio.cjs. No browser or packages required.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const context = { window: {} };
vm.createContext(context);
for (const file of ['story.js', 'story-edits.js']) {
  vm.runInContext(fs.readFileSync(__dirname + '/dist/' + file, 'utf8'), context);
}
const original = context.window.FOREST_STORY;
const edits = context.window.ForestStoryEdits;
const clone = value => JSON.parse(JSON.stringify(value));
const oldArrival = 'Welcome, {name}. You have come from Singapore to help us care for this fictional Southeast Asian forest. Today, you are a Forest Guardian. Listen closely: every choice leaves a trace.';
const oldClosing = 'My choices shaped this forest. Protecting life means noticing the connections—and acting before the damage is done.';

// Old Studio saved all defaults. They must not replace the new edition.
const migratedDefaults = edits.normalize({ arrival: oldArrival, closing: oldClosing, recoverySeconds: 12 }, original);
assert.equal(Object.keys(migratedDefaults.edits).length, 0);
const defaultsApplied = clone(original);
edits.apply(defaultsApplied, migratedDefaults);
assert.equal(defaultsApplied.nodes.arrival.text, original.nodes.arrival.text);
assert.equal(defaultsApplied.nodes.closing.text, original.nodes.closing.text);

// Real customized legacy text and recovery duration must survive migration.
const migrated = edits.normalize({ arrival: 'Suzanna’s custom opening.', closing: oldClosing, recoverySeconds: 21 }, original);
assert.equal(migrated.edits.arrival, 'Suzanna’s custom opening.');
assert.equal(migrated.edits.recoverySeconds, 21);
assert(!Object.hasOwn(migrated.edits, 'closing'));
const customized = clone(original);
edits.apply(customized, migrated);
assert.equal(customized.nodes.arrival.text, 'Suzanna’s custom opening.');
assert.equal(customized.recoverySeconds, 21);
assert.equal(customized.nodes.closing.text, original.nodes.closing.text);

// Modern saves store differences only, including branch variants.
customized.nodes['pip-return'].variants[0].text = 'A customized branch.';
const captured = edits.capture(customized, original);
assert.equal(Object.keys(captured.edits).length, 3);
assert.equal(captured.edits['pip-return::0'], 'A customized branch.');
const roundTrip = clone(original);
edits.apply(roundTrip, edits.normalize(captured, original));
assert.equal(roundTrip.nodes['pip-return'].variants[0].text, 'A customized branch.');
assert.equal(roundTrip.nodes.arrival.text, 'Suzanna’s custom opening.');
assert.equal(roundTrip.recoverySeconds, 21);
assert.equal(Object.keys(edits.capture(clone(original), original).edits).length, 0);

// A deliberate new edit equal to an old default is still an actual edit.
const deliberateOldLine = edits.normalize({ schemaVersion: 1, edits: { arrival: oldArrival } }, original);
assert.equal(deliberateOldLine.edits.arrival, oldArrival);

// Invalid keys, malformed storage, overlong text and invalid durations are ignored.
for (const raw of [null, [], 'bad', { unknown: 'ignored', arrival: ' ', closing: 'x'.repeat(2501), recoverySeconds: 99 }]) {
  assert.equal(Object.keys(edits.normalize(raw, original).edits).length, 0);
}
assert.equal(Object.keys(edits.normalize({ schemaVersion: 1, edits: null }, original).edits).length, 0);
console.log('Passed: legacy default migration, genuine customizations, branch edits, recovery duration, difference-only saves, round-trip and malformed storage handling.');
