// Preserve real Studio customizations while replacing unedited legacy defaults.
// Legacy Studio stored the entire old story. The current format stores only changes.
(() => {
  const legacyDefaults = {
  "recoverySeconds": 12,
  "arrival": "Welcome, {name}. You have come from Singapore to help us care for this fictional Southeast Asian forest. Today, you are a Forest Guardian. Listen closely: every choice leaves a trace.",
  "pip": "Over here! I am Pip. These trees are my kitchen, bedroom, and favourite lookout. Before we set off, what would you like to know?",
  "scheme": "Hehehe… shh! Engines ready. Matches ready. By sunset this whole patch will be smoke and stumps, and that ranger will be too slow to stop a genius like me. Brilliant. Absolutely brilliant. Just like me.",
  "scheme-caught": "I heard every word. Whatever you are plotting, I am going to stop it.",
  "scheme-offer": "Spying on ME? How adorable. Listen, {name}: everyone who stands against me ends up crying in the ashes. Kneel, join my side, and maybe I will let you keep one tiny tree. Maybe.",
  "scheme-refuse": "Join you? Never. I would rather plant a thousand trees by hand.",
  "scheme-threat": "Then crawl back to your ranger, little worm. Enjoy the trees while they last. I already own this forest. It just does not know it yet.",
  "pip-home": "Fruit to eat. Big trees to shelter in. A forest full of connections! I am glad you asked, {name}. Let us make sure the next generation has a home here too.",
  "guardian": "A Guardian notices problems and gets the right help. Land, water, and wildlife are connected. What happens here matters beyond one trail. Now… do you hear that engine?",
  "clearing": "Out of my way, peasants. Bow before ^%?#\"!, the greatest mind this forest has ever suffered! I represent harmful habits, not a real person. My plan? Cut every tree and burn the patch. Quick space, quick results. And you, {name}? You are a speck. A nothing.",
  "clearing::0": "Well, if it is not the little spy. Did you really think you could scare ME, {name}? I am ^%?#\"!, and I represent harmful habits, not a real person. I will cut every tree and burn the patch. Quick space, quick results. Nobody tells me no.",
  "rival-first": "Watch me. You will not lay one match on this forest while I am standing here.",
  "rival-first::0": "I knew you were up to something. You will not lay one match on this forest while I am standing here.",
  "rival-sneer": "Ha! Did you hear that? The tiny Guardian thinks it can stop ME. I have flattened bigger forests than this before breakfast and laughed the whole time. Go home before you embarrass yourself, little hero.",
  "rival-sneer::0": "Ha! Brave words from a Guardian who hides behind bushes. I have flattened bigger forests than this before breakfast and laughed the whole time. Run along, little hero.",
  "clear-choice": "That is slash-and-burn clearing. Trees and shelter would disappear, and smoke would enter the air. ^%?#\"! is glaring at you, waiting for your answer. What do you say?",
  "clear-safe": "My lookout is still here! Protecting an existing forest keeps the homes that young seedlings cannot replace overnight.",
  "clear-foiled": "NO! You dare ruin MY masterpiece? Me, the most brilliant mind in the forest, beaten by a beginner? Mark my words, {name}: I will make you regret this. I always get my revenge.",
  "clear-retort": "Good. Remember my face, because I will be there every single time you try.",
  "clear-loss": "My lookout… it is gone. The smoke stings, and there is less food and shelter. Even if we plant new trees later, this mature habitat will take many years to return.",
  "clear-gloat": "Ha ha ha! Look at it burn! Smell that? That is the smell of me winning. Some Guardian you turned out to be. You did my dirty work for me, {name}. Pathetic.",
  "clear-vow": "Stop laughing. I made a mistake, but I will never fall for your shortcuts again. This is not over.",
  "peat-intro": "The trail reaches a peatland. Peat is partly decomposed plant material that builds up in wet ground over a long time. Keeping its water is part of keeping it healthy.",
  "peat-choice": "You AGAIN, {name}? Ugh, like a mosquito that will not go away. This soggy ground is beneath me. I will dig a drainage ditch, drain it bone dry, and make the land easier to use. Go on. Try and stop a genius.",
  "peat-safe": "The water stays. Wet conditions slow peat decomposition and reduce its vulnerability to fire. Protecting peatland now avoids damage that could be very difficult to repair.",
  "peat-foiled": "Ugh! You and your precious puddles! Do you know who I am? I am a visionary! And you keep stomping on my brilliant plans like a clumsy little beetle.",
  "peat-retort": "And every time you try to wreck this forest, I will be standing right in your path.",
  "peat-dry": "The water table drops. Exposed peat dries and decomposes, releasing stored carbon. Drainage does not automatically start a fire—but dry peat is more vulnerable if ignition occurs. Remember this choice.",
  "peat-gloat": "Dry as a biscuit, and all thanks to you! Admit it, {name}: deep down you want to be just like me. Everyone does. I am simply that magnificent.",
  "peat-vow": "I am nothing like you. Laugh while you can. I am watching every move you make.",
  "name-clue": "Psst, {name}! Look what fell out of his coat while he was busy bragging. A shiny little name badge! It says… H-A-Y-A-T-E.",
  "name-reveal": "Hayate. So THAT is your real name. Not so mysterious now, are you, Hayate?",
  "name-rage": "Give that back! How DARE you read that! I am ^%?#\"!, the King of Shortcuts, the… ugh. Fine. Yes. I am Hayate. Remember that name, {name}, because soon every forest in the land will whisper it in fear.",
  "name-burn": "Oh, I will remember it, Hayate. Hayate, the King of Shortcuts? More like Hayate, the King of Litter.",
  "ember-intro": "Wait! Someone left a smouldering cigarette beside the trail. Hayate sneers at you: “Leave it, Guardian. I left it there on purpose. Too scared to walk past my little gift?” What will you do?",
  "ember-safe": "Thank you for telling me. It has been safely extinguished and put in a suitable disposal container. Preventing ignition protects habitat. If you see a wildfire, stay away and alert a trusted adult or local authorities.",
  "ember-foiled": "You ran off to tell on me AGAIN? You whiny, meddling little pest! I am the most important person in this forest, and you keep treating me like a common litterbug!",
  "ember-retort": "If doing my job annoys you, good. Keep your tiny things out of my forest.",
  "ember-outcome": "The ember changes the story.",
  "ember-outcome::0": "The ember ignites dry vegetation in this branch. Your earlier choices left drier fuel, and fire damages more habitat. We stay back and call trained responders. A cigarette can ignite dry vegetation under suitable conditions; it does not do so every time.",
  "ember-outcome::1": "This time the cigarette does not ignite the damp vegetation. That is not a guarantee for another place or day: in suitable dry, hot, or windy conditions, a smouldering cigarette can start a fire. We arrange safe disposal. Leaving it was still a risk.",
  "ember-taunt": "See? Nothing happened. Because I am always right. Admit it, {name}: you and I make a perfect team. Well, I am perfect. You are just the team.",
  "ember-taunt::0": "Oh, do not look at me like that, {name}! You walked right past it too. Delicious, is it not? Shortcuts always win. I always win.",
  "ember-vow": "We are not a team, and we never will be. That was luck, not a plan.",
  "ember-vow::0": "We are NOT a team. I will help fix what I helped break, and then I am coming for every shortcut you have.",
  "reckoning": "So, little Guardian. Here we are again, just you and me. Look at this mess. Beautiful, is it not? Whatever you choose now, I will still be out there, laughing, with my next shortcut ready.",
  "restore-choice": "There is—but a green-looking forest is not always a repaired ecosystem. We must address the causes. Which plan will you support?",
  "restoration": "Our team protects surviving habitat and stops the damaging practices. Where needed, specialists restore water levels and native vegetation. Watch a compressed timeline unfold. Real recovery can take years; lost peat and some biodiversity may never fully return.",
  "quick-fix": "A few seedlings help, but they cannot stop burning or fix a drained peatland on their own. The causes remain. Even where you prevented damage earlier, leaving harmful practices in place puts the future at risk.",
  "pip-return": "There is room for hope, {name}. Some life can return, but seedlings are not old trees and lost peat is not replaced. Keep caring for this place.",
  "pip-return::0": "You listened to me at the beginning, {name}. Now you have listened to the forest too. Some life can return, but seedlings are not old trees and lost peat is not replaced. Keep caring for this place.",
  "final-faceoff": "A few seedlings? Ha ha ha! My shortcuts are still everywhere. You call that winning, {name}? This forest belongs to ME, and every tree you plant is just more fuel for my next plan.",
  "final-faceoff::0": "Rewetting? Native habitat? You have undone my genius, {name}! I hate it. I hate YOU. Nobody beats me. This is not over. I will be back, bigger and badder than ever!",
  "final-retort": "It is not over. I will be back, and next time I will stop the causes, not just cover them up.",
  "final-retort::0": "It is over for your shortcuts here. Wherever you go next, a Guardian will be waiting for you.",
  "closing": "My choices shaped this forest. Protecting life means noticing the connections—and acting before the damage is done."
};
  const schemaVersion = 1;

  function defaults(story) {
    const result = { recoverySeconds: story.recoverySeconds };
    for (const [id, node] of Object.entries(story.nodes)) {
      result[id] = node.text;
      node.variants?.forEach((variant, index) => {
        result[id + '::' + index] = variant.text;
      });
    }
    return result;
  }

  function valid(key, value, base) {
    if (!Object.hasOwn(base, key)) return false;
    if (key === 'recoverySeconds') {
      return Number.isFinite(value) && value >= 6 && value <= 45;
    }
    return typeof value === 'string' && !!value.trim() && value.length <= 2500;
  }

  function normalize(saved, original) {
    const base = defaults(original);
    const wrapped = saved?.schemaVersion === schemaVersion;
    const source = wrapped ? saved.edits : saved;
    const edits = {};
    if (source && typeof source === 'object' && !Array.isArray(source)) {
      for (const [key, value] of Object.entries(source)) {
        if (!valid(key, value, base)) continue;
        if (!wrapped && Object.hasOwn(legacyDefaults, key) && value === legacyDefaults[key]) continue;
        if (value !== base[key]) edits[key] = value;
      }
    }
    return { schemaVersion, revision: original.revision || '', edits };
  }

  function apply(story, saved) {
    for (const [key, value] of Object.entries(saved.edits)) {
      if (key === 'recoverySeconds') {
        story.recoverySeconds = value;
        continue;
      }
      const [id, index] = key.split('::');
      if (index === undefined) story.nodes[id].text = value;
      else story.nodes[id].variants[Number(index)].text = value;
    }
  }

  function capture(story, original) {
    // Wrapped input is deliberate customization; legacy-default filtering applies only on migration.
    return normalize({ schemaVersion, edits: defaults(story) }, original);
  }

  window.ForestStoryEdits = { normalize, apply, capture };
})();
