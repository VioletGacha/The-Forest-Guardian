const GuardianArcadeModel = (() => {
  const width = 320;
  const height = 176;
  const levels = {
    'clear-safe': {
      title: 'Canopy Crossing',
      instructions: 'Collect survey flags from the forest floor to the canopy. Jump over rolling timber and ride the ranger lift.',
      kind: 'flag', count: 'flags', biome: 'canopy', exit: 1355, exitY: 144,
      platforms: [[0,170,144],[215,128,123],[357,91,93],[478,69,65],[697,106,107],[823,111,135],[870,113,106],[1016,82,124],[1141,81,107],[1258,148,144]],
      goals: [[110,144],[404,93],[510,65],[934,106],[1174,107]],
      lifts: [{x:566,y:52,width:57,dx:0,dy:51,period:3.7,kind:'lift'}],
      hazards: [
        {kind:'timber',x:275,y:123,travel:37,period:3.5},
        {kind:'timber',x:733,y:107,travel:40,period:4.2},
        {kind:'timber',x:1307,y:144,travel:36,period:3.8}
      ],
      finish: 'All five habitats are marked. Maya can use your survey to protect the standing forest.'
    },
    'ember-safe': {
      title: 'Lookout Run',
      instructions: 'Radio Maya from five posts. When the trail lights up amber, wait for the haze to pass or take a high ledge.',
      kind: 'radio', count: 'posts', action: 'Radio', biome: 'lookout', exit: 1325, exitY: 114,
      platforms: [[0,389,144],[300,105,119],[431,104,119],[502,340,144],[673,97,110],[823,114,116],[972,102,116],[1040,329,144],[1252,105,114]],
      goals: [[125,144],[480,119],[721,110],[1009,116],[1244,144]],
      lifts: [],
      hazards: [
        {kind:'haze',x:229,y:144,period:4.8,offset:2.4},
        {kind:'haze',x:590,y:144,period:4.6,offset:.8},
        {kind:'haze',x:787,y:144,period:4.4,offset:1.9},
        {kind:'haze',x:1139,y:144,period:4.7,offset:3}
      ],
      finish: 'Maya got all five reports. Her trained crew can respond while you stay on the lookout trail.'
    },
    restoration: {
      title: 'Seeds of Return',
      instructions: 'Ride the rafts across runoff channels, jump over sticky mud, and launch seed packets into five prepared beds.',
      kind: 'seed', count: 'beds', action: 'Seed', biome: 'wetland', exit: 1398, exitY: 125,
      platforms: [[0,158,144],[310,167,125],[474,127,144],[778,101,135],[901,93,111],[975,105,144],[1234,211,125]],
      goals: [[122,144],[403,125],[835,135],[959,111],[1312,125]],
      lifts: [
        {x:182,y:150,width:53,dx:62,dy:0,period:4.3,kind:'raft'},
        {x:620,y:149,width:57,dx:78,dy:0,period:4.6,kind:'raft'},
        {x:1098,y:149,width:54,dx:61,dy:0,period:4.3,kind:'raft'}
      ],
      hazards: [
        {kind:'mud',x:549,y:144,width:48},
        {kind:'mud',x:1034,y:144,width:42},
        {kind:'mud',x:1265,y:125,width:48}
      ],
      finish: 'All five beds are seeded. Maya’s team will keep protecting habitat and restore water where it’s needed.'
    }
  };

  const clamp = (value, low, high) => Math.max(low, Math.min(value, high));
  const wave = (time, period) => (1-Math.cos(time*Math.PI*2/period))/2;

  function newRun(level) {
    const goals = level.goals.map(([x,y])=>{
      const platform = level.platforms.find(([left,length,surface])=>x>=left && x<left+length && y===surface);
      return {x,y,platform,done:false};
    });
    return {
      level, x:31, y:144, vy:0, facing:1, grounded:true, moving:false,
      clock:0, support:null, checkpoint:{x:31,y:144}, nextHint:0,
      goals,
      lifts:level.lifts.map(lift=>({...lift,originX:lift.x,originY:lift.y})),
      hazards:level.hazards.map(hazard=>({...hazard,at:hazard.x,phase:'quiet'})),
      shots:[], effects:[], cooldown:0, jumpBuffer:0, grace:0, shelter:0
    };
  }

  function updateTerrain(run) {
    for(const lift of run.lifts) {
      const previousY = lift.y;
      const index = wave(run.clock,lift.period);
      const x = lift.originX+lift.dx*index;
      const y = lift.originY+lift.dy*index;
      if(run.support===lift) {
        run.x += x-lift.x;
        run.y += y-previousY;
      }
      Object.assign(lift,{x,y,previousY});
    }
    for(const hazard of run.hazards) {
      if(hazard.kind==='timber') hazard.at = hazard.x+hazard.travel*wave(run.clock,hazard.period);
      if(hazard.kind==='haze') {
        const cycle = (run.clock+hazard.offset)%hazard.period;
        hazard.phase = cycle<2.4 ? 'quiet' : cycle<3.1 ? 'warning' : 'active';
      }
    }
  }

  function complete(run, goal, message, report, play) {
    goal.done = true;
    run.effects.push({x:goal.x,y:goal.y-17,age:0});
    play('objective');
    const open = run.goals.every(item=>item.done);
    report(open ? message+' Gate open!' : message);
    if(open) play('gate');
  }

  function saveCheckpoint(run) {
    if(!run.grounded || run.support) return;
    for(const goal of run.goals) {
      if(!goal.done) continue;
      const [start,length,y] = goal.platform;
      if(run.y!==y || run.x<start || run.x>=start+length) continue;
      const safeX = clamp(goal.x-22,start+12,start+length-12);
      if(safeX>run.checkpoint.x) run.checkpoint = {x:safeX,y};
    }
  }

  function retreat(run, reason, report, play) {
    Object.assign(run,run.checkpoint,{vy:0,grounded:true,support:null,jumpBuffer:0,grace:0,shelter:.85});
    run.shots.length = 0;
    play('retreat');
    report(reason+' Back at your checkpoint with your progress.');
  }

  function move(run, input, dt, slowed, play) {
    const horizontal = Number(input.right)-Number(input.left);
    run.moving = horizontal!==0;
    if(horizontal) run.facing = horizontal;
    run.x = clamp(run.x+horizontal*(slowed ? 56 : 127)*dt,8,run.level.exit+28);
    run.jumpBuffer = input.jump ? .13 : Math.max(0,run.jumpBuffer-dt);
    run.grace = run.grounded ? .10 : Math.max(0,run.grace-dt);
    if(run.jumpBuffer && run.grace) {
      Object.assign(run,{vy:-242,grounded:false,support:null,grace:0,jumpBuffer:0});
      play('jump');
    }

    const oldY = run.y;
    const previousSupport = run.support;
    const wasGrounded = run.grounded;
    run.vy += 620*dt;
    run.y += run.vy*dt;
    run.grounded = false;
    run.support = null;
    if(run.vy<0) return;
    let landing = run.y;
    function touches(x,length,y,previousY) {
      return run.x+5>x && run.x-5<x+length && oldY<=previousY+.01 && landing>=y;
    }
    for(const [x,length,y] of run.level.platforms) {
      if(touches(x,length,y,y)) {
        landing = y;
        run.grounded = true;
      }
    }
    for(const lift of run.lifts) {
      const oldSurface = previousSupport===lift ? lift.y : lift.previousY;
      if(touches(lift.x,lift.width,lift.y,oldSurface)) {
        landing = lift.y;
        run.grounded = true;
        run.support = lift;
      }
    }
    if(run.grounded) {
      if(!wasGrounded && run.vy>112) play('land');
      run.y = landing;
      run.vy = 0;
    }
  }

  function objectives(run, input, dt, report, play) {
    const kind = run.level.kind;
    if(input.action && !run.cooldown) {
      run.cooldown = .23;
      if(kind==='seed') {
        play('seed');
        run.shots.push({x:run.x+run.facing*10,y:run.y-15,vx:run.facing*215,life:.54});
      } else if(kind==='radio') {
        play('radio');
        const post = run.goals.find(goal=>!goal.done && Math.abs(goal.x-run.x)<26 && Math.abs(goal.y-run.y)<19);
        if(post) complete(run,post,'Lookout report sent.',report,play);
        else report('Get beside an unlit lookout post and radio again.');
      }
    }
    for(const goal of run.goals) {
      if(kind==='flag' && !goal.done && Math.abs(goal.x-run.x)<13 && Math.abs(goal.y-run.y)<22) {
        complete(run,goal,'Habitat surveyed.',report,play);
      }
    }
    for(const shot of run.shots) {
      shot.life -= dt;
      shot.x += shot.vx*dt;
      const bed = run.goals.find(goal=>!goal.done && Math.abs(goal.x-shot.x)<11 && Math.abs(goal.y-15-shot.y)<10);
      if(bed) {
        complete(run,bed,'Native seed bed planted.',report,play);
        shot.life = 0;
      }
    }
    run.shots = run.shots.filter(shot=>shot.life>0);
  }

  function step(run, input, dt, report, play) {
    run.clock += dt;
    run.shelter = Math.max(0,run.shelter-dt);
    run.cooldown = Math.max(0,run.cooldown-dt);
    updateTerrain(run);
    const mud = run.grounded && run.hazards.some(hazard=>hazard.kind==='mud' &&
      Math.abs(run.x-hazard.x)<hazard.width/2 && Math.abs(run.y-hazard.y)<2);
    move(run,input,dt,mud,play);
    if(run.y>height+30) {
      retreat(run,run.level.biome==='wetland'?'The runoff carried you off the route.':'You missed the landing.',report,play);
      return false;
    }
    if(!run.shelter) {
      const timber = run.hazards.some(hazard=>hazard.kind==='timber' &&
        Math.abs(run.x-hazard.at)<16 && run.y>hazard.y-13 && run.y<hazard.y+13);
      const haze = run.hazards.some(hazard=>hazard.kind==='haze' && hazard.phase==='active' &&
        Math.abs(run.x-hazard.at)<21 && run.y>hazard.y-31 && run.y<hazard.y+16);
      if(timber || haze) {
        retreat(run,timber?'Rolling timber blocked your path.':'Haze drifted across the trail.',report,play);
        return false;
      }
    }
    objectives(run,input,dt,report,play);
    saveCheckpoint(run);
    for(const effect of run.effects) effect.age += dt;
    run.effects = run.effects.filter(effect=>effect.age<.48);
    if(run.x<run.level.exit-10 || !run.grounded || Math.abs(run.y-run.level.exitY)>2) return false;
    const missing = run.goals.filter(goal=>!goal.done).length;
    if(!missing) return true;
    if(run.clock>run.nextHint) {
      run.nextHint = run.clock+4;
      report('The gate needs '+missing+' more. Gold dots on the trail map show what’s left.');
    }
    return false;
  }

  return {width,height,levels,newRun,step};
})();

if(typeof module!=='undefined') module.exports = GuardianArcadeModel;
