// Pure story rules, shared by the player and branch checks.
window.ForestModel={
  initial(){return {burned:false,drained:false,ignored:false,fire:false,bond:false,restored:false,recovery:0};},
  choose(state,choice){const next={...state,...choice.effects};if(Object.hasOwn(choice.effects,'ignored'))next.fire=next.ignored&&(next.drained||next.burned);return next;},
  score(state,config){const loss=Object.entries(config.damage).reduce((n,[key,amount])=>n+(state[key]?amount:0),0);return Math.max(0,Math.min(config.baseline,Math.round(config.baseline-loss+loss*.6*state.recovery)));},
  ending(state){return !state.restored?'unfinished':!state.burned&&!state.drained&&!state.fire&&!state.ignored?'protected':'restoring';},
  matches(key,state){return key==='noFire'?!state.fire:!!state[key];}
};
