// Content for Hunter Trail: trail stops, animals, activities and badges.
// Quiz questions live in ../questions.js, shared with the classic quiz.
window.TRAIL = (() => {
  const topics = {
    'Safety':       { name: 'Firearm & Archery Safety', short: 'Safety', icon: 'shield' },
    'Ethics':       { name: 'Ethics & the Law', short: 'Ethics', icon: 'scale' },
    'Survival':     { name: 'Survival & First Aid', short: 'Survival', icon: 'tent' },
    'Wildlife ID':  { name: 'Wildlife ID', short: 'Wildlife', icon: 'paw' },
    'Conservation': { name: 'Conservation', short: 'Conservation', icon: 'tree' }
  };

  // The order of the trail. "Topic:n" is the nth mission of that topic.
  const stops = [
    ['Safety:1', 'Safety first', 'mallard'], ['Wildlife ID:1', 'Who lives here?', 'whitetail'], ['act:muzzle', 'Safe muzzle', 'ruffedgrouse'],
    ['Survival:1', 'Stay found', 'coyote'], ['Ethics:1', 'Do it right', 'canadagoose'], ['act:order', 'Step by step', 'muledeer'],
    ['Conservation:1', 'Healthy herds', 'pronghorn'], ['Safety:2', 'Know your gear', 'sharptail'], ['act:kit', 'Pack your kit', 'blackbear'],
    ['Ethics:2', 'Good neighbours', 'partridge'], ['Survival:2', 'Camp smarts', 'goldeneye'], ['act:spotter', 'Wildlife spotter', 'elk'],
    ['Wildlife ID:2', 'Feathers and fur', 'snowgoose'], ['Safety:3', 'Steady aim', 'bighorn'], ['act:shoot', "Shoot or don't shoot", 'cougar'],
    ['Survival:3', 'First aid', 'whitefront'], ['Ethics:3', 'Rules of the hunt', 'moose'], ['Conservation:2', 'Habitat matters', 'sagegrouse'],
    ['Safety:4', 'Bows and arrows', 'caribou'], ['Ethics:4', 'Know the law', 'wolf'], ['exam', 'Practice exam', 'grizzly']
  ].map(([id, title, animal]) => ({ id, title, animal }));

  const animals = {
    moose: { name: 'Moose', tell: 'Wide, paddle-shaped antlers and a flap of skin (the bell) under the chin.', fact: 'The largest member of the deer family. A moose can wade and dive to eat water plants.', call: 'moose', alike: ['elk', 'caribou', 'muledeer'] },
    elk: { name: 'Elk (wapiti)', tell: 'Tan body, dark neck and a pale rump patch. Bulls carry tall, swept-back antlers.', fact: 'In fall, bulls "bugle": a high, whistling call that carries a long way.', call: 'elk', alike: ['caribou', 'muledeer', 'moose'] },
    muledeer: { name: 'Mule deer', tell: 'Big, mule-like ears and a thin tail with a black tip. Antlers fork, then fork again.', fact: 'When alarmed it bounces away on all four feet at once. That is called stotting.', alike: ['whitetail', 'elk', 'pronghorn'] },
    whitetail: { name: 'White-tailed deer', tell: 'Antler points grow up from one main beam. The wide tail is bright white underneath.', fact: 'It raises its tail like a white flag when it runs from danger.', alike: ['muledeer', 'elk', 'pronghorn'] },
    caribou: { name: 'Woodland caribou', tell: 'Pale neck, and long antlers that curve back and then forward.', fact: 'Females can grow antlers too. Woodland caribou are protected in Alberta, so there is no hunting season.', alike: ['elk', 'moose', 'muledeer'] },
    pronghorn: { name: 'Pronghorn', tell: 'Tan and white, with white bands on the throat and black, pronged horns.', fact: 'The fastest land animal in North America. It lives on the open prairie.', alike: ['muledeer', 'whitetail', 'bighorn'] },
    bighorn: { name: 'Bighorn sheep', tell: 'Rams have thick horns that curl around. The rump is white.', fact: 'Horns are not shed each year. They keep growing for the sheep\'s whole life.', alike: ['pronghorn', 'elk', 'muledeer'] },
    grizzly: { name: 'Grizzly bear', tell: 'Look for the shoulder hump, the dished-in face and the long front claws.', fact: 'Grizzlies are a threatened species in Alberta and have no open hunting season.', alike: ['blackbear', 'wolf', 'cougar'] },
    blackbear: { name: 'Black bear', tell: 'No shoulder hump, a straight face and taller ears.', fact: 'Black bears are not always black. They can be brown or cinnamon, so never rely on colour.', alike: ['grizzly', 'wolf', 'cougar'] },
    wolf: { name: 'Wolf', tell: 'Bigger than a coyote, with a broad muzzle, long legs and very large feet.', fact: 'Wolves live and hunt in family packs, and howl to stay in touch.', call: 'wolf', alike: ['coyote', 'cougar', 'blackbear'] },
    coyote: { name: 'Coyote', tell: 'Slim, with a narrow muzzle and tall, pointed ears.', fact: 'The most common wild dog in Alberta. It lives on farms, in forests and even in cities.', call: 'coyote', alike: ['wolf', 'cougar', 'whitetail'] },
    cougar: { name: 'Cougar', tell: 'A large tan cat with a long, thick tail.', fact: 'Cougars usually pull in their claws when they walk, so claw marks rarely show in their tracks.', alike: ['coyote', 'wolf', 'grizzly'] },
    ruffedgrouse: { name: 'Ruffed grouse', tell: 'A dark band near the tip of the tail, and neck feathers that puff into a ruff.', fact: 'The male "drums" by beating its wings on the air while standing on a log.', call: 'ruffedgrouse', alike: ['sharptail', 'partridge', 'sagegrouse'] },
    sharptail: { name: 'Sharp-tailed grouse', tell: 'A short, pointed tail with white edges.', fact: 'In spring, males gather to dance, stamping their feet and rattling their tails.', alike: ['ruffedgrouse', 'sagegrouse', 'partridge'] },
    sagegrouse: { name: 'Greater sage-grouse', tell: 'A very large grouse with a black belly and long, spiky tail feathers.', fact: 'It needs sagebrush to survive. It is endangered in Canada and cannot be hunted.', alike: ['sharptail', 'ruffedgrouse', 'partridge'] },
    partridge: { name: 'Grey (Hungarian) partridge', tell: 'A small, round bird with an orange face and a dark horseshoe on its belly.', fact: 'It was brought here from Europe and does well around farm fields.', alike: ['ruffedgrouse', 'sharptail', 'sagegrouse'] },
    mallard: { name: 'Mallard', tell: 'The drake has a green head and white neck ring. The hen is mottled brown.', fact: 'A dabbling duck: it tips up to feed and can spring straight into the air.', call: 'mallard', alike: ['goldeneye', 'loon', 'canadagoose'] },
    goldeneye: { name: 'Common goldeneye', tell: 'Bright yellow eye. The drake has a round white spot on its cheek.', fact: 'A diving duck: it runs along the water to take off.', alike: ['mallard', 'loon', 'snowgoose'] },
    loon: { name: 'Common loon', tell: 'Black head, dagger-shaped bill and a checkered back.', fact: 'Loons are not ducks. They are protected, so knowing the difference matters.', call: 'loon', alike: ['goldeneye', 'mallard', 'canadagoose'] },
    canadagoose: { name: 'Canada goose', tell: 'Black head and neck with a white "chinstrap".', fact: 'Families often migrate in a V, taking turns at the front.', call: 'canadagoose', alike: ['snowgoose', 'whitefront', 'loon'] },
    snowgoose: { name: 'Snow goose', tell: 'White with black wing tips. Some are a dark form called a blue goose.', fact: 'Snow geese travel in huge, noisy flocks.', alike: ['canadagoose', 'whitefront', 'loon'] },
    whitefront: { name: 'White-fronted goose', tell: 'White around the base of the bill, and dark bars on the belly.', fact: 'Those belly bars give it the nickname "speckle-belly".', alike: ['canadagoose', 'snowgoose', 'mallard'] }
  };
  const streakAnimal = 'loon'; // earned with a 3-day streak

  // Photo shown with the explanation, after answering, so it never gives the answer away.
  const photoFor = [
    ['distinct from a coyote', 'wolf'], ['Grizzly Bear from a Black', 'grizzly'], ['drumming', 'ruffedgrouse'], ['largest member of the deer', 'moose'],
    ["'flagging'", 'whitetail'], ['palmate', 'moose'], ['distinguishes Caribou', 'caribou'], ['dips its head', 'mallard'], ["count as 'antlered'", 'moose'],
    ['a Mule Deer and a White', 'muledeer'], ['largest upland', 'sagegrouse'], ['ONLY native birds', 'sharptail'], ['Hungarian partridge', 'partridge'],
    ['White-fronted', 'whitefront'], ['patter along', 'goldeneye'], ['All ducks', 'mallard'], ['does not drop or shed', 'bighorn'], ['Grizzly bears are', 'grizzly'],
    ['using dogs', 'cougar'], ['wild dog family', 'coyote'], ['must register which', 'cougar'], ['protected year-round', 'caribou'], ['A deer disappears', 'whitetail']
  ];

  const tracks = [
    { id: 'deer', answer: 'Deer', options: ['Deer', 'Wolf', 'Cougar', 'Black bear'], why: 'Two pointed toes make a split heart shape. That is a hoof, and the points show which way the deer was going.' },
    { id: 'dog', answer: 'Wolf', options: ['Wolf', 'Cougar', 'Deer', 'Ruffed grouse'], why: 'Four toes with claw marks in front mean the dog family. A wolf track is much larger than a coyote track.' },
    { id: 'cat', answer: 'Cougar', options: ['Cougar', 'Coyote', 'Black bear', 'Deer'], why: 'Four round toes, a wide pad and no claw marks mean a cat. Cats pull their claws in when they walk.' },
    { id: 'bear', answer: 'Bear', options: ['Bear', 'Wolf', 'Cougar', 'Moose'], why: 'Five toes and a wide pad mean a bear. Dogs and cats show only four toes.' },
    { id: 'grouse', answer: 'Grouse', options: ['Grouse', 'Deer', 'Coyote', 'Cougar'], why: 'Three thin toes pointing forward mean a bird. Grouse walk along the ground and leave a neat line of these.' }
  ];

  // Put-in-order rounds
  const orders = [
    { title: 'PROVE a firearm safe', steps: ['Point the firearm in the safest direction', 'Remove all ammunition', 'Observe the chamber', 'Verify the feeding path', 'Examine the bore'], why: 'P.R.O.V.E. spells the order. The muzzle comes first, and you only check the bore once all the ammunition is out.' },
    { title: 'Cross a fence alone with a firearm', steps: ['Unload the firearm', 'Open the action and check it is empty', 'Lay it under the fence, muzzle pointing away', 'Climb over, away from the muzzle', 'Pick it up safely and check the bore'], why: 'Unload before anything else. Then the firearm goes across before you do, and never points at you.' },
    { title: 'You think you are lost', steps: ['Stop and sit down', 'Think about how you got here', 'Observe what is around you', 'Plan what to do next'], why: 'S.T.O.P. keeps you calm. People who rush off usually get more lost.' },
    { title: 'Get set up in a treestand', steps: ['Put on your harness and clip in on the ground', 'Climb with three points of contact', 'Get settled, still clipped in', 'Haul up your unloaded firearm with a line', 'Load once the firearm is safely in hand'], why: 'You are clipped in from the ground up, and you never climb while holding a firearm or bow.' }
  ];

  // Survival kit: 8 items belong
  const kit = [
    ['Waterproof matches', 1, 'Fire gives you warmth, light, clean water and a signal.'], ['Whistle', 1, 'Three blasts means "help", and it is much louder than shouting.'],
    ['Map and compass', 1, 'They work with no battery and no phone signal.'], ['First aid kit', 1, 'You can treat cuts, burns and sprains right away.'],
    ['Knife', 1, 'One tool for fire, shelter, food and first aid.'], ['Water bottle', 1, 'You need two or three litres a day, even when you are not thirsty.'],
    ['Emergency blanket', 1, 'It weighs almost nothing and helps stop hypothermia.'], ['Headlamp', 1, 'It gets dark fast in the fall, and it keeps both hands free.'],
    ['Cotton hoodie', 0, 'Cotton holds water and pulls heat out of you. Pack wool or fleece.'], ['Video game', 0, 'It will not keep you warm, dry or found.'],
    ['Lawn chair', 0, 'Heavy and bulky. You can sit on your pack.'], ['Cast-iron pan', 0, 'Far too heavy for a day hunt.'],
    ['Glass bottle of pop', 0, 'Glass can break and cut you, and pop is a poor swap for water.'], ['Fireworks', 0, 'Dangerous, and an easy way to start a wildfire.']
  ].map(([name, good, why], i) => ({ i, name, good: !!good, why }));

  // Tap the safe muzzle direction. You are in the centre, seen from above.
  const muzzle = [
    { q: 'Three of you are walking side by side. You are in the middle, and camp is behind you.', at: { W: 'partner', E: 'partner', S: 'tent' }, safe: ['N'], why: 'Your partners are on both sides and camp is behind. Ahead is the only clear way.' },
    { q: 'You are on the right-hand end of the line. Camp is behind you.', at: { W: 'partner', S: 'tent' }, safe: ['N', 'E'], why: 'Your partner is on your left. Ahead, or out to your right, is clear.' },
    { q: 'You are last in single file, and your dog is beside you.', at: { N: 'partner', W: 'dog' }, safe: ['S', 'E'], why: 'Never point forward when someone is ahead of you. Behind you, or the open side, is clear.' },
    { q: 'You are leading the way. There is a farmhouse off to the right.', at: { S: 'partner', E: 'house' }, safe: ['N', 'W'], why: 'Your partner is behind you and people may be in the farmhouse.' },
    { q: 'You are unloading beside the truck.', at: { N: 'truck', W: 'partner', E: 'house' }, safe: ['S'], why: 'A vehicle, a person and a house are never a safe direction, even while unloading.' },
    { q: 'Your partner is crossing a fence ahead. Cattle are on the left and a tent is on the right.', at: { N: 'partner', W: 'cow', E: 'tent' }, safe: ['S'], why: 'Turn away from your partner, the livestock and the tent. Behind you is clear.' }
  ];

  // Shoot or don't shoot
  const shoot = [
    { id: 'hill', ok: true, say: 'A buck stands in the open with a big hill right behind it.', why: 'You can see the whole animal, and the hill is a solid backstop that will stop the bullet.' },
    { id: 'ridge', ok: false, say: 'A buck stands on top of a ridge.', why: 'There is only sky behind it. A bullet could travel for kilometres and you cannot see where it would land.' },
    { id: 'hunter', ok: false, say: 'A buck stands in a clearing. Look closely at the trees.', why: 'There is a person in blaze orange behind the deer. Always check what is beyond your target.' },
    { id: 'house', ok: false, say: 'A buck is feeding in a field.', why: 'There is a farmhouse behind it. You must never shoot toward an occupied building or within 183 m (200 yards) of one.' },
    { id: 'brush', ok: false, say: 'Something is moving in the bushes.', why: 'You cannot tell what it is. It could be a different animal, or a person. Never shoot at movement, sound or colour.' },
    { id: 'bank', ok: true, say: 'A buck stands side-on at the foot of a steep dirt bank.', why: 'A clear, side-on view with a high dirt bank behind it is a safe backstop.' },
    { id: 'swim', ok: false, say: 'A buck is swimming across a lake.', why: 'It is against the law to shoot big game while it is swimming. Bullets can also skip off water.' },
    { id: 'two', ok: false, say: 'A buck is standing right in front of another deer.', why: 'The bullet could pass through and hit the second deer. Wait until your animal is alone.' },
    { id: 'night', ok: false, say: 'You spot a buck long after sunset.', why: 'Legal hunting ends half an hour after sunset. In the dark you cannot be sure of your target or what is beyond it.' },
    { id: 'partner', ok: true, say: 'A buck stands below a steep valley wall. Your partner is safely behind you.', why: 'The target is clear, the valley wall is the backstop, and your partner is behind you and out of the way.' }
  ];

  const badges = [
    ['first', 'First steps', 'Finish your first stop'], ['perfect', 'Clean sweep', 'Get every question right first try in a mission'],
    ['Safety', 'Safety star', 'Finish every Safety mission'], ['Ethics', 'Fair chase', 'Finish every Ethics mission'],
    ['Survival', 'Survivor', 'Finish every Survival mission'], ['Wildlife ID', 'Naturalist', 'Finish every Wildlife mission'],
    ['Conservation', 'Land keeper', 'Finish every Conservation mission'], ['careful', 'Careful hunter', "Make every call right in Shoot or don't shoot"],
    ['eyes', 'Sharp eyes', 'Get every Wildlife spotter round right'], ['comeback', 'Comeback', 'Master 5 questions you once missed'],
    ['streak3', 'Three in a row', 'Practise 3 days in a row'], ['streak7', 'Full week', 'Practise 7 days in a row'], ['exam', "Trail's end", 'Score 80% or more on the practice exam']
  ].map(([id, name, how]) => ({ id, name, how }));

  const exam = { questions: 50, minutes: 90, pass: 80 };
  return { topics, stops, animals, streakAnimal, photoFor, tracks, orders, kit, muzzle, shoot, badges, exam, missionSize: 10 };
})();
