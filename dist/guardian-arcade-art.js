const GuardianArcadeArt = (() => {
  const {width,height} = GuardianArcadeModel;
  const tileWidth = 640;
  const themes = {
    canopy: {
      sky:['#efcc8a','#f3dba0','#dce5b7','#abcda2'], sun:'#fff0bb',
      ridge:['#8bb597','#729d8e','#a9c6a4'],
      middle:['#416f5b','#59926b','#7faa75','#6a7d5d'],
      near:['#245647','#367256','#59945f','#786951'],
      ground:['#152f2f','#533f38','#7f5740','#a3764f','#39734e','#8cb85b'],
      flower:['#f7d377','#c6dea6','#e5a381']
    },
    lookout: {
      sky:['#ba749c','#dd8d92','#f7b58c','#f8d8a0'], sun:'#fff0aa',
      ridge:['#b58090','#886c88','#c0929b'],
      middle:['#67516d','#866278','#ac7a83','#735364'],
      near:['#423b53','#5e4360','#7d596d','#65516a'],
      ground:['#292536','#484058','#63536a','#85687a','#9a745d','#edbd76'],
      flower:['#f1b889','#df9d84','#d8cd99']
    },
    wetland: {
      sky:['#7dbbbd','#9accbe','#bdddc6','#dae9c5'], sun:'#f9f5bb',
      ridge:['#83aaa9','#638f98','#afcdbe'],
      middle:['#3d7783','#5b9a9a','#8cbbb1','#678c85'],
      near:['#235963','#33746c','#5a9881','#426b63'],
      ground:['#18383d','#395050','#57695a','#777865','#4b8c74','#90c891'],
      flower:['#f4d183','#edaaab','#b0e6c4']
    }
  };

  function rect(ctx,color,x,y,w,h) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x),Math.round(y),w,h);
  }

  function oval(ctx,color,x,y,rx,ry,step=2) {
    for(let dy=-ry;dy<ry;dy+=step) {
      const span = Math.round(rx*Math.sqrt(Math.max(0,1-(dy/ry)**2)));
      if(span) rect(ctx,color,x-span,y+dy,2*span,step);
    }
  }

  function randomFrom(seed) {
    return max=>{
      seed = (Math.imul(seed,1664525)+1013904223)>>>0;
      return Math.floor(seed/4294967296*max);
    };
  }

  function texture(w,h,paint) {
    const sheet = document.createElement('canvas');
    sheet.width = w;
    sheet.height = h;
    paint(sheet.getContext('2d'));
    return sheet;
  }

  function repeat(ctx,sheet,offset) {
    const x = Math.round(offset)%sheet.width;
    ctx.drawImage(sheet,-x,0);
    if(x+width>sheet.width) ctx.drawImage(sheet,sheet.width-x,0);
  }

  function buildScenery(biome,theme) {
    const sky = texture(width,height,ctx=>{
      theme.sky.forEach((color,i)=>rect(ctx,color,0,i*26,width,height-i*26));
      for(let i=1;i<4;i++) {
        for(let x=(i%2)*3;x<width;x+=6) rect(ctx,theme.sky[i],x,i*26-3,2,3);
      }
      const sunX = biome==='lookout' ? 235 : 226;
      oval(ctx,theme.sun,sunX,biome==='lookout'?59:39,biome==='lookout'?26:19,biome==='lookout'?25:19);
      if(biome==='lookout') {
        for(let y=60;y<=78;y+=4) rect(ctx,theme.sky[2],sunX-26,y,52,1);
      }
      for(const [x,y,length] of [[18,27,55],[115,49,53],[256,41,48],[40,66,75]]) {
        rect(ctx,theme.sky[3],x,y,length,2);
        rect(ctx,theme.sky[3],x+8,y-2,length-24,2);
        rect(ctx,theme.sky[2],x+13,y+3,length-20,1);
      }
    });

    const cliffs = texture(tileWidth,height,ctx=>{
      for(let x=0;x<tileWidth;x+=2) {
        const phase = x*Math.PI*2/tileWidth;
        const jag = Math.sin(phase*7)*7+Math.cos(phase*13)*4;
        const y = 86+Math.sin(phase*3)*16+jag;
        rect(ctx,theme.ridge[0],x,y,2,height-y);
        rect(ctx,theme.ridge[2],x,y,2,2+(x%6===0));
        const low = 111+Math.cos(phase*5)*11+jag*.6;
        rect(ctx,theme.ridge[1],x,low,2,height-low);
      }
      const rnd = randomFrom(96);
      for(let i=0;i<215;i++) {
        const x = rnd(tileWidth);
        const y = 107+rnd(48);
        rect(ctx,theme.ridge[(i%2)*2],x,y,2+rnd(6),1);
      }
      if(biome==='wetland') {
        for(const [x,y] of [[94,91],[352,83],[543,100]]) {
          rect(ctx,'#a0d0cc',x,y,22,64);
          rect(ctx,'#d0eddd',x+3,y,3,62);
          rect(ctx,'#78afba',x+13,y+3,4,62);
          rect(ctx,'#dcf1db',x+18,y+18,2,42);
          oval(ctx,'#acd7ca',x+10,151,34,6);
        }
      }
    });

    function forest(palette,foreground) {
      return texture(tileWidth,height,ctx=>{
        const rnd = randomFrom(foreground?503:918);
        const [shadow,leaf,light,bark] = palette;
        for(let root=20;root<tileWidth;root+=foreground?48:38) {
          const x = root+rnd(17)-8;
          const y = (foreground?83:98)+rnd(27);
          const span = (foreground?19:12)+rnd(13);
          const ash = biome==='lookout' && foreground && rnd(4)!==0;
          rect(ctx,shadow,x-4,y+3,9,height-y);
          rect(ctx,bark,x-3,y+15,3,height-y);
          rect(ctx,shadow,x-9,y+20,6,5);
          rect(ctx,shadow,x+4,y+10,9,4);
          rect(ctx,shadow,x+10,y+4,3,9);
          rect(ctx,bark,x-5,y+37,3,5);
          oval(ctx,shadow,x,155,15,7);
          if(ash) {
            rect(ctx,bark,x-6,y-3,4,12);
            rect(ctx,leaf,x-2,y+7,2,31);
            rect(ctx,light,x+2,y+45,3,2);
            continue;
          }
          oval(ctx,shadow,x,y+3,span+5,15);
          oval(ctx,leaf,x-4,y-3,span,14);
          oval(ctx,leaf,x+11,y+3,span*.65,10);
          oval(ctx,light,x-7,y-9,span*.7,6);
          for(let i=0;i<13;i++) {
            rect(ctx,i%3===0?shadow:light,x-span+rnd(span*2),y-9+rnd(18),2+rnd(3),2);
          }
          if(biome==='canopy' && foreground) {
            for(let vine=7;vine<span;vine+=8) {
              rect(ctx,leaf,x+vine,y+8,2,15+rnd(21));
              rect(ctx,light,x+vine+1,y+12+rnd(12),4,2);
            }
          }
          for(let grass=0;grass<7;grass++) {
            const gx = x-13+rnd(27);
            rect(ctx,leaf,gx,143+rnd(23),2,8);
            rect(ctx,light,gx,144+rnd(14),3,2);
          }
        }
      });
    }

    const forestBack = forest(theme.middle,false);
    const forestFront = forest(theme.near,true);
    return (ctx,camera,time,animate)=>{
      ctx.drawImage(sky,0,0);
      repeat(ctx,cliffs,camera*.17);
      repeat(ctx,forestBack,camera*.36);
      repeat(ctx,forestFront,camera*.62);
      if(biome==='wetland') {
        rect(ctx,'#387e80',0,153,width,height-153);
        for(let i=0;i<27;i++) {
          const x = ((i*43+Math.floor(time*6)-Math.floor(camera*.32))%350+350)%350-15;
          rect(ctx,i%3===0?'#8bc1a8':'#519d97',x,155+(i*13)%20,4+i%12,1);
        }
      } else if(animate) {
        for(let i=0;i<15;i++) {
          const x = ((i*71+Math.floor(time*(5+i%9))-Math.floor(camera*.28))%340+340)%340-10;
          const y = 22+i*29%137+Math.sin(time*.9+i)*5;
          rect(ctx,theme.flower[i%3],x,y,i%4===0?2:1,1);
        }
      }
    };

  }

  function paintTerrain(ctx,run,camera,theme) {
    const [shadow,deep,base,light,green,edge] = theme.ground;
    for(const [start,length,y] of run.level.platforms) {
      const x = start-camera;
      if(x>width || x+length<0) continue;
      const canopy = run.level.biome==='canopy' && y<135;
      const depth = canopy?18:height-y+4;
      rect(ctx,shadow,x,y,length,depth);
      rect(ctx,deep,x+1,y+3,length-2,depth-5);
      rect(ctx,base,x+1,y+4,length-2,Math.min(13,depth-5));
      rect(ctx,green,x,y-1,length,5);
      rect(ctx,edge,x+1,y-2,length-2,2);
      for(let tx=start+5;tx<start+length-3;tx+=11) {
        const sx = tx-camera;
        rect(ctx,light,sx,y+6+tx%6,3+tx%5,2);
        rect(ctx,shadow,sx+3,y+10+tx%5,6,2);
        rect(ctx,base,sx+2,y+18+tx%8,3,2);
        if(tx%3===0) {
          rect(ctx,green,sx,y-8,2,7);
          rect(ctx,edge,sx-3,y-7,3,2);
          rect(ctx,theme.flower[tx%9/3],sx-1,y-10,3,2);
        }
        if(canopy && tx%5===0) {
          rect(ctx,green,sx,y+12,2,13);
          rect(ctx,edge,sx+1,y+21,3,2);
        }
      }
    }
    for(const lift of run.lifts) {
      const x = lift.x-camera;
      const y = lift.y;
      if(lift.kind==='lift') {
        rect(ctx,'#655341',x+6,12,2,Math.max(0,y-12));
        rect(ctx,'#655341',x+lift.width-8,12,2,Math.max(0,y-12));
        rect(ctx,'#d5bc80',x+6,12,1,Math.max(0,y-12));
        rect(ctx,'#d5bc80',x+lift.width-8,12,1,Math.max(0,y-12));
      } else {
        rect(ctx,'#add6b7',x-4,y+10,lift.width+8,2);
        rect(ctx,'#7fbdb0',x+7,y+14,lift.width-10,1);
      }
      rect(ctx,'#332f2b',x,y,lift.width,10);
      rect(ctx,'#9a6043',x+1,y+2,lift.width-2,6);
      rect(ctx,'#e1b574',x,y-1,lift.width,2);
      for(let j=5;j<lift.width;j+=9) rect(ctx,'#e1b574',x+j,y+2,1,6);
    }
  }

  function paintHazard(ctx,hazard,camera,time) {
    const x = hazard.at-camera;
    const y = hazard.y;
    if(x<-90 || x>width+90) return;
    if(hazard.kind==='timber') {
      oval(ctx,'#303235',x,y-9,15,9);
      rect(ctx,'#a05b3d',x-11,y-13,21,9);
      rect(ctx,'#d59053',x-10,y-15,17,4);
      oval(ctx,'#f0b06a',x+8,y-9,7,7);
      oval(ctx,'#a35d45',x+8,y-9,4,5,1);
      rect(ctx,'#61483b',x+7,y-10,3,3);
      rect(ctx,'#724834',x-9+Math.floor(time*12)%8,y-7,10,2);
    } else if(hazard.kind==='mud') {
      const w = hazard.width;
      oval(ctx,'#534747',x,y+1,w/2,5,1);
      rect(ctx,'#8a6c55',x-w/2+4,y-1,w-8,3);
      for(let i=0;i<5;i++) rect(ctx,'#c39a72',x-w/2+5+i*8,y-2+i%3,3,1);
    } else {
      rect(ctx,'#5f4150',x-27,y-17,2,17);
      rect(ctx,hazard.phase==='quiet'?'#deb777':'#ffb061',x-25,y-17,10,7);
      rect(ctx,'#6b4650',x-22,y-16,2,4);
      if(hazard.phase==='warning') {
        for(let i=-3;i<=3;i++) rect(ctx,'#fbc477',x+i*5,y-2,3,2);
      }
      if(hazard.phase==='active') {
        for(let i=0;i<5;i++) {
          const sx=x-16+i*8+Math.sin(time*6+i)*3;
          oval(ctx,i%2?'#b298aa':'#8f7c94',sx,y-8-i%3*8,10,8);
          rect(ctx,'#d1afb8',sx-4,y-13-i%3*8,9,2);
        }
      }
    }
  }

  function marker(ctx,goal,kind,camera,time) {
    const x = goal.x-camera;
    const y = goal.y;
    if(x<-22 || x>width+22) return;
    const bright = goal.done ? '#daf6ab' : '#ffdd82';
    if(kind==='flag') {
      rect(ctx,'#302b33',x-2,y-26,4,26);
      rect(ctx,'#c8b787',x-1,y-26,1,26);
      rect(ctx,bright,x+1,y-25,14,9);
      rect(ctx,'#faf4c7',x+1,y-25,9,2);
      rect(ctx,'#86715a',x+11,y-17,4,1);
    } else if(kind==='radio') {
      rect(ctx,'#3d303b',x-8,y-21,16,21);
      rect(ctx,'#ab807a',x-7,y-19,14,4);
      rect(ctx,'#e3ceb1',x-5,y-15,10,8);
      rect(ctx,goal.done?'#4d8a75':'#c66b65',x-3,y-13,6,4);
      rect(ctx,bright,x,y-27,2,9);
      rect(ctx,bright,x-5,y-27,10,2);
      if(goal.done) {
        rect(ctx,bright,x-10,y-32,5,2);
        rect(ctx,bright,x+6,y-32,4,2);
      }
    } else {
      rect(ctx,'#553c3c',x-14,y-7,28,7);
      rect(ctx,'#ac7c56',x-12,y-6,24,3);
      if(goal.done) {
        rect(ctx,'#437f5e',x-1,y-24,3,18);
        oval(ctx,bright,x-4,y-16,6,3,1);
        oval(ctx,'#87d486',x+6,y-21,6,4,1);
        rect(ctx,'#edb68b',x+1,y-24,3,3);
      } else {
        rect(ctx,'#d6aa71',x-10,y-17,20,6);
        rect(ctx,bright,x-3,y-19,6,9);
      }
    }
    if(!goal.done) {
      const arrow = y-39+Math.sin(time*5)*2;
      rect(ctx,bright,x-4,arrow,9,2);
      rect(ctx,bright,x-2,arrow+2,5,2);
      rect(ctx,bright,x,arrow+4,1,2);
    }
  }

  function hero(ctx,run,camera,time) {
    const sprite = [
      '   s        s   ', '   ss      ss   ', '   shhshhhs hs   ', '  shhhhshhhhs   ',
      ' shhhhhhhhhhhhs ', ' shgghh hhhs', 'sghggghhspss', 'shggghhspsps',
      ' shhhhspppps', '  sshhhpppss', '   ssssgggs', '  sssgggsshs',
      '  ssgggshhs', '   shhhhsshs', '   shhhsggss', '   shhhsgss',
      '   sgggggss', '   shhsshhs', '  shhhsshhs'
    ];
    const colors = {s:'#273538',h:'#f9f5de',g:'#76a98c',p:'#ecc2a0'};
    const stride = run.moving && run.grounded ? Math.floor(time*13)%2 : 0;
    ctx.save();
    ctx.translate(Math.round(run.x-camera),Math.round(run.y));
    ctx.scale(run.facing,1);
    sprite.forEach((row,dy)=>{
      Array.from(row).forEach((ink,dx)=>{
        if(ink!==' ') rect(ctx,colors[ink],dx-8,dy-24,1,1);
      });
    });
    rect(ctx,'#273538',-6,-5,5,5-stride*2);
    rect(ctx,'#273538',2,-5,5,3+stride*2);
    rect(ctx,'#d5e4d3',-5,-5,3,4-stride*2);
    rect(ctx,'#f9f5de',3,-5,3,2+stride*2);
    if(!run.grounded) rect(ctx,'#94b196',6,-11,3,3);
    ctx.restore();
  }

  function trailMap(ctx,run) {
    const left = 10;
    const span = width-20;
    const map = position=>left+span*Math.min(1,position/run.level.exit);
    rect(ctx,'#253739',5,4,width-10,11);
    rect(ctx,'#829887',left,9,span,1);
    for(const goal of run.goals) rect(ctx,goal.done?'#ade6a3':'#ffcd77',map(goal.x)-2,7,4,5);
    rect(ctx,'#f8f2d9',map(run.x)-1,6,3,7);
  }

  function createPainter(canvas,run) {
    const ctx = canvas.getContext('2d');
    const theme = themes[run.level.biome];
    const background = buildScenery(run.level.biome,theme);
    return (camera,time,animate)=>{
      background(ctx,camera,time,animate);
      paintTerrain(ctx,run,camera,theme);
      for(const hazard of run.hazards) paintHazard(ctx,hazard,camera,time);
      const gate = run.level.exit-camera;
      const y = run.level.exitY;
      const open = run.goals.every(goal=>goal.done);
      rect(ctx,'#353039',gate-15,y-38,30,38);
      rect(ctx,open?'#adcf86':'#bc9874',gate-12,y-35,24,35);
      rect(ctx,open?'#397667':'#634c55',gate-8,y-29,16,29);
      rect(ctx,open?'#eff09c':'#dfac7e',gate-3,y-42,6,4);
      if(!open) for(let row=10;row<28;row+=6) rect(ctx,'#b99173',gate-7,y-row,14,2);
      for(const goal of run.goals) marker(ctx,goal,run.level.kind,camera,time);
      for(const shot of run.shots) {
        rect(ctx,'#fbeac6',shot.x-camera-3,shot.y,7,4);
        rect(ctx,'#bb9e62',shot.x-camera-1,shot.y+2,4,2);
        rect(ctx,'#91cf8c',shot.x-camera,shot.y-2,4,2);
      }
      hero(ctx,run,camera,time);
      if(animate) for(const effect of run.effects) {
        const travel = 5+effect.age*43;
        for(let i=0;i<8;i++) {
          const angle = i*Math.PI/4;
          rect(ctx,i%2?'#fff1a2':'#f5fff0',effect.x-camera+Math.cos(angle)*travel,
            effect.y+Math.sin(angle)*travel-effect.age*14,2,2);
        }
      }
      trailMap(ctx,run);
    };
  }

  return {createPainter};
})();
