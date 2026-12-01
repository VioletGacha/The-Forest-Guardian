const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {levels,newRun,step} = require('./dist/guardian-arcade-model.js');

const messages = [];
const sounds = [];
const frame = (run,input={}) => step(run,{
  left:false,right:false,jump:false,action:false,...input
},1/120,message=>messages.push(message),sound=>sounds.push(sound));

for(const level of Object.values(levels)) {
  const run = newRun(level);
  assert(run.goals.every(goal=>goal.platform));
  assert(level.platforms.some(([start,length,y])=>level.exit>=start && level.exit<start+length && y===level.exitY));
  Object.assign(run,{x:level.exit,y:level.exitY});
  assert.equal(frame(run),false);
  assert.match(messages.at(-1),/5 more/);
  for(const goal of run.goals) goal.done = true;
  assert.equal(frame(run),true);
}

const canopy = newRun(levels['clear-safe']);
Object.assign(canopy,{x:110});
frame(canopy);
assert(canopy.goals[0].done);
assert.equal(canopy.checkpoint.x,88);
Object.assign(canopy,{x:275,y:123});
frame(canopy);
assert.equal(canopy.x,88);
assert(canopy.goals[0].done);
assert.match(messages.at(-1),/Rolling timber/);
assert.equal(sounds.at(-1),'retreat');

const lookout = newRun(levels['ember-safe']);
Object.assign(lookout,{x:125});
frame(lookout,{action:true});
assert(lookout.goals[0].done);
assert.deepEqual(sounds.slice(-2),['radio','objective']);
Object.assign(lookout,{x:229,clock:.3});
frame(lookout);
assert.equal(lookout.hazards[0].phase,'warning');
assert.equal(lookout.x,229);
lookout.clock = .8;
frame(lookout);
assert.match(messages.at(-1),/Haze drifted/);
assert.equal(lookout.x,103);

const water = newRun(levels.restoration);
const firstRaft = water.lifts[0];
Object.assign(water,{x:firstRaft.x+20,y:firstRaft.y,support:firstRaft});
for(let i=0;i<120;i++) frame(water);
assert.equal(water.support,firstRaft);
assert(Math.abs(water.x-firstRaft.x-20)<1e-7);
assert(firstRaft.x>firstRaft.originX+20);
frame(water,{right:true,jump:true});
assert.equal(water.support,null);
assert.equal(sounds.at(-1),'jump');

const seedBank = newRun({
  ...levels.restoration,
  platforms:[[0,145,144],[185,120,144]],
  goals:[[217,144]],lifts:[],hazards:[],exit:295,exitY:144
});
seedBank.x = 114;
frame(seedBank,{action:true});
for(let i=0;i<64;i++) frame(seedBank);
assert(seedBank.goals[0].done);
assert.equal(seedBank.checkpoint.x,31);
assert(sounds.includes('seed') && sounds.includes('gate'));
for(let i=0;i<21;i++) frame(seedBank,{right:true});
frame(seedBank,{right:true,jump:true});
for(let i=0;i<104;i++) frame(seedBank,{right:true});
assert(seedBank.x>185);
assert.equal(seedBank.checkpoint.x,197);

const mud = newRun(levels.restoration);
Object.assign(mud,{x:549,y:144});
frame(mud,{right:true});
assert(mud.x-549<.5);

const source = fs.readFileSync(path.join(__dirname,'dist/guardian-arcade.js'),'utf8');
const arcade = vm.runInNewContext(source+'\nGuardianArcade;',{
  GuardianArcadeModel:require('./dist/guardian-arcade-model.js'),
  GuardianArcadeArt:{createPainter:()=>{}}
});
const envelope = {setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}};
const voices = new Set();
const audio = {
  currentTime:0,destination:{},
  createGain:()=>({gain:envelope,connect(){},disconnect(){}}),
  createOscillator:()=>({frequency:envelope,connect(){},start(){},stop(){},disconnect(){}})
};
for(const cue of ['jump','land','radio','seed','objective','gate','retreat','finish']) {
  arcade.playSound(audio,cue,voices);
  assert(voices.size>0);
  for(const voice of voices) voice.onended();
  assert.equal(voices.size,0);
}

console.log('Passed: objective gates, hazard timing, checkpoint retention, raft motion, mud, and eight audio cues.');
