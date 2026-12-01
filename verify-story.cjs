// Run: node verify-story.cjs. No browser or packages required.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const context = { window: {} };
vm.createContext(context);
for (const file of ['story.js', 'model.js']) {
  vm.runInContext(fs.readFileSync(__dirname + '/dist/' + file, 'utf8'), context);
}
const story = context.window.FOREST_STORY;
const model = context.window.ForestModel;
const endings = new Set();
const reachable = new Set();
const lengths = [];
let paths = 0, ignited = 0, dampBranches = 0;

function walk(id, state, ancestry, decisions, revealed, turns, words) {
  assert(!ancestry.has(id), 'Story cycle at ' + id);
  if (id === 'ending') {
    paths++;
    endings.add(model.ending(state));
    assert.equal(decisions, 5, 'Each playthrough keeps five decisions');
    assert(revealed, 'Hayate must be revealed on every path');
    assert(model.score(state, story) >= 0 && model.score(state, story) <= story.baseline);
    if (state.burned || state.drained || state.fire) {
      assert(model.score(state, story) < story.baseline, 'Damage is never fully reversed');
    }
    if (state.ignored) {
      if (state.burned || state.drained) {
        assert(state.fire); ignited++;
      } else {
        assert(!state.fire); dampBranches++;
      }
    }
    lengths.push({ turns, words });
    return;
  }
  const node = story.nodes[id];
  assert(node, 'Missing node: ' + id);
  assert(story.characters[node.speaker], 'Unknown speaker: ' + id);
  assert(Number.isInteger(node.chapter) && node.chapter >= 0 && node.chapter < 5);
  assert(typeof node.text === 'string' && node.text.trim());
  if (node.partner) assert(story.characters[node.partner]);
  if (node.reveal) {
    assert(story.characters[node.reveal].revealedName);
    revealed = true;
  }
  for (const line of [node.text, ...(node.variants || []).map(v => v.text)]) {
    assert(line.length <= 2500, 'Studio supports every line: ' + id);
  }
  reachable.add(id);
  const branch = node.variants?.find(v => model.matches(v.when, state));
  words += (branch?.text || node.text).trim().split(/\s+/).length;
  if (node.recovery) state = { ...state, recovery: 1 };
  const nextAncestry = new Set(ancestry).add(id);
  if (node.choices) {
    assert(!node.next, 'Choice node must not have an automatic next link');
    for (const choice of node.choices) {
      assert(choice.label && choice.say && choice.journal);
      walk(choice.next, model.choose(state, choice), nextAncestry, decisions + 1,
        revealed, turns + 2, words + choice.say.trim().split(/\s+/).length);
    }
  } else {
    assert(node.next, 'Dialogue node needs a next link: ' + id);
    walk(node.next, state, nextAncestry, decisions, revealed, turns + 1, words);
  }
}
walk('arrival', model.initial(), new Set(), 0, false, 0, 0);
assert.equal(paths, 48);
assert.equal(endings.size, 3);
assert.equal(reachable.size, Object.keys(story.nodes).length, 'Every authored scene is reachable');
assert(ignited > 0 && dampBranches > 0);
const damaged = { ...model.initial(), burned: true, drained: true, fire: true };
assert(model.score({ ...damaged, recovery: .5 }, story) > model.score(damaged, story));
assert(model.score({ ...damaged, recovery: .5 }, story) < model.score({ ...damaged, recovery: 1 }, story));
const minTurns = Math.min(...lengths.map(p => p.turns));
const maxTurns = Math.max(...lengths.map(p => p.turns));
const minWords = Math.min(...lengths.map(p => p.words));
const maxWords = Math.max(...lengths.map(p => p.words));
console.log(`Passed: ${paths} story paths, ${endings.size} endings, conditional ignition, cumulative damage, gradual partial recovery.`);
console.log(`${reachable.size} reachable nodes; ${minTurns}–${maxTurns} dialogue turns and ${minWords}–${maxWords} words per playthrough; Hayate revealed on every path.`);
