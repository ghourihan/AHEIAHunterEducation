// Drawings: icons, animal tracks, and the scenes for the hands-on activities.
window.ART = (() => {
  const I = {
    shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.500-1-8-4-8-9V6z"/><path d="M8.500 12l2.500 2.500 4.500-5"/>',
    scale: '<path d="M12 4v16M7 20h10M5 7h14M5 7l-3 7h6zM19 7l-3 7h6z"/>',
    tent: '<path d="M12 4L2 20h20zM12 11l-4 9h8z"/>',
    paw: '<ellipse cx="12" cy="16" rx="4.500" ry="3.700"/><circle cx="5.500" cy="11" r="1.800"/><circle cx="9.500" cy="7" r="1.900"/><circle cx="14.500" cy="7" r="1.900"/><circle cx="18.500" cy="11" r="1.800"/>',
    tree: '<path d="M12 3l5 7h-3l4 6H6l4-6H7zM12 16v5"/>',
    muzzle: '<circle cx="12" cy="12" r="8"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/>',
    order: '<path d="M10 6h10M10 12h10M10 18h10M4 5l1.500-1v4M4 11h2.500L4 14h2.500M4 17h2.500L5 18.500 6.500 20H4"/>',
    kit: '<path d="M6 9a6 6 0 0112 0v11H6zM9 14h6v6H9zM10 4a2 2 0 014 0"/>',
    spotter: '<circle cx="7" cy="16" r="4"/><circle cx="17" cy="16" r="4"/><path d="M11 15h2M5 12l2-7h3v8M19 12l-2-7h-3v8"/>',
    shoot: '<path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="2.500"/>',
    exam: '<path d="M12 4l10 5-10 5L2 9zM6 11.500V17c3 2.500 9 2.500 12 0v-5.500M22 9v6"/>',
    lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>',
    star: '<path d="M12 3l2.700 5.800 6.300.8-4.600 4.400 1.200 6.300L12 17.200 6.400 20.300 7.600 14 3 9.600l6.300-.8z"/>',
    flame: '<path d="M12 3c1 4 6 5.500 6 11a6 6 0 01-12 0c0-2.500 1.500-4 2.500-5 .3 2 1.200 2.800 2 3C11 9 10.500 6 12 3z"/>',
    book: '<path d="M12 6c-2-1.500-5-2-9-2v14c4 0 7 .5 9 2 2-1.500 5-2 9-2V4c-4 0-7 .5-9 2zM12 6v14"/>',
    medal: '<circle cx="12" cy="15" r="5.500"/><path d="M8.500 10.500L5 3h4l3 5 3-5h4l-3.500 7.500"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4M5 5l2.800 2.800M16.200 16.200L19 19M5 19l2.800-2.800M16.200 7.800L19 5"/>',
    sound: '<path d="M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 010 6M18.500 6.500a8 8 0 010 11"/>',
    map: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/>',
    back: '<path d="M15 5l-7 7 7 7"/>', check: '<path d="M5 12.500l4.500 4.500L19 7"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
    repeat: '<path d="M4 11a8 8 0 0114-4l2 2M20 4v5h-5M20 13a8 8 0 01-14 4l-2-2M4 20v-5h5"/>'
  };
  const icon = (n, c = '') => `<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true">${I[n] || ''}</svg>`;

  const trackShapes = {
    deer: '<path d="M96 40C62 62 52 118 68 158c6 12 24 10 26-4zM104 40c34 22 44 78 28 118-6 12-24 10-26-4z"/><ellipse cx="78" cy="182" rx="8" ry="10"/><ellipse cx="122" cy="182" rx="8" ry="10"/>',
    dog: '<path d="M100 108c-20 0-36 24-36 40 0 14 20 10 36 6 16 4 36 8 36-6 0-16-16-40-36-40z"/><ellipse cx="80" cy="70" rx="13" ry="21"/><ellipse cx="120" cy="70" rx="13" ry="21"/><ellipse cx="50" cy="102" rx="12" ry="19" transform="rotate(-18 50 102)"/><ellipse cx="150" cy="102" rx="12" ry="19" transform="rotate(18 150 102)"/><path d="M80 44l-4-16 8 0zM120 44l-4-16 8 0zM42 80l-8-14 9-1zM158 80l8-14-9-1z"/>',
    cat: '<path d="M100 98c-24 0-44 24-44 44 0 18 14 20 22 14 7-5 14 6 22 6s15-11 22-6c8 6 22 4 22-14 0-20-20-44-44-44z"/><ellipse cx="78" cy="66" rx="15" ry="18"/><ellipse cx="116" cy="60" rx="15" ry="18"/><ellipse cx="46" cy="98" rx="14" ry="17"/><ellipse cx="150" cy="90" rx="14" ry="17"/>',
    bear: '<path d="M46 122c0-20 24-28 54-28s54 8 54 28c0 22-8 44-28 44-12 0-16-8-26-8s-14 8-26 8c-20 0-28-22-28-44z"/><ellipse cx="44" cy="82" rx="11" ry="14"/><ellipse cx="71" cy="68" rx="12" ry="15"/><ellipse cx="100" cy="63" rx="12" ry="15"/><ellipse cx="129" cy="68" rx="12" ry="15"/><ellipse cx="156" cy="82" rx="11" ry="14"/><path d="M40 58l-7-22 11 4zM68 44l-5-24 10 4zM96 40l4-24 5 24zM126 45l3-25 6 22zM155 60l9-22 2 22z"/>',
    grouse: '<g fill="none" stroke="currentColor" stroke-width="13" stroke-linecap="round"><path d="M100 140V42M100 140L52 72M100 140l48-68M100 140v26"/></g>'
  };
  const track = id => `<svg viewBox="0 0 200 200" class="track" role="img" aria-label="Mystery animal track">${trackShapes[id]}</svg>`;

  // ---- side-view scenes (800 x 440) ----
  const buck = (x, y, s = 1, flip = 1, fill = '#8a5a34') => `<g transform="translate(${x} ${y}) scale(${s * flip} ${s})" fill="${fill}">
    <path d="M-62 -4l-6 66h9l10-52zM-44 4l3 58h9l3-56zM38 2l-2 60h9l8-58zM52 -4l9 66h8L66 -8z"/>
    <path d="M-72 -34c10-12 34-12 60-10 26 2 44-2 60-10 10-14 16-34 26-50 4-6 14-8 20-4l26 14c4 4 0 9-6 9l-22 1c-6 12-10 30-16 46-8 26-14 36-34 38-34 4-70 8-92 2-16-4-28-16-22-36z"/>
    <path d="M76 -102l-16-10c2 10 6 14 14 16z"/><path d="M-72 -34l-10 18c4 4 10 2 12-4z" fill="#f4efe4"/>
    <g fill="none" stroke="${fill === '#8a5a34' ? '#d9c39a' : fill}" stroke-width="5" stroke-linecap="round"><path d="M84 -106c-6-22-2-40 14-54M82 -124l-14-18M84 -138l-4-22M92 -106c6-14 18-22 36-24M106 -122l0-20M118 -128l6-18"/></g><circle cx="94" cy="-96" r="2.500" fill="#1c130b"/></g>`;
  const person = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-13 28l-4 44h12l5-34 5 34h12l-4-44z" fill="#3c4a3e"/><rect x="-18" y="-20" width="36" height="52" rx="10" fill="#ff6b1a"/><circle cy="-34" r="12" fill="#c98f68"/><path d="M-14 -37a14 13 0 0128 0z" fill="#ff6b1a"/></g>`;
  const pine = (x, y, s = 1, f = '#1f5443') => `<path transform="translate(${x} ${y}) scale(${s})" fill="${f}" d="M0 -120L28 -70H14L40 -28H20L50 14H7V34H-7V14H-50L-20 -28H-40L-14 -70H-28z"/>`;
  const sky = (a = '#bfe0ea', b = '#eef6ee') => `<defs><linearGradient id="sk" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="800" height="440" fill="url(#sk)"/>`;
  const ground = (f = '#8fa858') => `<path d="M0 316Q220 300 420 314T800 308V440H0z" fill="${f}"/>`;
  const farHills = '<path d="M0 270Q160 210 330 262T640 236 800 262V330H0z" fill="#9dbfae"/>';
  const trees = pine(70, 306, .9) + pine(150, 312, .7, '#2b6a54') + pine(735, 304, .95) + pine(668, 312, .65, '#2b6a54');
  const scenes = {
    hill: sky() + '<path d="M60 330Q230 60 440 70T800 250V340H60z" fill="#6f8f57"/><path d="M180 330Q320 130 470 130T740 330z" fill="#7d9c60"/>' + ground() + buck(400, 300, 1.05),
    ridge: sky('#8cc4dc', '#e8f4f4') + '<path d="M0 420Q200 330 400 300T800 400V440H0z" fill="#63824e"/>' + buck(400, 240, 1.0),
    hunter: sky() + farHills + trees + person(592, 262, .8) + pine(640, 312, .8) + ground() + buck(400, 306, 1.05),
    house: sky() + farHills + '<g transform="translate(500 176)"><path d="M0 50h150v90H0z" fill="#f4efe4"/><path d="M-14 54L75 -6l89 60z" fill="#a33b2a"/><path d="M58 88h32v52H58z" fill="#6b4a33"/><path d="M16 74h28v26H16zM106 74h28v26h-28z" fill="#ffd97a"/><path d="M112 4h16v30h-16z" fill="#7a5a48"/></g>' + ground('#c2b25c') + buck(330, 306, 1.05),
    brush: sky() + farHills + trees + buck(410, 300, .95, 1, '#6b5a3a') + ground() + '<g fill="#3f6d3c"><circle cx="280" cy="280" r="62"/><circle cx="360" cy="236" r="74"/><circle cx="440" cy="222" r="72"/><circle cx="500" cy="206" r="70"/><circle cx="520" cy="280" r="72"/><circle cx="420" cy="292" r="72"/><circle cx="330" cy="306" r="56"/></g><g fill="#558a4a"><circle cx="310" cy="262" r="30"/><circle cx="410" cy="218" r="34"/><circle cx="500" cy="256" r="34"/><circle cx="420" cy="296" r="28"/></g><path d="M340 186q-10-22 4-40M468 172q14-18 6-36" stroke="#7a6040" stroke-width="6" fill="none"/>',
    bank: sky() + '<path d="M0 330V120Q200 70 420 92T800 60V340z" fill="#a9784a"/><path d="M0 120Q200 70 420 92T800 60V40Q600 60 420 70T0 96z" fill="#6f8f57"/><path d="M60 180q120-20 220 0M340 160q160-16 300 6M120 246q200-18 330 4M520 236q120-14 220 0" stroke="#8d6038" stroke-width="7" fill="none" opacity=".6"/>' + ground() + buck(400, 304, 1.05, -1),
    swim: sky() + farHills + pine(80, 266, .6) + pine(140, 270, .5, '#2b6a54') + pine(720, 262, .6) + '<rect y="272" width="800" height="168" fill="#4b93ad"/>' + `<clipPath id="wl"><rect width="800" height="322"/></clipPath><g clip-path="url(#wl)">${buck(370, 362, 1.1)}</g>` + '<path d="M250 326q40-14 80 0t80 0 80 0 80 0M130 370q40-12 80 0t80 0M480 388q40-12 80 0t80 0" stroke="#d5edf2" stroke-width="6" fill="none" stroke-linecap="round"/>',
    two: sky() + '<path d="M0 320Q300 60 560 100T800 200V340H0z" fill="#6f8f57"/>' + ground() + buck(478, 280, .92, 1, '#a57a50') + buck(370, 310, 1.08),
    night: sky('#0c1c33', '#23405a') + '<circle cx="660" cy="80" r="30" fill="#f1ecd0"/><g fill="#fff"><circle cx="120" cy="60" r="2"/><circle cx="240" cy="110" r="2"/><circle cx="380" cy="50" r="2"/><circle cx="520" cy="120" r="2"/><circle cx="60" cy="150" r="2"/></g><path d="M0 270Q160 210 330 262T640 236 800 262V330H0z" fill="#16303c"/>' + pine(90, 312, .9, '#0c2028') + pine(720, 312, .95, '#0c2028') + ground('#142a26') + buck(400, 306, 1.05, 1, '#0a1614'),
    partner: sky() + '<path d="M0 330V170Q260 20 520 60T800 130V340z" fill="#7d9c60"/><path d="M0 330V230Q260 110 520 130T800 200V340z" fill="#6f8f57"/>' + ground() + buck(470, 270, .8)
  };
  const scene = id => `<svg viewBox="0 0 800 440" class="scene" role="img" aria-label="Hunting scene. Read the description below it.">${scenes[id]}</svg>`;

  // ---- top-down pieces for the muzzle activity ----
  const top = {
    partner: '<circle r="22" fill="#ff6b1a"/><circle r="12" fill="#d9540c"/><path d="M-30 6q30 22 60 0" stroke="#3c4a3e" stroke-width="10" fill="none" stroke-linecap="round"/>',
    tent: '<path d="M0 -30L36 26H-36z" fill="#e7b43c"/><path d="M0 -30L10 26H-10z" fill="#7a5a18"/>',
    house: '<rect x="-34" y="-26" width="68" height="52" fill="#a33b2a"/><path d="M-34 0H34M-34 -26L-14 0-34 26M34 -26L14 0 34 26" stroke="#7d2a1c" stroke-width="4" fill="none"/>',
    truck: '<rect x="-42" y="-22" width="84" height="44" rx="9" fill="#3a7ca5"/><rect x="8" y="-17" width="18" height="34" rx="4" fill="#cfe6ef"/><rect x="-36" y="-15" width="36" height="30" fill="#2a5b7a"/>',
    dog: '<ellipse rx="24" ry="13" fill="#6b4a33"/><circle cx="25" r="11" fill="#6b4a33"/><path d="M-24 0q-14-3-18-12" stroke="#6b4a33" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M20 -11l4 -7 6 6zM20 11l4 7 6-6z" fill="#4a3222"/>',
    cow: '<ellipse rx="32" ry="19" fill="#f7f5ee"/><circle cx="35" r="13" fill="#2b2b2b"/><path d="M-20 -14q14 2 12 14t-16 8zM6 -18q14 4 10 16z" fill="#2b2b2b"/>'
  };
  const pos = { N: [200, 74], S: [200, 326], W: [74, 200], E: [326, 200] };
  const names = { partner: 'Partner', tent: 'Tent', house: 'House', truck: 'Truck', dog: 'Dog', cow: 'Cattle' };
  const muzzleScene = at => `<svg viewBox="0 0 400 400" role="img" aria-label="Seen from above: ${Object.entries(at).map(([d, t]) => names[t] + ' ' + { N: 'ahead', S: 'behind', W: 'left', E: 'right' }[d]).join(', ')}">
    <rect width="400" height="400" rx="18" fill="#a9c07a"/><g fill="#94ae66"><circle cx="50" cy="60" r="26"/><circle cx="350" cy="50" r="20"/><circle cx="345" cy="345" r="30"/><circle cx="60" cy="350" r="18"/></g>
    ${Object.entries(at).map(([d, t]) => `<g transform="translate(${pos[d]})">${top[t]}<text y="50" class="lbl">${names[t]}</text></g>`).join('')}
    <g transform="translate(200 200)"><circle r="30" fill="#fff"/><circle r="24" fill="#ff6b1a"/><text y="6" class="lbl">You</text></g></svg>`;

  return { icon, track, scene, muzzleScene };
})();
