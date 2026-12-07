// Characters with a hidden identity show their real name once a node with reveal:'<id>' has played.
const revealed=new Set();function speakerName(who){const c=story.characters[who];return revealed.has(who)&&c.revealedName?c.revealedName:c.name;}
// Scroll only this window (never a parent frame), and only when the element's top is off-screen.
function revealIfHidden(el){if(!el)return;const top=el.getBoundingClientRect().top;const header=document.querySelector('.topbar')?.offsetHeight||0;if(top>=header&&top<window.innerHeight*0.6)return;const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;window.scrollTo({top:Math.max(0,window.scrollY+top-header-12),behavior:reduce?'auto':'smooth'});}
const $=id=>document.getElementById(id);
const originalStory=structuredClone(window.FOREST_STORY);
let story=structuredClone(originalStory),state=ForestModel.initial(),currentId=null,currentNode=null,pending=null,player='Guardian',history=[],journal=[],typingTimer=null,recoveryTimer=null,typing=false,fullLine='',letter=0,visits=0,audio=null,muted=false,speed=20,activeVoices=new Set();
let pendingChallenge=null;
try {
  muted = localStorage.getItem('fg-muted') === 'true';
  const savedSpeed = localStorage.getItem('fg-text-speed');
  if (['0', '20', '32'].includes(savedSpeed)) speed = Number(savedSpeed);
  const raw = localStorage.getItem('fg-dialogue-edits-v2');
  if (raw) {
    const edits = ForestStoryEdits.normalize(JSON.parse(raw), originalStory);
    ForestStoryEdits.apply(story, edits);
    // A failed storage write must not prevent preserved edits from working for this visit.
    try { localStorage.setItem('fg-dialogue-edits-v2', JSON.stringify(edits)); } catch {}
  }
} catch {}
$('speed').value=String(speed);
function announce(text){$('story-status').textContent=text;}
function stopVoices(){for(const v of activeVoices){try{v.stop();}catch{}}activeVoices.clear();}
function unlockAudio(){if(muted)return;try{audio??=new(window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume().catch(()=>{});}catch{$('audio-status').textContent='Dialogue sound is unavailable in this browser. The story works without it.';}}
function playArcadeSound(name){if(muted||!audio||audio.state!=='running'||document.hidden)return;try{GuardianArcade.playSound(audio,name,activeVoices);}catch{}}
function blip(char,speaker){if(muted||!audio||audio.state!=='running'||document.hidden||!/[a-z]/i.test(char))return;try{const now=audio.currentTime,o=audio.createOscillator(),g=audio.createGain(),f=audio.createBiquadFilter();o.type='triangle';const pitch=story.characters[speaker]?.pitch||430;o.frequency.setValueAtTime(pitch*(.84+(char.charCodeAt(0)%9)*.045),now);o.frequency.exponentialRampToValueAtTime(pitch*.85,now+.055);f.type='lowpass';f.frequency.value=1500;g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(.035,now+.008);g.gain.exponentialRampToValueAtTime(.001,now+.065);o.connect(f);f.connect(g);g.connect(audio.destination);activeVoices.add(o);o.onended=()=>{activeVoices.delete(o);o.disconnect();f.disconnect();g.disconnect();};o.start(now);o.stop(now+.07);}catch{}}
function soundLabel(){ForestMusic.setMuted(muted);$('sound').textContent=muted?'Sound off ♫':'Sound on ♪';$('sound').setAttribute('aria-pressed',String(!muted));}
$('sound').onclick=()=>{muted=!muted;stopVoices();if(!muted)unlockAudio();soundLabel();try{localStorage.setItem('fg-muted',muted);}catch{}};
$('speed').onchange=()=>{speed=Number($('speed').value);try{localStorage.setItem('fg-text-speed',speed);}catch{}if(speed===0&&typing)finishLine();};document.addEventListener('visibilitychange',()=>{if(document.hidden)stopVoices();});soundLabel();
function portrait(who,pose){const character=story.characters[who];const asset=character.poses?.[pose]||character.poses?.[character.defaultPose];if(asset)return '<svg class="portrait-visual" viewBox="'+asset.viewBox.join(' ')+'" aria-hidden="true" preserveAspectRatio="xMidYMax meet"><image href="'+asset.src+'" width="'+asset.size[0]+'" height="'+asset.size[1]+'"/></svg>';if(who==='pip')return `<svg viewBox="0 0 180 230"><path d="M53 204Q22 183 41 118Q46 97 65 93L126 100Q151 144 126 195L130 226 39 226Z" fill="#294436"/><path d="M53 125Q55 172 110 189L124 162Q86 153 70 116Z" fill="#edebd4"/><ellipse cx="93" cy="89" rx="42" ry="39" fill="#283b31"/><path d="M121 75L175 91 125 109Z" fill="#e8bb57"/><path d="M113 71Q112 31 142 44L157 75Z" fill="#dda344"/><circle cx="107" cy="79" r="7" fill="#f6e8bd"/><circle cx="109" cy="80" r="3" fill="#25362b"/><path d="M61 198L54 225M101 200L105 225" stroke="#8b7750" stroke-width="8" stroke-linecap="round"/></svg>`;
const villain=who==='careless',you=who==='you';const shirt=villain?'#655569':you?'#8aa967':'#64866a',skin=villain?'#c7bba6':you?'#bf966c':'#a97951';return `<svg viewBox="0 0 180 230"><path d="M25 230L32 158Q42 135 65 136H114Q144 139 150 161L159 230Z" fill="${shirt}"/><path d="M72 129V153Q91 169 109 151V127" fill="${skin}"/><path d="M48 69Q41 14 91 14Q144 17 136 80L126 129H56Z" fill="${villain?'#5c535d':'#353e30'}"/><ellipse cx="91" cy="83" rx="42" ry="53" fill="${skin}"/><path d="M47 65Q56 21 91 29Q123 20 135 62Q105 53 88 39Q74 62 47 65" fill="${villain?'#6b6268':'#353e30'}"/><ellipse cx="76" cy="83" rx="3" ry="4" fill="#2f3d30"/><ellipse cx="108" cy="83" rx="3" ry="4" fill="#2f3d30"/><path d="${villain?'M67 70L81 75M100 75L114 70':'M68 72Q75 69 81 72M102 72Q108 69 114 72'}" stroke="#384334" stroke-width="3" fill="none"/><path d="M80 106Q91 115 103 104" fill="none" stroke="#775440" stroke-width="3" stroke-linecap="round"/><path d="M91 88L87 98H94" stroke="#a77652" stroke-width="2" fill="none"/><path d="M43 40L53 17Q89-4 125 18L139 40Z" fill="${villain?'#544458':you?'#b6c88b':'#c0b481'}"/><ellipse cx="91" cy="40" rx="62" ry="9" fill="${villain?'#65536a':you?'#97ad68':'#9b9567'}"/><path d="M55 151L71 173 89 157 109 173 128 150M90 160V230" stroke="#e3deba" stroke-width="3" fill="none"/><rect x="112" y="183" width="22" height="20" rx="3" fill="#dfd9ad"/><path d="M118 195L123 184 128 195Z" fill="#5f824e"/></svg>`;}
let lastPartner='maya',pages=[],pageIndex=0,recoveryStarted=false;
function showPortrait(who,container,pose){container.hidden=false;container.dataset.who=who;container.dataset.pose=pose||'default';const visualKey=who+'|'+(pose||'default');if(container.dataset.visualKey!==visualKey){container.innerHTML=portrait(who,pose);container.dataset.visualKey=visualKey;container.firstElementChild?.classList.add('portrait-visual');}}
function activeSlot(){return currentNode?.speaker==='you'?$('player-character'):$('character');}
function renderActors(){const speaker=currentNode.speaker;if(currentNode.partner&&currentNode.partner!=='you'&&story.characters[currentNode.partner])lastPartner=currentNode.partner;else if(speaker!=='you')lastPartner=speaker;const hero=story.characters.you;const heroPose=speaker==='you'?(currentNode.pose||hero.talkingPose):(currentNode.playerPose||hero.defaultPose);showPortrait('you',$('player-character'),heroPose);const partner=story.characters[lastPartner];showPortrait(lastPartner,$('character'),speaker===lastPartner?(currentNode.pose||partner.talkingPose):partner.defaultPose);$('player-character').classList.toggle('active-speaker',speaker==='you');$('character').classList.toggle('active-speaker',speaker!=='you');}
function clearTyping(){clearInterval(typingTimer);typingTimer=null;typing=false;stopVoices();for(const id of ['character','player-character'])$(id).classList.remove('talking');}
function clearRecovery(){clearInterval(recoveryTimer);recoveryTimer=null;}
function updateWorld(){const classes=['forest-art'];if(state.burned)classes.push('burn-damage');if(state.fire)classes.push('cigarette-damage');if(state.drained)classes.push('novel-dry');if(state.ignored||currentNode?.emberScene===true)classes.push('novel-ember');if((currentNode?.chapter>=2&&state.burned&&!state.fire)||(currentNode?.chapter>=4&&state.fire))classes.push('novel-soot');if(state.restored&&state.recovery>0)classes.push('novel-recovering');if(state.recovery>=1)classes.push('novel-recovered');if(currentId==='quick-fix')classes.push('novel-seedlings');if(state.burned&&currentNode&&currentNode.chapter>=2)classes.push('novel-ashen');$('forest-art').className=classes.join(' ');const score=ForestModel.score(state,story);$('score').textContent=score;$('meter-fill').style.width=score+'%';$('meter-fill').style.background=score<55?'#b78055':'#79a55b';$('biodiversity').setAttribute('aria-valuenow',score);const recovering=state.recovery>0;$('tree-fact').textContent=state.burned||state.fire?(recovering?'◐ Young plants; mature habitat missing':'○ Mature habitat lost'):'● Mature trees standing';$('water-fact').textContent=state.drained?(recovering?'◐ Water returns; lost peat remains lost':'○ Drained peat · higher fire vulnerability'):'● Wet ground protected';$('risk-fact').textContent=state.fire?(recovering?'◐ Fire response complete; habitat recovering':'○ Fire damaged the forest'):state.ignored&&!recovering?'◐ A risky ember was left behind':'● Ignition risk prevented';if(journal.length<4)$('risk-fact').textContent=currentNode?.emberScene===true?'◐ Smouldering cigarette spotted':'● No ignition risk observed';$('forest-state').textContent=recovering?'Restoration takes time':state.fire?'Earlier choices fuel the consequences':state.drained?'Water recedes. Risk increases.':state.burned?'The forest carries a scar':'A home worth protecting';$('forest-art').setAttribute('aria-label',`${$('tree-fact').textContent}. ${$('water-fact').textContent}. ${$('risk-fact').textContent}.`);}
function record(speaker,text){history.push({speaker,text});const li=document.createElement('li');const b=document.createElement('b');b.textContent=speaker+': ';li.append(b,document.createTextNode(text));$('transcript-lines').append(li);}
function lineText(node){const variant=node.variants?.find(v=>ForestModel.matches(v.when,state));return(variant?.text||node.text).replaceAll('{name}',player);}
function bubbleArt(kind){if(kind==='neutral')return '';const source=kind==='villain'?'villain-bubble.png':'hero-bubble.png';return '<svg viewBox="97 433 1848 740" preserveAspectRatio="none"><image href="assets/'+source+'" width="2048" height="1536"/></svg>';}
function splitPages(){const measure=$('text-measure');const height=measure.clientHeight;pages=ForestDialogue.paginate(fullLine,text=>{measure.textContent=text;return measure.scrollHeight<=height+1;});measure.textContent='';}
function renderLine(node,{recordLine=true}={}){clearTimeout(reflowTimer);clearTyping();currentNode=node;visits++;recoveryStarted=false;const c=story.characters[node.speaker];renderActors();$('dialogue').dataset.theme=c.bubble||'neutral';const theme=c.bubble||'neutral';if($('bubble-art').dataset.theme!==theme){$('bubble-art').innerHTML=bubbleArt(theme);$('bubble-art').dataset.theme=theme;}if(node.reveal)revealed.add(node.reveal);$('speaker-name').textContent=node.speaker==='you'?player:speakerName(node.speaker);$('speaker-role').textContent=c.role;$('line-count').textContent='';$('chapter-label').textContent='CHAPTER '+(node.chapter+1)+' / 5';$('chapter-title').textContent=story.chapters[node.chapter];$('dialogue').hidden=false;$('choices').replaceChildren();$('choices').hidden=true;document.querySelector('.visual-stage').classList.remove('choosing');fullLine=lineText(node);pageIndex=0;splitPages();if(recordLine)record($('speaker-name').textContent,fullLine);updateWorld();ForestTransitions.reveal();renderPage();}
function renderPage(){clearTyping();$('choices').replaceChildren();$('choices').hidden=true;document.querySelector('.visual-stage').classList.remove('choosing');$('continue').hidden=false;$('continue').disabled=false;$('continue').textContent='Show full text';$('page-count').textContent=pages.length>1?'Page '+(pageIndex+1)+' of '+pages.length:'';$('dialogue-hint').textContent='Read at your pace.';$('typed-text').textContent='';$('accessible-text').textContent=pages[pageIndex];letter=0;if(speed===0||window.matchMedia('(prefers-reduced-motion: reduce)').matches){finishLine();return;}typing=true;activeSlot().classList.add('talking');typingTimer=setInterval(()=>{if(document.hidden)return;letter=Math.min(pages[pageIndex].length,letter+1);$('typed-text').textContent=pages[pageIndex].slice(0,letter);if(letter%3===0)blip(pages[pageIndex][letter-1],currentNode.speaker);if(letter>=pages[pageIndex].length)finishLine();},speed);}
function finishLine(){const focused=document.activeElement===$('continue');clearTyping();$('typed-text').textContent=pages[pageIndex];$('continue').textContent='Continue';if(pageIndex<pages.length-1){$('continue').textContent='Next page';return;}if(currentNode.choices){$('choices').replaceChildren();$('continue').hidden=true;$('choices').hidden=false;document.querySelector('.visual-stage').classList.add('choosing');$('dialogue-hint').textContent='Choose what happens next.';for(const choice of currentNode.choices){const b=document.createElement('button');b.textContent=choice.label;b.onclick=()=>choose(choice);$('choices').append(b);}if(focused)$('choices').querySelector('button')?.focus({preventScroll:true});}else if(currentNode.recovery&&state.recovery<1){$('continue').disabled=true;$('continue').textContent='Restoring…';$('dialogue-hint').textContent='A compressed timeline. Real restoration takes years.';if(!recoveryStarted){recoveryStarted=true;startRecovery();}}else if(currentNode.next==='ending')$('continue').textContent='See your ending';else if(pendingChallenge)$('continue').textContent='Start minigame';else if(pending)$('continue').textContent='See what happens';}
function enter(id){GuardianGames.cancel();pendingChallenge=null;if(id==='ending'){showEnding();return;}currentId=id;pending=null;const node=story.nodes[id];if(!node)throw Error('Missing story node: '+id);$('restoration-progress').hidden=true;renderLine(node);announce('Chapter '+(node.chapter+1)+': '+story.chapters[node.chapter]+'. '+speakerName(node.speaker)+' is speaking.');}
function recordChoice(choice){
  state=ForestModel.choose(state,choice);
  journal.push(choice.journal);
  $('decision-log').replaceChildren(...journal.map(text=>{const li=document.createElement('li');li.textContent=text;return li;}));
}
function completeChallenge(){
  const challenge=pendingChallenge;
  if(!challenge)return;
  pendingChallenge=null;
  recordChoice(challenge.choice);
  enter(challenge.choice.next);
  $('continue').focus({preventScroll:true});
}
function returnToChoice(){
  const challenge=pendingChallenge;
  if(!challenge)return;
  pendingChallenge=null;
  pending=null;
  currentId=challenge.id;
  lastPartner=challenge.partner;
  history.length=challenge.historyLength;
  while($('transcript-lines').children.length>history.length)$('transcript-lines').lastElementChild.remove();
  renderLine(challenge.node,{recordLine:false});
  pageIndex=pages.length-1;
  renderPage();
  finishLine();
  $('choices').querySelector('button')?.focus({preventScroll:true});
  announce('Back at your decision. No challenge effects or abandoned reply were recorded.');
}
function choose(choice){
  if(GuardianGames.active||!currentNode.choices||typing||pageIndex<pages.length-1)return;
  unlockAudio();
  const node=currentNode;
  if(GuardianGames.supports(choice.next)){
    pendingChallenge={choice,id:currentId,node,partner:lastPartner,historyLength:history.length};
  }else recordChoice(choice);
  pending=choice.next;
  renderLine({chapter:node.chapter,speaker:'you',partner:choice.partner||node.choicePartner,text:choice.say});
  $('continue').focus({preventScroll:true});
  announce(pendingChallenge?'Read your reply, then complete the minigame to carry out this choice.':'Decision recorded. Continue to discover its consequences.');
}
function next(){
  if(GuardianGames.active||ForestCredits.active)return;
  unlockAudio();
  if(typing){finishLine();return;}
  if(pageIndex<pages.length-1){pageIndex++;renderPage();return;}
  if(recoveryTimer)return;
  if(pendingChallenge){
    clearTyping();
    document.querySelector('.visual-stage').classList.remove('choosing');
    if(GuardianGames.show(pendingChallenge.choice.next,completeChallenge,returnToChoice,playArcadeSound,stopVoices)){
      ForestTransitions.reveal();
      announce('Minigame started. Complete its objectives, restart the challenge, or go back to choose again.');
    }else completeChallenge();
    return;
  }
  const id=pending||currentNode.next;
  if(id)enter(id);
}
$('continue').onclick=next;
function startRecovery(){clearRecovery();$('restoration-progress').hidden=false;state.recovery=0;const start=Date.now();const duration=story.recoverySeconds*1000;const lines=['First: protect surviving habitat and stop the damaging practices.','Then: specialists restore water levels and native vegetation where needed.','Over time: some life returns. Where damage occurred, lost peat and mature habitat remain missing.'];let stage=-1;function tick(){state.recovery=Math.min(1,(Date.now()-start)/duration);$('recovery-fill').style.width=state.recovery*100+'%';const i=Math.min(2,Math.floor(state.recovery*3));$('restoration-caption').textContent=lines[i];$('dialogue-hint').textContent=['1 / 3 · Protect habitat','2 / 3 · Restore water and native plants','3 / 3 · Life returns slowly'][i];if(i!==stage){announce(lines[i]);stage=i;}updateWorld();if(state.recovery===1){clearRecovery();if(!typing){$('continue').disabled=false;$('continue').textContent='Continue';}$('dialogue-hint').textContent='Recovery remains partial.';announce('Restoration timeline complete. Recovery is partial wherever damage occurred.');}}tick();recoveryTimer=setInterval(tick,120);}
function begin(){if(!$('opening-overlay').hidden)return;unlockAudio();player=$('player-name').value.trim()||'Guardian';$('welcome-overlay').hidden=true;ForestMusic.setMode('gameplay');$('ending').hidden=true;enter('arrival');revealIfHidden(document.querySelector('.visual-stage'));$('continue').focus({preventScroll:true});}
$('begin').onclick=begin;$('player-name').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();begin();}};
function restart(){ForestTransitions.cancel();ForestMusic.setMode('none');ForestCredits.cancel(false);GuardianGames.cancel();pendingChallenge=null;revealed.clear();clearTyping();clearRecovery();state=ForestModel.initial();currentId=null;currentNode=null;pending=null;history=[];journal=[];visits=0;$('decision-log').innerHTML='<li class="empty-note">Your decisions will appear here. Earlier choices can change later events.</li>';$('transcript-lines').replaceChildren();$('transcript').open=false;$('dialogue').hidden=true;$('ending').hidden=true;$('character').hidden=true;$('player-character').hidden=true;$('choices').hidden=true;lastPartner='maya';pages=[];pageIndex=0;recoveryStarted=false;document.querySelector('.visual-stage').classList.remove('choosing');$('welcome-overlay').hidden=false;$('restoration-progress').hidden=true;$('reflection-answer').value='';$('chapter-label').textContent='PROLOGUE';$('chapter-title').textContent='Your story begins here.';updateWorld();revealIfHidden($('adventure'));$('player-name').focus({preventScroll:true});announce('A fresh story. Try a different path.');}
for(const id of ['restart','play-again'])$(id).onclick=()=>{if(!currentId)return;$('restart-dialog').showModal();};$('cancel-restart').onclick=()=>$('restart-dialog').close();$('confirm-restart').onclick=()=>{$('restart-dialog').close();restart();};
function showEnding(){clearTyping();$('choices').hidden=true;document.querySelector('.visual-stage').classList.remove('choosing');$('dialogue').hidden=true;$('ending').hidden=false;const kind=ForestModel.ending(state);const endings={protected:['ENDING 1 / THE FOREST KEPT WHOLE','A home still standing.','You prevented the damage before it happened, then supported lasting protection. Pip still has his lookout. The strongest restoration story is sometimes the one that never needs to begin.'],restoring:['ENDING 2 / A PROMISE TAKING ROOT','Some life returns.','The forest carries the consequences of your choices. By addressing the causes, you helped it begin to recover. Young plants and returning water offer hope, but lost peat and mature habitat are not instantly replaced.'],unfinished:['ENDING 3 / THE WORK LEFT UNDONE','A green promise is not enough.','Planting a few trees did not address the causes. Some of your earlier choices may have protected habitat, but harmful practices still threaten its future. The next chapter needs prevention and sustained care.']};const [kicker,title,text]=endings[kind];$('ending-kicker').textContent=kicker;$('ending-title').textContent=title;$('ending-text').textContent=text;$('chapter-label').textContent='EPILOGUE';$('chapter-title').textContent='The forest remembers your choices.';const facts=[`Your path: ${journal.length} decisions · Biodiversity ${ForestModel.score(state,story)} / 100 (illustrative).`,state.fire?'Your earlier clearing or drainage left drier fuel. Ignoring the ember led to fire in this story.':state.ignored?'The ember did not ignite the damp vegetation this time. This outcome is not a guarantee in real life.':'You alerted Maya about the ember and prevented the ignition risk.', 'Be a Guardian outside the story: leave no litter, stay on marked trails, and join supervised conservation activities. Support protection of existing forests and expert-led restoration.'];$('ending-facts').replaceChildren(...facts.map(t=>{const p=document.createElement('p');p.textContent=t;return p;}));ForestTransitions.revealTarget($('ending'));$('ending').focus({preventScroll:true});revealIfHidden($('ending'));announce(title+' '+text);playEndCredits();}
function playEndCredits(){
  if($('ending').hidden)return;
  clearTyping();
  clearRecovery();
  ForestCredits.show({
    renderPortrait:portrait,
    playerName:player,
    endingTitle:$('ending-title').textContent,
    onClose:()=>{ForestMusic.setMode('none');$('ending').focus({preventScroll:true});}
  });
}
$('watch-credits').onclick=playEndCredits;
$('read-transcript').onclick=()=>{$('transcript').open=true;revealIfHidden($('transcript'));};
// Creator edits are isolated from the old prototype's storage. Text is never interpreted as HTML.
let editKey='arrival';function fillEditor(){const [id,variant]=editKey.split('::');$('edit-text').value=variant===undefined?story.nodes[id].text:story.nodes[id].variants[Number(variant)].text;$('edit-duration').value=story.recoverySeconds;}
for(const [id,node]of Object.entries(story.nodes)){const option=document.createElement('option');option.value=id;option.textContent=`${node.chapter+1} · ${story.characters[node.speaker].name} · ${id}`;$('edit-line').append(option);node.variants?.forEach((v,i)=>{const o=document.createElement('option');o.value=id+'::'+i;o.textContent=`${node.chapter+1} · ${id} · branch: ${v.when}`;$('edit-line').append(o);});}
$('edit-line').onchange=()=>{editKey=$('edit-line').value;fillEditor();};$('open-studio').onclick=()=>{fillEditor();$('studio-status').textContent='';$('studio').showModal();};$('close-studio').onclick=()=>$('studio').close();
function persistEdits() {
  const edits = ForestStoryEdits.capture(story, originalStory);
  try {
    localStorage.setItem('fg-dialogue-edits-v2', JSON.stringify(edits));
    return true;
  } catch { return false; }
}
$('studio-form').onsubmit=e=>{e.preventDefault();const value=$('edit-text').value.trim(),duration=Number($('edit-duration').value);if(!value||duration<6||duration>45)return;const[id,variant]=editKey.split('::');if(variant===undefined)story.nodes[id].text=value;else story.nodes[id].variants[Number(variant)].text=value;story.recoverySeconds=duration;const saved=persistEdits();$('studio-status').textContent=saved?'Saved in this browser. Changes appear the next time this line plays.':'Saved for this visit. Export a copy because browser storage is unavailable.';};
$('restore-defaults').onclick=()=>{story=structuredClone(originalStory);try{localStorage.removeItem('fg-dialogue-edits-v2');}catch{}fillEditor();$('studio-status').textContent='Default script restored. Current dialogue finishes unchanged.';};$('export-story').onclick=()=>{const url=URL.createObjectURL(new Blob(['// Suzanna’s editable story script. Replace dist/story.js and republish.\nwindow.FOREST_STORY = '+JSON.stringify(story,null,2)+';\n'],{type:'text/javascript'}));const a=document.createElement('a');a.href=url;a.download='story.js';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);$('studio-status').textContent='Exported the saved script. Save a line before exporting its changes.';};
updateWorld();


function reflowDialogue(){if(!currentNode||$('dialogue').hidden)return;const wasTyping=typing;const offset=pages.slice(0,pageIndex).join('').length;clearTyping();splitPages();let sum=0;pageIndex=0;for(let i=0;i<pages.length;i++){if(sum+pages[i].length>offset){pageIndex=i;break;}sum+=pages[i].length;pageIndex=i;}renderPage();if(!wasTyping&&typing)finishLine();}
let reflowTimer;window.addEventListener('resize',()=>{clearTimeout(reflowTimer);reflowTimer=setTimeout(reflowDialogue,160);});
document.fonts?.ready.then(reflowDialogue);
