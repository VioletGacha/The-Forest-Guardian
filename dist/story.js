// Suzanna: edit dialogue, choices, and branch links here. {name} is the player.
// Extended edition: the same five decisions and 48 paths, with longer character scenes.
window.FOREST_STORY = {
  "baseline": 96,
  "damage": {
    "burned": 24,
    "drained": 14,
    "fire": 22
  },
  "recoverySeconds": 12,
  "characters": {
    "maya": {
      "name": "Ranger Maya",
      "role": "Your anxious, high-energy guide",
      "pitch": 320,
      "color": "#dca76c",
      "bubble": "neutral",
      "defaultPose": "standing",
      "talkingPose": "standing",
      "poses": {
        "standing": {
          "src": "assets/ranger-maya-mirrored.png",
          "viewBox": [
            778,
            112,
            699,
            1265
          ],
          "size": [
            2048,
            1423
          ]
        }
      }
    },
    "pip": {
      "name": "Pip",
      "role": "A frightened hornbill, out of his depth",
      "pitch": 650,
      "color": "#e5c75c",
      "bubble": "neutral",
      "defaultPose": "standing",
      "talkingPose": "standing",
      "poses": {
        "standing": {
          "src": "assets/pip-hornbill.png",
          "viewBox": [
            10,
            0,
            191,
            196
          ],
          "size": [
            211,
            196
          ]
        }
      }
    },
    "careless": {
      "name": "^%?#\"!",
      "revealedName": "Hayate",
      "role": "Self-crowned King of Shortcuts",
      "pitch": 175,
      "color": "#b9a3c8",
      "bubble": "villain",
      "defaultPose": "standing",
      "talkingPose": "standing",
      "poses": {
        "standing": {
          "src": "assets/captain-careless.png",
          "viewBox": [
            631,
            162,
            990,
            1361
          ],
          "size": [
            2360,
            1640
          ]
        }
      }
    },
    "you": {
      "name": "You",
      "role": "A new Forest Guardian",
      "pitch": 430,
      "color": "#a7c77c",
      "bubble": "hero",
      "defaultPose": "thinking",
      "talkingPose": "talking",
      "poses": {
        "thinking": {
          "src": "assets/player-guardian.png",
          "viewBox": [
            0,
            0,
            862,
            1824
          ],
          "size": [
            862,
            1824
          ]
        },
        "talking": {
          "src": "assets/hero-talking.png",
          "viewBox": [
            952,
            306,
            521,
            1304
          ],
          "size": [
            2360,
            1640
          ]
        }
      }
    }
  },
  "chapters": [
    "The quiet trail",
    "The clearing",
    "Water beneath our feet",
    "One small ember",
    "What we leave behind"
  ],
  "nodes": {
    "arrival": {
      "chapter": 0,
      "speaker": "maya",
      "text": "Oh! You are here! Right, welcome, {name}! I am Ranger Maya. Badge? Check. Water? Check. Calm, professional introduction? Almost! You have come from Singapore to visit this fictional Southeast Asian forest. Everything is connected here: the trees, the water, the wildlife. That means one bad decision can travel much farther than you expect. Sorry! That sounded ominous. I meant: we will look after one another. Stay on the trail, and please tell me if anything feels wrong.",
      "next": "arrival-extended-1"
    },
    "pip": {
      "chapter": 0,
      "speaker": "pip",
      "text": "My kitchen is in these trees. My bedroom too. And my lookout, although I have not been very brave about using it lately. Every loud sound makes me hide before I can see what caused it. Maya says a Guardian knows how to help. I hope she is right, because I mostly know how to panic. Before we go any farther, who would you like to talk to? I can try to explain my home. Maya might have an actual plan.",
      "choices": [
        {
          "label": "Ask Pip about his forest home.",
          "say": "Pip, show me what makes this forest your home.",
          "effects": {
            "bond": true
          },
          "next": "pip-home",
          "journal": "You listened to Pip. He trusts you with his forest home."
        },
        {
          "label": "Ask Maya what a Guardian does.",
          "say": "Maya, how can I help protect this place?",
          "effects": {
            "bond": false
          },
          "next": "guardian",
          "journal": "You asked Maya how to become a Forest Guardian."
        },
        {
          "label": "Follow the sneaky whispering behind the trees.",
          "say": "Wait. Someone is whispering behind those trees. I am going to find out who.",
          "effects": {
            "bond": false,
            "spied": true
          },
          "next": "scheme",
          "journal": "You caught ^%?#\"! scheming in the shadows. Now you know your rival."
        }
      ]
    },
    "scheme": {
      "chapter": 0,
      "speaker": "careless",
      "text": "Hehehe. Engines ready, matches ready, a perfect little forest waiting to become a perfect little shortcut. Maya will fuss over her safety checklist while I finish the job. They always do. All that caring, all that trembling, and none of it changes a thing. By sunset there will be smoke and stumps, and everyone will know a greater mind passed through. Mine. Obviously mine. I should write that down. It deserves a plaque.",
      "next": "scheme-caught"
    },
    "scheme-caught": {
      "chapter": 0,
      "speaker": "you",
      "partner": "careless",
      "text": "Keep talking. You are doing a wonderful job of explaining exactly why nobody should trust you. I heard the engine. I heard the plan. And I heard you laughing about Maya being too scared to stop it. You are not clever because you found people who care. You are just counting on them being kinder than you.",
      "next": "scheme-offer"
    },
    "scheme-offer": {
      "chapter": 0,
      "speaker": "careless",
      "text": "Spying on ME? How adorable. Come closer to my way of thinking, {name}. Not my boots; I dislike pests near my boots. Join me and you will not have to do any of the tedious caring. Everyone who refuses me ends up weeping over what they could not save. I might even let you keep one tree. A small one. Something suitable for a small hero.",
      "next": "scheme-offer-extended-1"
    },
    "scheme-refuse": {
      "chapter": 0,
      "speaker": "you",
      "partner": "careless",
      "text": "Join you? Never. I would rather do honest work slowly than spend a single easy afternoon pretending your cruelty is intelligence. Keep your little prize. I am going back to Maya with every word you said, and the next time you see me, remember that I chose to stand against you before you ever learned my name.",
      "next": "scheme-threat"
    },
    "scheme-threat": {
      "chapter": 0,
      "speaker": "careless",
      "text": "Then crawl back to your ranger, little worm. Tell her whatever makes you feel important. I already own this forest; it just has not learned that yet. And when you come back with that righteous look on your face, I will be waiting. I want to see the precise moment you realise your pretty words are not enough.",
      "next": "scheme-threat-extended-1"
    },
    "pip-home": {
      "chapter": 0,
      "speaker": "pip",
      "text": "This tree gives me fruit, that hollow keeps the rain off, and the big branch is where I used to watch the trail. Used to. I tried keeping watch this morning, heard a twig snap, and hid until lunch. I cannot guard any of it. I cannot even carry enough twigs to repair my own nest without dropping half of them. I am glad you asked, {name}, but I do not have anything impressive to show you. Just a home I cannot protect.",
      "next": "pip-home-extended-1"
    },
    "guardian": {
      "chapter": 0,
      "speaker": "maya",
      "text": "A Guardian notices problems and gets the right help. Not a lone hero running at fire, not somebody trying to prove a point! Land, water, wildlife: all connected. I can explain that part. I am much less good at sounding calm when someone starts an engine behind us. There! You hear it too, right? Everybody stop. Well, do not freeze! Stay together. We are going to look from a safe distance before anybody makes a move.",
      "next": "guardian-extended-1"
    },
    "arrival-extended-1": {
      "chapter": 0,
      "speaker": "you",
      "text": "You have checked your bag three times. Are you expecting something to happen? I came to help, Maya, not to watch you pretend you are fine. If there is something I should know, tell me now.",
      "next": "arrival-extended-2",
      "partner": "maya"
    },
    "arrival-extended-2": {
      "chapter": 0,
      "speaker": "maya",
      "text": "Was it three? Oh dear. I heard an engine earlier where there should not be one. It might be nothing! It might be something. I do not like not knowing. We will stay together, keep our distance from trouble, and contact the right people if we need help. That is the plan. A good plan. I am sticking to it.",
      "next": "arrival-extended-3"
    },
    "arrival-extended-3": {
      "chapter": 0,
      "speaker": "pip",
      "text": "H-hello? Up here! No, lower. I tried to make an impressive entrance and got my wing tangled in a twig. Please do not laugh. I am Pip. I live here, so I ought to be useful. I ought to know exactly what to do. Unfortunately, knowing where the fruit grows is most of what I can manage.",
      "next": "pip"
    },
    "pip-home-extended-1": {
      "chapter": 0,
      "speaker": "you",
      "text": "You do not have to make a speech, Pip. Show me the hollow. Show me what you would lose. That is more real than somebody pointing at a map and calling this place empty.",
      "next": "pip-home-extended-2",
      "partner": "pip"
    },
    "pip-home-extended-2": {
      "chapter": 0,
      "speaker": "pip",
      "text": "I can do that! Probably. The hollow is… wait. That is the wrong tree. I know it when I am flying, not when somebody is watching me. Oh, this is awful. I have lived here all my life and now I cannot even lead you ten steps without getting confused.",
      "next": "pip-home-extended-3"
    },
    "pip-home-extended-3": {
      "chapter": 0,
      "speaker": "maya",
      "text": "Easy! No rushing, no climbing after him. We can look from the trail. Pip, breathe. {name}, keep him close. I will check the route. Again. I know, I know! But being nervous is better than charging into something unsafe.",
      "next": "guardian"
    },
    "guardian-extended-1": {
      "chapter": 0,
      "speaker": "pip",
      "text": "I could fly ahead! I could find out who it is! I… no. It is getting louder. I cannot. My wings are shaking and I keep imagining the branches falling. I am sorry. I offered before I remembered how frightened I was.",
      "next": "guardian-extended-2"
    },
    "guardian-extended-2": {
      "chapter": 0,
      "speaker": "you",
      "text": "Then stay with Maya. I am not sending you towards an engine just because you feel guilty. Whoever is making that noise can explain themselves from where we are standing.",
      "next": "clearing",
      "partner": "pip"
    },
    "scheme-offer-extended-1": {
      "chapter": 0,
      "speaker": "you",
      "text": "You want me to trade an entire forest for permission to keep a souvenir. That is your grand offer? You must be terrified of people saying no if you need to dress obedience up as a prize.",
      "next": "scheme-offer-extended-2",
      "partner": "careless"
    },
    "scheme-offer-extended-2": {
      "chapter": 0,
      "speaker": "careless",
      "text": "Terrified? Of you? I am giving you a chance to be remembered as something other than the fool who stood in my way. You are welcome to mistake my generosity for fear. It will make your disappointment much more entertaining.",
      "next": "scheme-offer-extended-3"
    },
    "scheme-offer-extended-3": {
      "chapter": 0,
      "speaker": "you",
      "text": "Then enjoy this disappointment: I heard you, I understand you, and I still despise what you are offering. You do not get to buy my silence with a branch.",
      "next": "scheme-refuse",
      "partner": "careless"
    },
    "scheme-threat-extended-1": {
      "chapter": 0,
      "speaker": "you",
      "text": "Remember this moment instead. You had every opportunity to leave these trees alone. You chose to threaten them because you like being feared. If there is one thing I will not give you, it is the satisfaction of calling that greatness.",
      "next": "scheme-threat-extended-2",
      "partner": "careless"
    },
    "scheme-threat-extended-2": {
      "chapter": 0,
      "speaker": "maya",
      "text": "There you are! Oh, thank goodness. I was two seconds away from three different bad ideas. Did he threaten you? No, tell me as we walk back. Not closer to him. Back. We need distance, a clear route, and somebody who can actually stop that machinery.",
      "next": "scheme-threat-extended-3"
    },
    "scheme-threat-extended-3": {
      "chapter": 0,
      "speaker": "pip",
      "text": "I was supposed to watch your back. I looked away because his laugh frightened me. Then I could not see you at all. I did not even manage the one thing I said I would do. Please do not leave me to keep watch again.",
      "next": "guardian"
    },
    "clearing": {
      "chapter": 1,
      "speaker": "careless",
      "text": "Out of my way, peasants. Bow before ^%?#\"!, the greatest mind this forest has ever suffered! I represent harmful habits, not a real person. I see trees, I see wasted space, and I see a quick way to make that space useful to me. Cut the patch. Burn it. No waiting. No sentimental little speeches. And you, {name}? You are the delay between my excellent idea and my excellent result.",
      "variants": [
        {
          "when": "spied",
          "text": "The little spy returns! Did you bring your trembling ranger to make a speech for you, {name}? I am ^%?#\"!, and I represent harmful habits, not a real person. You heard my plan. Now watch how little your outrage changes it. Cut the patch. Burn it. Quick space, quick results. I do not repeat myself for beginners; consider this a special humiliation."
        }
      ],
      "next": "rival-first"
    },
    "rival-first": {
      "chapter": 1,
      "speaker": "you",
      "partner": "careless",
      "text": "I can hear how much you enjoy that performance. Every insult, every pause waiting for someone to flinch. You do not speak like a genius. You speak like someone who cannot bear a room where they are not the loudest thing in it. These trees are not your audience, and I am not here to applaud.",
      "variants": [
        {
          "when": "spied",
          "text": "You were uglier in the shadows because you thought nobody could hear you. Now you have an audience and a title, and somehow you expect me to be impressed. I heard the real plan. I am still here. You will not make me admire it by saying it louder."
        }
      ],
      "next": "rival-sneer"
    },
    "rival-sneer": {
      "chapter": 1,
      "speaker": "careless",
      "text": "The tiny Guardian thinks it can stop ME. Precious. I have flattened bigger forests than this before breakfast. Do you know what I remember about them? Nothing. That is the difference between us. You carry every leaf as if it were a tragedy. I move on. Go home before I teach you how expensive all that caring becomes.",
      "variants": [
        {
          "when": "spied",
          "text": "Brave words from a Guardian who hides behind bushes. You overheard a plan and mistook that for stopping it. I have flattened bigger forests than this before breakfast and forgotten their names by lunch. You will remember this one forever. That is how I know you are the weaker of us."
        }
      ],
      "next": "rival-sneer-extended-1"
    },
    "clear-choice": {
      "chapter": 1,
      "speaker": "maya",
      "text": "Right! Deep breath. That is slash-and-burn clearing, and it means losing trees and shelter while smoke fills the air. We are not confronting machinery or stepping into a burning patch. We can reject it and seek the proper help. My voice is shaking; the facts are not. He is waiting for your answer, {name}. Please think about what remains after the flames, not just how quickly the job is finished.",
      "choices": [
        {
          "label": "Protect the standing forest. Reject burning.",
          "say": "No. Keep the standing forest. We will seek the right help to stop this clearing, and I will not let your insults make destruction sound reasonable.",
          "effects": {
            "burned": false
          },
          "next": "clear-safe",
          "journal": "You stopped slash-and-burn clearing. Mature habitat stayed intact."
        },
        {
          "label": "Accept the shortcut. Let the clearing happen.",
          "say": "I am tired of arguing. Let the clearing happen. The shortcut sounds easier right now, even if I hate being the one who gives you what you want.",
          "effects": {
            "burned": true
          },
          "next": "clear-loss",
          "journal": "You accepted burning. Trees were lost, smoke increased, and wildlife left."
        }
      ],
      "choicePartner": "careless"
    },
    "clear-safe": {
      "chapter": 1,
      "speaker": "pip",
      "text": "It is still there. My tree is still there! I thought I would feel brave when somebody stopped him, but I am just shaking harder. I did not stop anything. I could not even finish a sentence. You kept the mature habitat standing, {name}, and no little seedling could replace it overnight. I wish I had helped. I am mostly relieved that you did.",
      "next": "clear-safe-extended-1"
    },
    "clear-foiled": {
      "chapter": 1,
      "speaker": "careless",
      "text": "NO! You dare ruin MY masterpiece? A beginner, a fluttering nuisance, a temporary visitor! And they listened to you. That is the part I cannot stand. I was the one with the plan. I was the one who was supposed to decide. Mark my words, {name}: I will remember your face long after you wish you had stayed out of my way.",
      "next": "clear-foiled-extended-1"
    },
    "clear-retort": {
      "chapter": 1,
      "speaker": "you",
      "partner": "careless",
      "text": "Good. Now there is something we both understand. I hate what you are trying to make normal. You hate being stopped. I am not going to pretend that makes us friends with different opinions. It makes us enemies over something worth defending. And I will keep choosing the forest over your approval.",
      "next": "peat-intro"
    },
    "clear-loss": {
      "chapter": 1,
      "speaker": "pip",
      "text": "My lookout… it is gone. I thought I could collect one twig from the nest before the fire reached it, but Maya pulled me back. She was right. I could not have saved it. I cannot fly into that smoke. I cannot even remember where the hollow was now. There is less food, less shelter, and years of growing lost in one awful moment. Please tell me where to go, {name}. I do not know.",
      "next": "clear-loss-extended-1"
    },
    "clear-gloat": {
      "chapter": 1,
      "speaker": "careless",
      "text": "Ha ha ha! Look at it burn. Smell that? That is the smell of me winning. You stood there hating me, {name}, and still handed me exactly what I asked for. Not so different when the pressure arrives, are we? Your bird can sob into the ashes if he likes. His home was never as important to you as ending the argument. You proved it.",
      "next": "clear-gloat-extended-1"
    },
    "clear-vow": {
      "chapter": 1,
      "speaker": "you",
      "partner": "careless",
      "text": "Stop laughing. There will not be a new forest by morning and I know it. That is why I am going to remember this, not dress it up as progress. I hate how easily you found my weak moment. I hate that I gave you one. But I can still choose what I do next, and you do not get to own that too.",
      "next": "peat-intro"
    },
    "rival-sneer-extended-1": {
      "chapter": 1,
      "speaker": "you",
      "text": "I would rather remember what mattered than brag about forgetting what I destroyed. You call everyone small so you never have to admit that their lives count. I hate that about you. I hate how proud you are of it.",
      "next": "rival-sneer-extended-2",
      "partner": "careless"
    },
    "rival-sneer-extended-2": {
      "chapter": 1,
      "speaker": "careless",
      "text": "There it is. Hatred. Much more honest than your Guardian speech. You are not above me, {name}. You just need a noble-sounding reason to enjoy telling somebody else what to do.",
      "next": "rival-sneer-extended-3"
    },
    "rival-sneer-extended-3": {
      "chapter": 1,
      "speaker": "you",
      "text": "No. You want obedience. I want you to stop hurting a place that cannot argue back. If those look the same to you, that is another thing broken in your idea of greatness.",
      "next": "rival-sneer-extended-4",
      "partner": "careless"
    },
    "rival-sneer-extended-4": {
      "chapter": 1,
      "speaker": "careless",
      "text": "Then prove it. Stop glaring at me and make a decision. Everyone is waiting for you now. One uncertain little hero, a ranger who cannot stop fidgeting, and a bird who cannot even keep his beak shut.",
      "next": "rival-sneer-extended-5"
    },
    "rival-sneer-extended-5": {
      "chapter": 1,
      "speaker": "pip",
      "text": "I was trying to say something. Something brave. I practised it in my head and now all the words are gone. Please do not make me stand in front of him. I cannot. I cannot even look at him when he laughs.",
      "next": "clear-choice"
    },
    "clear-safe-extended-1": {
      "chapter": 1,
      "speaker": "maya",
      "text": "Yes! Good! The standing forest stays. I am contacting the appropriate people and keeping us back while the clearing is stopped. Nobody tries to grab a tool. Nobody chases him. Oh, I want to celebrate and hide behind a tree at the same time. We will settle for staying safe.",
      "next": "clear-safe-extended-2"
    },
    "clear-safe-extended-2": {
      "chapter": 1,
      "speaker": "you",
      "text": "Look at Pip. You cannot even frighten him into defending himself and you still needed to make him feel smaller. Are you proud of that too? Is every frightened thing another excuse for you to feel important?",
      "next": "clear-foiled",
      "partner": "careless"
    },
    "clear-foiled-extended-1": {
      "chapter": 1,
      "speaker": "you",
      "text": "Then remember it properly. Not a pest, not a speck, not whatever helps your pride survive the afternoon. I am the person who said no, and the forest is still here. You can hate me as much as you like. It does not make you right.",
      "next": "clear-foiled-extended-2",
      "partner": "careless"
    },
    "clear-foiled-extended-2": {
      "chapter": 1,
      "speaker": "careless",
      "text": "I do hate you. Your patience, your self-important little badge, the way you stand there as if I owe these trees an apology. Do not mistake one obstruction for victory. I am very good at finding another way.",
      "next": "clear-retort"
    },
    "clear-loss-extended-1": {
      "chapter": 1,
      "speaker": "maya",
      "text": "Back! Everybody back. Away from the smoke. No rescuing nests, no proving anything. I am calling the appropriate responders. Oh, this is bad. This is really bad. Pip, stay where I can see you. {name}, stay with us. We can be angry later. First we get clear of the danger.",
      "next": "clear-loss-extended-2"
    },
    "clear-loss-extended-2": {
      "chapter": 1,
      "speaker": "you",
      "text": "I heard him promise an easy answer and I let exhaustion make the decision for me. Pip, I cannot call that somebody else’s fault. I said yes. The part of this that belongs to me is going to stay with me.",
      "next": "clear-gloat",
      "partner": "pip"
    },
    "clear-gloat-extended-1": {
      "chapter": 1,
      "speaker": "you",
      "text": "Do not use his grief as a trophy. I made a terrible choice. That does not give you permission to enjoy it, and it does not make your cruelty clever. You wanted this long before I was tired enough to agree.",
      "next": "clear-gloat-extended-2",
      "partner": "careless"
    },
    "clear-gloat-extended-2": {
      "chapter": 1,
      "speaker": "careless",
      "text": "Listen to the excuses forming. You want your hatred of me to wash your own hands clean. It will not. Every time Pip looks at that empty patch, he can remember that his Guardian gave permission. I barely had to lift a finger.",
      "next": "clear-gloat-extended-3"
    },
    "clear-gloat-extended-3": {
      "chapter": 1,
      "speaker": "you",
      "text": "You are right about one thing: I cannot erase my answer. I am not asking to. I will face what I did without turning it into something beautiful, which is more honesty than you have shown all day.",
      "next": "clear-gloat-extended-4",
      "partner": "careless"
    },
    "clear-gloat-extended-4": {
      "chapter": 1,
      "speaker": "careless",
      "text": "How touching. Accountability. Another word that lets you feel superior while the trees disappear. Keep practising it, {name}. I am sure it will grow you a new forest by morning.",
      "next": "clear-vow"
    },
    "peat-intro": {
      "chapter": 2,
      "speaker": "maya",
      "text": "All right! New part of the trail. New breath. I can do this. This is peatland: partly decomposed plant material builds up in wet ground over a very long time. Water is part of what protects it. Sorry, I keep glancing behind us. I am worried he will follow. We will stay on the firm trail, not wander onto uncertain ground. Tell me if you hear his voice before I do.",
      "next": "peat-intro-extended-1"
    },
    "peat-choice": {
      "chapter": 2,
      "speaker": "careless",
      "text": "You AGAIN, {name}? Like a mosquito that learned to give speeches. This wet ground offends me. Drainage ditch, lower water, useful land. Simple. You will make it complicated because complicated lets you feel necessary. Go on, tell me how much you hate me before you choose. I enjoy watching you confuse anger with having a plan.",
      "next": "peat-dispute-1"
    },
    "peat-safe": {
      "chapter": 2,
      "speaker": "maya",
      "text": "The water stays. Yes! I needed one good breath today. Wet conditions slow peat decomposition and reduce vulnerability to fire. That does not mean a place is magically safe from every danger! It means protecting it now avoids damage that may be very hard to repair. I am telling the proper people what happened, and I am keeping our group well away from any work site.",
      "next": "peat-foiled"
    },
    "peat-foiled": {
      "chapter": 2,
      "speaker": "careless",
      "text": "You and your precious puddles! Do you know who I am? A visionary, reduced to arguing about mud with somebody who still needs a guide. I could have made this land obey me. Instead you have preserved a soggy monument to your own stubbornness. I hope you are satisfied with how tedious you are.",
      "next": "peat-foiled-extended-1"
    },
    "peat-retort": {
      "chapter": 2,
      "speaker": "you",
      "partner": "careless",
      "text": "Every time you try to wreck this forest, I will be in your way. Not because our rivalry makes me important. Because you have made it clear that a quiet refusal is the first thing you ignore. You wanted someone stubborn enough to remember you. Congratulations. You found them.",
      "next": "name-clue"
    },
    "peat-dry": {
      "chapter": 2,
      "speaker": "maya",
      "text": "The water table drops. Oh. I can see it. Exposed peat dries and decomposes, releasing stored carbon. Drainage does not automatically start a fire, but drier peat is more vulnerable if ignition occurs. Please remember that difference. I keep wanting to say we can fix it quickly. We cannot promise that. I am frightened enough without making promises the land cannot keep.",
      "next": "peat-gloat"
    },
    "peat-gloat": {
      "chapter": 2,
      "speaker": "careless",
      "text": "Dry as a biscuit. All thanks to you. You stand there hating my face and choosing my plans, {name}. It is a delightful contradiction. You do not have to like me to be useful to me. Every concession says more than your speeches ever could. Perhaps I should give you a little badge: Assistant to the King of Shortcuts.",
      "next": "peat-gloat-extended-1"
    },
    "peat-vow": {
      "chapter": 2,
      "speaker": "you",
      "partner": "careless",
      "text": "I am not going to claim I was secretly right. I let the water go. Maya told me what that meant. But I can face that without becoming proud of it, and you cannot even imagine the difference. Laugh while you can. I am still watching every move you make.",
      "next": "name-clue"
    },
    "name-clue": {
      "chapter": 2,
      "speaker": "pip",
      "text": "Something fell by your boots, {name}. I tried to pick it up, but my beak caught the strap and I dropped it again. Sorry. I do not know why I bothered. A shiny badge, I think. Letters on the back. H… A… I cannot read the rest while he is looking at me. Please take it. My feet have stopped working.",
      "next": "name-reveal"
    },
    "name-reveal": {
      "chapter": 2,
      "speaker": "you",
      "partner": "careless",
      "reveal": "careless",
      "text": "H-A-Y-A-T-E. Hayate. So that is the name under all the noise. Not a crown, not a string of symbols, not some grand title nobody else agreed to. Hayate. You hid something ordinary beneath a performance and expected everybody to tremble. I wonder how much of you is just that: a name you were afraid was not impressive enough.",
      "next": "name-rage"
    },
    "name-rage": {
      "chapter": 2,
      "speaker": "careless",
      "text": "Give that back! How DARE you read it! I am ^%?#\"!, the King of Shortcuts, the… Fine. Yes. Hayate. That is my name. You look far too pleased with yourself, {name}. Do you think a little name will make me smaller? Say it while you can still feel brave. Soon every forest in the land will whisper it in fear.",
      "next": "name-rage-extended-1"
    },
    "name-burn": {
      "chapter": 2,
      "speaker": "you",
      "partner": "careless",
      "text": "Hayate, the King of Shortcuts. More like the king of needing an audience. I will remember your real name, but not the way you want. I will remember someone who could not accept being told no, and how much of this forest you were willing to threaten. Now stop performing. We have work to do that does not involve flattering you.",
      "next": "ember-intro"
    },
    "peat-intro-extended-1": {
      "chapter": 2,
      "speaker": "pip",
      "text": "I know a shortcut through here. No, wait, I do not. That is where I got stuck last season. I should stop offering to lead us. Every time I try to help, somebody has to come and find me. I will stay at the back. Unless that is where he is.",
      "next": "peat-intro-extended-2"
    },
    "peat-intro-extended-2": {
      "chapter": 2,
      "speaker": "you",
      "text": "Stay beside Maya. I need you somewhere safe, not lost trying to make yourself useful. We already have enough trouble without another rescue. If you cannot lead, say so before somebody follows you.",
      "next": "peat-intro-extended-3",
      "partner": "pip"
    },
    "peat-intro-extended-3": {
      "chapter": 2,
      "speaker": "maya",
      "text": "Yes! Beside me. Not at the back. Excellent. Terrible shortcut avoided! Oh, there he is. Of course there he is. Right. I am going to explain the water levels, and nobody needs to shout. He is already shouting, isn’t he?",
      "next": "peat-choice"
    },
    "peat-dispute-1": {
      "chapter": 2,
      "speaker": "you",
      "partner": "careless",
      "text": "You keep calling the forest useless whenever it does something that does not serve you. Wet ground holds a history your ditch cannot replace. You are not simplifying anything. You are just throwing away the parts you refuse to understand.",
      "next": "peat-dispute-2"
    },
    "peat-dispute-2": {
      "chapter": 2,
      "speaker": "careless",
      "text": "There is that patient little voice again. I preferred you angry. At least then you stopped pretending your opinion was a lesson everybody needed. Admit it: you want to see me lose more than you want to think this through.",
      "next": "peat-dispute-3"
    },
    "peat-dispute-3": {
      "chapter": 2,
      "speaker": "you",
      "partner": "careless",
      "text": "I do want to see you lose. I want you to lose every excuse you use to call damage an achievement. That does not make the water less important. My feelings about you do not change what drainage does to peat.",
      "next": "peat-decision"
    },
    "peat-decision": {
      "chapter": 2,
      "speaker": "maya",
      "text": "He is trying to make this about the two of you. It is not! Well, it is also that, very loudly, but please remember the ground. Keeping water protects the peat. Draining it dries it and increases its vulnerability if ignition happens. Deep breath, {name}. Choose for the peatland, not for the argument.",
      "choices": [
        {
          "label": "Protect the peatland and its water levels.",
          "say": "Keep the water levels protected. You will not drain this peatland just to prove that nobody can refuse you.",
          "effects": {
            "drained": false
          },
          "next": "peat-safe",
          "journal": "You protected the peatland. Its water table stayed high."
        },
        {
          "label": "Allow the drainage ditch.",
          "say": "Allow the drainage. I am choosing the convenient ground, but do not mistake this for respect. I still do not trust you.",
          "effects": {
            "drained": true
          },
          "next": "peat-dry",
          "journal": "You allowed drainage. The peat dried, increasing its vulnerability to fire."
        }
      ],
      "choicePartner": "careless"
    },
    "peat-foiled-extended-1": {
      "chapter": 2,
      "speaker": "you",
      "text": "You say obey as if land owes you submission. It is water, not an admirer. It cannot insult your ego. It cannot praise your title. The only thing embarrassing you here is your need to turn every living system into proof that you are in charge.",
      "next": "peat-foiled-extended-2",
      "partner": "careless"
    },
    "peat-foiled-extended-2": {
      "chapter": 2,
      "speaker": "careless",
      "text": "Careful. You are starting to sound as though you know me. You do not. You know one plan you delayed. I would rather be hated for getting things done than loved for clutching at puddles and begging everything to stay the same.",
      "next": "peat-foiled-extended-3"
    },
    "peat-foiled-extended-3": {
      "chapter": 2,
      "speaker": "you",
      "text": "Then be hated for what you actually do. Do not call it progress and expect the people paying for it to smile. I am not protecting the water because I like arguing with you. I am arguing because you keep coming for it.",
      "next": "peat-retort",
      "partner": "careless"
    },
    "peat-gloat-extended-1": {
      "chapter": 2,
      "speaker": "you",
      "text": "Keep your badge. I am responsible for this answer, but I am not your assistant. There is a difference between admitting I was wrong and letting you turn that mistake into a permanent identity.",
      "next": "peat-gloat-extended-2",
      "partner": "careless"
    },
    "peat-gloat-extended-2": {
      "chapter": 2,
      "speaker": "careless",
      "text": "Is there? You are very keen on choosing which consequences count. The land does not care whether you agreed politely or with gritted teeth. Neither do I. I only care that you agreed.",
      "next": "peat-gloat-extended-3"
    },
    "peat-gloat-extended-3": {
      "chapter": 2,
      "speaker": "you",
      "text": "Then watch me carefully. Because the next answer is still mine to give. You do not own every future moment because I handed you this one. I hate you most when you pretend a person is nothing more than their worst choice.",
      "next": "peat-vow",
      "partner": "careless"
    },
    "name-rage-extended-1": {
      "chapter": 2,
      "speaker": "you",
      "text": "Hayate. There, I said it again. The sky did not fall. You did not become a legend. You became someone who dropped a badge and could not bear being seen without a title. I understand you a little better now, and I like you even less.",
      "next": "name-rage-extended-2",
      "partner": "careless"
    },
    "name-rage-extended-2": {
      "chapter": 2,
      "speaker": "careless",
      "text": "You do not get to talk to me like somebody you found in the street. I built that name into something people noticed. You have no idea how much I despise that look on your face. As if you have taken something from me.",
      "next": "name-rage-extended-3"
    },
    "name-rage-extended-3": {
      "chapter": 2,
      "speaker": "you",
      "text": "I took nothing you were entitled to. Your name was never an order. Your title was never permission. You wanted this to be personal? Fine. Hayate, I know exactly who I am refusing now.",
      "next": "name-rage-extended-4",
      "partner": "careless"
    },
    "name-rage-extended-4": {
      "chapter": 2,
      "speaker": "maya",
      "text": "Okay! Names discovered, tempers enormous, everybody still breathing! Let us keep that last part going. We are not closing the distance to him. Pip, you can hand the badge to the appropriate adult without shaking it into a puddle. Actually—never mind. I will take it.",
      "next": "name-burn"
    },
    "ember-intro": {
      "chapter": 3,
      "speaker": "pip",
      "text": "Wait. I cannot tell if that is smoke or just something I am scared of. There, beside the trail. A cigarette? It is still smouldering. I tried to call out but nothing came out. I cannot touch it. I cannot even get nearer. Hayate said he left it there on purpose, and now he is watching you instead of it. Please decide what to do, {name}. I have no useful answer.",
      "next": "ember-provocation",
      "emberScene": true
    },
    "ember-safe": {
      "chapter": 3,
      "speaker": "maya",
      "text": "Thank you for telling me. Really, thank you. I was talking too fast and you still heard the important bit. We kept everybody back while the appropriate adult safely extinguished it and put it in a suitable disposal container. If you see a wildfire, stay away and alert a trusted adult or local authorities. No heroics. I am thrilled that I get to say no heroics before something terrible happens.",
      "next": "ember-safe-extended-1"
    },
    "ember-foiled": {
      "chapter": 3,
      "speaker": "careless",
      "text": "You ran off to tell on me AGAIN? Whiny, meddling little pest. You took the smallest thing I offered and made it another excuse to deny me. I am the most important person in this forest and you keep treating me like a common litterbug. Say something. Do not stand there looking satisfied. I hate it when you look satisfied.",
      "next": "ember-foiled-extended-1"
    },
    "ember-retort": {
      "chapter": 3,
      "speaker": "you",
      "partner": "careless",
      "text": "If protecting this forest makes me the most annoying person you have ever met, I can live with that. Keep your gifts out of the trail, Hayate. Keep your excuses to yourself. And stop waiting for me to soften what I think of you just because hearing it bruises your pride.",
      "next": "reckoning"
    },
    "ember-outcome": {
      "chapter": 3,
      "speaker": "maya",
      "text": "We stay together, out of danger, while I check what is happening and contact the appropriate help. I wish worry alone could put an ember out. It cannot. We need action from the people equipped to handle it, not a frightened ranger making hopeful guesses.",
      "variants": [
        {
          "when": "fire",
          "text": "Back! Away from the fire! The ember has ignited dry vegetation in this branch. Earlier clearing or drainage left drier fuel, and more habitat is being damaged. I am calling trained responders. Pip, stay with us. {name}, do not approach it. A cigarette can ignite dry vegetation under suitable conditions; it does not do so every time. This time our earlier choices made the risk real. I am scared, but nobody is going to fight it to prove they are brave."
        },
        {
          "when": "noFire",
          "text": "Nothing has ignited this time. Oh, thank goodness. No—do not call it safe. The vegetation stayed damp in this branch, but another place or day could be different. Dry, hot or windy conditions can allow a smouldering cigarette to start a fire. We are keeping our distance and arranging safe disposal by the appropriate adult. I am relieved, not reassured. Leaving it was still a risk."
        }
      ],
      "next": "ember-taunt"
    },
    "ember-taunt": {
      "chapter": 3,
      "speaker": "careless",
      "text": "Nothing happened. Because I am always right. You can rehearse every dreadful possibility and the forest still declined to give you a tragedy. Admit it, {name}: you hate being wrong about me. You and I make a perfect team. Well, I am perfect. You are useful when you stop talking.",
      "variants": [
        {
          "when": "fire",
          "text": "Oh, do not look at me like that, {name}. You walked past it too. All that hatred and you still gave my little gift its chance. Delicious. You wanted to prove you were better than me and now you get to stand beside the smoke wondering what that means. I do not have that problem. I like the result."
        }
      ],
      "next": "ember-taunt-extended-1"
    },
    "ember-vow": {
      "chapter": 3,
      "speaker": "you",
      "partner": "careless",
      "text": "We are not a team. We never were. The fact that nothing caught this time does not make your plan good or my answer right. I will help get it safely dealt with, and I will remember that you thought frightening us was entertainment.",
      "variants": [
        {
          "when": "fire",
          "text": "We are NOT a team. I will help from safety and support the people dealing with what I helped put at risk. I will not pretend the damage is a misunderstanding. But I will not join you in admiring it either. You do not get my admiration, Hayate. Not now. Not ever."
        }
      ],
      "next": "reckoning"
    },
    "ember-provocation": {
      "chapter": 3,
      "speaker": "careless",
      "text": "My little gift. Not much to look at, is it? That is what makes you so amusing. Give you a grand machine and you make a speech. Give you a tiny ember and suddenly the whole world has to wait for your feelings. Leave it. Or run to Maya again. I want to see which kind of coward you are today.",
      "next": "ember-answer",
      "emberScene": true
    },
    "ember-answer": {
      "chapter": 3,
      "speaker": "you",
      "partner": "careless",
      "text": "You are watching my face as if the danger only matters when it makes me react. I hate that. You would rather be the centre of somebody’s worst day than an ordinary person who did the right thing without being noticed.",
      "next": "ember-mockery",
      "emberScene": true
    },
    "ember-mockery": {
      "chapter": 3,
      "speaker": "careless",
      "text": "And I hate how you keep trying to turn me into a lesson. Say my name, give your speech, tell your trembling guide. You still want an audience, {name}. You just want yours to clap for a nicer reason.",
      "next": "ember-boundary",
      "emberScene": true
    },
    "ember-boundary": {
      "chapter": 3,
      "speaker": "you",
      "partner": "careless",
      "text": "I do not need anybody to clap. I need you to stop mistaking someone else’s fear for proof that you matter. If all I do today is refuse to play that game with you, it will still be worth more than your title.",
      "next": "ember-safety",
      "emberScene": true
    },
    "ember-safety": {
      "chapter": 3,
      "speaker": "maya",
      "text": "Nobody touches it! Not you, not Pip. We stay at a safe distance and get the right adult or trained help. My hands are shaking, yes, but I know that part. An ember can ignite dry vegetation under suitable conditions. Not every time. Still a risk. Please do not let his taunting decide what happens next.",
      "choices": [
        {
          "label": "Tell Maya from a safe distance. Get it dealt with.",
          "say": "Maya, there is a smouldering cigarette. Please get the right help.",
          "effects": {
            "ignored": false
          },
          "next": "ember-safe",
          "journal": "You alerted Maya. The cigarette was safely extinguished and properly disposed of.",
          "partner": "maya"
        },
        {
          "label": "Leave it there and keep walking.",
          "say": "It is small. Let us leave it and carry on.",
          "effects": {
            "ignored": true
          },
          "next": "ember-outcome",
          "journal": "You left a smouldering cigarette. Earlier choices shape what happens next.",
          "partner": "careless"
        }
      ],
      "emberScene": true
    },
    "ember-safe-extended-1": {
      "chapter": 3,
      "speaker": "pip",
      "text": "I could not even fetch someone. I tried, turned round, and flew straight back because I was scared of being alone. By the time I returned, you had already told Maya. I am just taking up space while everybody else solves things. Can I stand near you until my wings stop shaking?",
      "next": "ember-safe-extended-2"
    },
    "ember-safe-extended-2": {
      "chapter": 3,
      "speaker": "you",
      "text": "Stand near Maya. We need you away from danger. Hayate can call it cowardice if he likes. I am finished letting him turn safe choices into something we have to apologise for.",
      "next": "ember-foiled",
      "partner": "pip"
    },
    "ember-foiled-extended-1": {
      "chapter": 3,
      "speaker": "you",
      "text": "Then look somewhere else. You left a smouldering cigarette beside living habitat on purpose. That is what you did. Your title cannot improve the sentence. You want to be treated as important? Start by accepting that your actions have consequences.",
      "next": "ember-foiled-extended-2",
      "partner": "careless"
    },
    "ember-foiled-extended-2": {
      "chapter": 3,
      "speaker": "careless",
      "text": "You want me humiliated. You can dress it up however you like, but you enjoyed saying my name while you told on me. You enjoyed seeing my plan taken away. Do not pretend you did not.",
      "next": "ember-foiled-extended-3"
    },
    "ember-foiled-extended-3": {
      "chapter": 3,
      "speaker": "you",
      "text": "I enjoyed knowing you could not use that ember anymore. I will not apologise for that. You keep trying to make my dislike of you more serious than the danger you caused. It is not. We can hate each other and still know which part needed stopping.",
      "next": "ember-retort",
      "partner": "careless"
    },
    "ember-taunt-extended-1": {
      "chapter": 3,
      "speaker": "you",
      "text": "No. You are not going to make every outcome into proof that you were right. Luck does not make a risk harmless, and harm does not make cruelty brilliant. I can take responsibility for walking away without handing you the right to call this a victory.",
      "next": "ember-taunt-extended-2",
      "partner": "careless"
    },
    "ember-taunt-extended-2": {
      "chapter": 3,
      "speaker": "careless",
      "text": "Responsibility again. You love that word when you want a way back into being the hero. What if there is no clean way back, {name}? What if Pip never looks at you the same? Can you still hate me so confidently when you have to see yourself as well?",
      "next": "ember-taunt-extended-3"
    },
    "ember-taunt-extended-3": {
      "chapter": 3,
      "speaker": "you",
      "text": "Yes. I can hate what you chose and regret what I chose at the same time. One does not cancel the other. That is the difference you keep refusing to understand, because understanding it would leave you without an excuse.",
      "next": "ember-taunt-extended-4",
      "partner": "careless"
    },
    "ember-taunt-extended-4": {
      "chapter": 3,
      "speaker": "pip",
      "text": "Please stop making me the proof in your argument. I do not know how to look at either of you right now. I cannot fix a fire. I cannot tell which words are going to make things worse. I just need somebody to tell me where I can stand without getting hurt.",
      "next": "ember-vow"
    },
    "reckoning": {
      "chapter": 4,
      "speaker": "careless",
      "text": "Here we are again, little Guardian. You look tired. Good. That bright certainty at the start was irritating. Whatever survived today, whatever did not, I have found a place in your head. You will remember my laugh whenever you come back here. I will be somewhere else with another shortcut. So tell me, {name}: how long can you keep caring before I wear you down?",
      "next": "reckoning-extended-1"
    },
    "restore-choice": {
      "chapter": 4,
      "speaker": "maya",
      "text": "Right! A plan. Not a miracle, a plan. A green-looking patch is not always a repaired ecosystem. We need to stop the causes, protect surviving habitat, restore water where appropriate, and support expert-led native restoration. I want to promise this will feel better immediately. I cannot. Some damage takes years; some may never fully recover. Please choose what helps the forest, not what makes us look finished today.",
      "choices": [
        {
          "label": "Address the causes: protect, rewet where needed, restore native habitat.",
          "say": "Stop further burning and drainage. Protect what remains, restore water levels where needed, and support expert-led native habitat restoration.",
          "effects": {
            "restored": true
          },
          "next": "restoration",
          "journal": "You chose to address the causes and support expert-led restoration."
        },
        {
          "label": "Plant a few trees, but leave harmful practices unchanged.",
          "say": "Just plant a few trees and call it finished.",
          "effects": {
            "restored": false
          },
          "next": "quick-fix",
          "journal": "You planted a few trees without addressing the causes. Important risks remain."
        }
      ]
    },
    "restoration": {
      "chapter": 4,
      "speaker": "maya",
      "text": "We are starting with protection, not decoration. Our team stops the damaging practices and protects surviving habitat. Where needed, specialists restore water levels and native vegetation. I have checked their instructions twice because my hands will not stop shaking, but the work is theirs to lead. Watch this compressed timeline. Outside the story, recovery can take years. Lost peat and some biodiversity may never fully return. We can begin without pretending we can erase everything.",
      "next": "restoration-extended-1",
      "recovery": true
    },
    "quick-fix": {
      "chapter": 4,
      "speaker": "pip",
      "text": "I tried planting one of the seedlings. It tipped sideways and Maya had to help. I thought making something look green might make me feel less helpless. It did not. A few young trees cannot stop burning or fix drainage on their own. I cannot make the causes disappear by wanting them gone. Even where you protected habitat earlier, leaving the harmful practices unchanged still puts the future at risk.",
      "next": "quick-fix-extended-1"
    },
    "pip-return": {
      "chapter": 4,
      "speaker": "pip",
      "text": "Some life can return. I want that to make me brave, but I still jump at every loud noise. I tried carrying a twig to the new growth and dropped it halfway. I am not suddenly useful because there is hope. Seedlings are not old trees, and lost peat is not replaced. I will need help for a long time, {name}. Please do not mistake a little green for everything being all right.",
      "variants": [
        {
          "when": "bond",
          "text": "You listened when I could barely explain my home, {name}. You did not make me prove I was useful first. I am still not much help. I dropped the twig I tried to carry and hid when a branch snapped. Some life can return, but seedlings are not old trees and lost peat is not replaced. Please keep caring even when I cannot make it look rewarding."
        }
      ],
      "next": "pip-return-extended-1"
    },
    "final-faceoff": {
      "chapter": 4,
      "speaker": "careless",
      "text": "A few seedlings. A nervous ranger. A bird who cannot carry a twig. And you, {name}, standing in the middle trying to make it sound like enough. My shortcuts are still out there. Every cause you left untouched is an invitation. You can hate me all the way home; I will still know how much you left unfinished.",
      "variants": [
        {
          "when": "restored",
          "text": "Rewetting. Native habitat. People following a plan instead of listening to ME. You have undone my genius, {name}. I hate it. I hate YOU. Not the badge. Not your speeches. You. The way you keep standing against me. The way you refuse to need my approval. Nobody gets to make me irrelevant and walk away satisfied."
        }
      ],
      "next": "final-faceoff-extended-1"
    },
    "final-retort": {
      "chapter": 4,
      "speaker": "you",
      "partner": "careless",
      "text": "There is no handshake. There is no forgiveness you can demand to make yourself comfortable. I hate the harm you choose, and I am not finished dealing with what I chose. That is the truth I am leaving with. You can call it weakness. I am calling it unfinished work.",
      "variants": [
        {
          "when": "restored",
          "text": "There is no handshake, Hayate. I am not going to turn you into a friend because the story needs a tidy goodbye. I hate what you chose to be. But tomorrow I will spend my effort on the forest, not on proving that hatred to you. You are not getting another tree just to keep our argument alive."
        }
      ],
      "next": "final-retort-extended-1"
    },
    "closing": {
      "chapter": 4,
      "speaker": "you",
      "text": "My choices shaped this forest. Some were worth defending. Each carries consequences I cannot talk away. Hayate will remain an enemy, but this forest is not merely the setting of our rivalry. Pip needs somewhere to live, Maya needs people who listen even when she shakes, and the land needs protection before damage becomes a lesson. I will remember the connections. I will own my answers. And I will keep acting before somebody else’s shortcut becomes another scar.",
      "next": "ending"
    },
    "reckoning-extended-1": {
      "chapter": 4,
      "speaker": "you",
      "text": "You think being unforgettable is the same as being great. It is not. I will remember you the way somebody remembers a warning, not the way they remember a person worth following. There is nothing impressive about becoming the reason people have to be careful.",
      "next": "reckoning-extended-2",
      "partner": "careless"
    },
    "reckoning-extended-2": {
      "chapter": 4,
      "speaker": "careless",
      "text": "Still sharp. Still trying to hurt my pride. You have spent half this journey telling me how much you hate me, and here you are giving me another speech. Perhaps I am the most important thing in your precious forest after all.",
      "next": "reckoning-extended-3"
    },
    "reckoning-extended-3": {
      "chapter": 4,
      "speaker": "you",
      "text": "You are not. That is the part you cannot stand. Pip needs a home, the peat needs its water, and Maya needs us to listen when she says stay safe. None of that exists to flatter or defeat you. I hate you, but I will not let that make you the centre of what we do next.",
      "next": "reckoning-extended-4",
      "partner": "careless"
    },
    "reckoning-extended-4": {
      "chapter": 4,
      "speaker": "maya",
      "text": "Yes! That. Exactly that. Oh, I am so glad somebody said it. I was about to say six things at once. We need a plan for the habitat, not another contest over who can glare hardest. I am afraid of what remains at risk. I can still help organise the next steps.",
      "next": "reckoning-extended-5"
    },
    "reckoning-extended-5": {
      "chapter": 4,
      "speaker": "pip",
      "text": "I have been trying to think of a useful thing to do. I tried collecting seeds and dropped them. I tried remembering a safe route and mixed it up. I cannot carry the work everyone keeps talking about. If there is a small thing I can manage, it will have to be very small.",
      "next": "restore-choice"
    },
    "restoration-extended-1": {
      "chapter": 4,
      "speaker": "maya",
      "text": "There. The timeline has finished, not the real work. I almost said fixed! I am catching myself. Young plants are not mature trees. Returning water does not replace lost peat. We stay with the plan, follow the specialists, and keep checking the causes instead of just celebrating the colour green.",
      "next": "restoration-extended-2"
    },
    "restoration-extended-2": {
      "chapter": 4,
      "speaker": "you",
      "text": "That is enough for today. A beginning we can honestly describe. I do not need a perfect ending to keep helping, and I do not need Hayate to admit he lost before I know this work matters.",
      "next": "pip-return",
      "partner": "maya"
    },
    "quick-fix-extended-1": {
      "chapter": 4,
      "speaker": "maya",
      "text": "Oh, Pip. Wait, nobody pulls it up again! We can get advice on planting. But planting is not our whole answer. The causes are still there. I am nervous about leaving this as if we have finished. We have not. A neat patch and a photograph cannot do the job of protection.",
      "next": "quick-fix-extended-2"
    },
    "quick-fix-extended-2": {
      "chapter": 4,
      "speaker": "you",
      "text": "I wanted something simple enough to call a conclusion. Now I can see how close that sounds to every shortcut I argued against. I do not like admitting it. I have to admit it anyway. This is unfinished, no matter what I tell Hayate.",
      "next": "final-faceoff",
      "partner": "maya"
    },
    "pip-return-extended-1": {
      "chapter": 4,
      "speaker": "you",
      "text": "I heard you. I am not going to call you brave because you need a nicer label. You were frightened and you could not do much. The habitat still mattered. It did not have to earn protection by being easy to save.",
      "next": "pip-return-extended-2",
      "partner": "pip"
    },
    "pip-return-extended-2": {
      "chapter": 4,
      "speaker": "pip",
      "text": "I do not have a grand thank-you. My voice keeps breaking. I will stay where Maya tells me and stop pretending I can do jobs I cannot. That is almost nothing. I know. It is all I can manage right now.",
      "next": "final-faceoff"
    },
    "final-faceoff-extended-1": {
      "chapter": 4,
      "speaker": "you",
      "text": "It is not enough. I know that. You wanted me to call it finished so you could laugh when the same harm happened again. I am not giving you that lie. There is work left, and I will not make my dislike of you an excuse to avoid it.",
      "next": "final-faceoff-extended-2",
      "partner": "careless",
      "variants": [
        {
          "when": "restored",
          "text": "You are not irrelevant because I insulted you. You are irrelevant to a plan that can protect life without asking what you want. That is why this angers you more than anything I said. You cannot bear not being needed."
        }
      ]
    },
    "final-faceoff-extended-2": {
      "chapter": 4,
      "speaker": "careless",
      "text": "Keep promising. Promises make such a satisfying sound when they crack. You will get tired. Your ranger will panic. Your little bird will fail at whatever he tries next. I will have another easy answer ready when you do.",
      "next": "final-faceoff-extended-3",
      "variants": [
        {
          "when": "restored",
          "text": "Do not speak to me as if you have understood me! I wanted you frightened. I wanted you wrong. I wanted you to remember that I could break whatever you loved. Now you are looking past me, and I despise you for it."
        }
      ]
    },
    "final-faceoff-extended-3": {
      "chapter": 4,
      "speaker": "you",
      "text": "Maybe I will get tired. Maybe I will make another mistake. You are not the only person who can predict weakness. But I can name the problem honestly, get the right help, and keep going without worshipping the shortcut. You will never get to call my regret loyalty.",
      "next": "final-faceoff-extended-4",
      "partner": "careless",
      "variants": [
        {
          "when": "restored",
          "text": "I will remember you, Hayate. Every ugly choice, every attempt to turn someone’s fear into applause. But I will remember what we protected too. You do not get the whole memory. You do not get the last word just because you hate hearing mine."
        }
      ]
    },
    "final-faceoff-extended-4": {
      "chapter": 4,
      "speaker": "careless",
      "text": "Then keep my name. Carry it with every unfinished job and every frightened glance behind you. This is not friendship, Guardian. There is no little handshake waiting at the end. I hope the next time I see you, that certainty has finally gone.",
      "next": "final-retort",
      "variants": [
        {
          "when": "restored",
          "text": "Fine. Keep your forest, your trembling guide, your helpless bird. Keep your victory, if that is what you call it. But do not expect gratitude. I hate you, {name}. I will hate you every time I hear that someone else told me no."
        }
      ]
    },
    "final-retort-extended-1": {
      "chapter": 4,
      "speaker": "maya",
      "text": "Okay! We are leaving together. Nobody follows him. Nobody follows us into another argument. I am still frightened; I would love to pretend I am not. But I have the route, the contacts, and the next steps. That is what I can offer. {name}, stay with us. Pip, right beside me. Yes, right there.",
      "next": "final-retort-extended-2"
    },
    "final-retort-extended-2": {
      "chapter": 4,
      "speaker": "pip",
      "text": "I am coming. Slowly. I cannot carry anything, so please do not give me a job on the way back. I want to be helpful and I am tired of making that promise. Can I just stay close? I do not think I can manage being alone yet.",
      "next": "final-retort-extended-3"
    },
    "final-retort-extended-3": {
      "chapter": 4,
      "speaker": "you",
      "text": "Stay close. We are not waiting for everybody to become fearless before we go on. I am angry. Maya is scared. You are helpless right now, Pip. Those things are true, and so is the fact that this place needs us to make better choices than the easy ones.",
      "next": "closing",
      "partner": "pip"
    }
  },
  "revision": "long-rivalry-2026-12-01"
};
