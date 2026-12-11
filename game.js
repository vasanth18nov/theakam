// The Akam: find the hidden cats. Ten stages; the cats pick new hiding spots every time.
(() => {
  const svg = document.getElementById('catScene');
  if (!svg) return;
  const game = svg.closest('.game'), frame = svg.parentElement;
  const q = s => game.querySelector(s);
  const W = 400, H = 560, KEY = 'theakam-cats';
  const motion = document.documentElement.classList.contains('motion');
  const R = Math.random, rnd = (a, b) => a + R() * (b - a), pick = a => a[Math.floor(R() * a.length)];
  const f = n => Math.round(n * 10) / 10;
  const shade = (hex, amt) => {
    const n = parseInt(hex.slice(1), 16), t = amt < 0 ? 0 : 255, p = Math.abs(amt);
    return '#' + [n >> 16, n >> 8 & 255, n & 255]
      .map(v => Math.round((t - v) * p + v).toString(16).padStart(2, '0')).join('');
  };

  // ---------- scenery, drawn around 0,0 at a size of about 100 ----------
  const D = {
    flower: c => [0, 1, 2, 3, 4].map(k => `<circle cx="${f(Math.cos(k * 1.2566) * 22)}" cy="${f(Math.sin(k * 1.2566) * 22)}" r="19" fill="${c}"/>`).join('') + '<circle r="12" fill="#ffd66b"/>',
    star: c => `<path fill="${c}" d="M0-50L12-16 48-15 19 7 29 42 0 21-29 42-19 7-48-15-12-16Z"/>`,
    cloud: c => `<g fill="${c}"><circle cx="-26" cy="6" r="22"/><circle cy="-8" r="30"/><circle cx="28" cy="6" r="22"/><rect x="-26" y="6" width="54" height="22" rx="11"/></g>`,
    shell: c => `<path fill="${c}" stroke="${shade(c, -.22)}" stroke-width="3" stroke-linejoin="round" d="M0 42L-46 0A48 48 0 0 1 46 0Z M0 42L-26-26M0 42V-36M0 42L26-26"/>`,
    rock: c => `<path fill="${c}" d="M-48 30C-52-6-22-36 8-34 38-32 54 0 48 30Z"/><path fill="${shade(c, .3)}" d="M-20-20C-6-30 12-28 22-20 6-16-8-14-20-20Z"/>`,
    leaf: c => `<path fill="${c}" d="M0-50C32-20 32 20 0 50-32 20-32-20 0-50Z"/><path stroke="${shade(c, -.2)}" stroke-width="3" d="M0-40V44"/>`,
    bubble: () => '<circle r="38" fill="#fff" fill-opacity=".3" stroke="#fff" stroke-width="4"/><path d="M-18-20A24 24 0 0 1 4-28" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>',
    fish: c => `<path fill="${c}" d="M-40 0C-20-26 20-26 30 0 20 26-20 26-40 0Z"/><path fill="${shade(c, -.15)}" d="M26 0L50-20V20Z"/><circle cx="-22" cy="-4" r="4" fill="#40324f"/>`,
    snowflake: c => `<path stroke="${c}" stroke-width="7" stroke-linecap="round" d="M0-46V46M-40-23L40 23M-40 23L40-23"/>`,
    tree: c => `<rect x="-8" width="16" height="50" rx="4" fill="#c49a7a"/><g fill="${c}"><circle cy="-30" r="36"/><circle cx="-28" cy="-4" r="26"/><circle cx="28" cy="-4" r="26"/></g>`,
    pine: c => `<rect x="-7" y="30" width="14" height="20" fill="#b48b70"/><path fill="${c}" d="M0-50L30-10H16L40 30H-40L-16-10H-30Z"/>`,
    cactus: c => `<g fill="${c}" stroke="${shade(c, -.2)}" stroke-width="3"><path d="M-14 10H-30Q-38 10-38 2V-22A8 8 0 0 1-22-22V-6H-14Z"/><path d="M14 0H28Q36 0 36-8V-30A8 8 0 0 0 20-30V-14H14Z"/><rect x="-14" y="-50" width="28" height="100" rx="14"/></g>`,
    mushroom: c => `<rect x="-12" width="24" height="40" rx="8" fill="#fff4e6"/><path fill="${c}" d="M-44 6A44 40 0 0 1 44 6Z"/><g fill="#fff"><circle cx="-18" cy="-12" r="6"/><circle cx="10" cy="-20" r="5"/><circle cx="22" cy="-4" r="4"/></g>`,
    bush: c => `<g fill="${c}"><circle cx="-30" cy="12" r="26"/><circle cy="-4" r="34"/><circle cx="30" cy="12" r="26"/><rect x="-50" y="12" width="100" height="26" rx="13"/></g><g fill="${shade(c, .25)}"><circle cx="-10" cy="-16" r="8"/><circle cx="22" cy="2" r="6"/></g>`,
    candy: c => `<path fill="${shade(c, -.12)}" d="M-24 0L-48-16V16ZM24 0L48-16V16Z"/><circle r="26" fill="${c}"/><path d="M-14-10C-4-22 18-10 6 4S-16 6-8-6" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    lolly: c => `<path stroke="#fff" stroke-width="6" d="M0 0V50"/><circle cy="-14" r="30" fill="${c}"/><circle cy="-14" r="17" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="70 20"/>`,
    heart: c => `<path fill="${c}" d="M0 40C-40 14-48-8-36-24-24-38-6-32 0-18 6-32 24-38 36-24 48-8 40 14 0 40Z"/>`,
    house: c => `<rect x="-36" y="-10" width="72" height="60" fill="${c}"/><path fill="${shade(c, -.22)}" d="M-46-6L0-46 46-6Z"/><rect x="-12" y="8" width="24" height="22" rx="3" fill="#fff4c4"/><rect x="18" y="-40" width="12" height="22" fill="${shade(c, -.3)}"/>`,
    umbrella: c => `<path stroke="#40324f" stroke-width="4" fill="none" d="M0 0V40Q0 48 8 48"/><path fill="${c}" d="M-46 0A46 40 0 0 1 46 0Q34-8 23 0 12-8 0 0-12-8-23 0-34-8-46 0Z"/>`,
    grass: c => `<path fill="${c}" d="M-30 40L-20-20-10 40-2-40 8 40 18-24 28 40Z"/>`,
    seaweed: c => `<path fill="none" stroke="${c}" stroke-width="10" stroke-linecap="round" d="M0 50C-18 30 18 10 0-10S-18-40 0-50"/>`,
    coral: c => `<path fill="none" stroke="${c}" stroke-width="10" stroke-linecap="round" d="M0 50V0M0 10L-24-24M0 0L22-34M-24-24L-30-46M22-34L36-46"/>`,
    snowman: c => `<circle cy="22" r="28" fill="${c}"/><circle cy="-22" r="20" fill="${c}"/><path fill="#ff9a62" d="M0-22L18-18 0-14Z"/><g fill="#40324f"><circle cx="-7" cy="-27" r="3"/><circle cx="6" cy="-27" r="3"/></g><path d="M-26 10L-48-6M26 10L48-6" stroke="#b48b70" stroke-width="4" stroke-linecap="round"/>`,
    diya: c => `<path fill="#ffd66b" d="M0-46C14-24 12-6 0-2-12-6-14-24 0-46Z"/><path fill="#ff9a62" d="M0-30C7-18 6-8 0-6-6-8-7-18 0-30Z"/><path fill="${c}" d="M-44 0H44C40 26 20 36 0 36S-40 26-44 0Z"/><path stroke="${shade(c, -.25)}" stroke-width="3" d="M-30 12H30"/>`,
    motif: c => `<g fill="none" stroke="${c}" stroke-width="5">` + [0, 90, 180, 270].map(a => `<path transform="rotate(${a})" d="M0-6C14-16 14-32 0-46C-14-32-14-16 0-6Z"/>`).join('') + `</g><circle r="5" fill="${c}"/>`
  };
  // how far above its centre each shape's top edge sits, for shapes that hide cats
  const TOP = {bush: 38, rock: 35, shell: 48, flower: 41, house: 46, umbrella: 40, cactus: 50, pine: 50, cloud: 38, candy: 26, diya: 0, fish: 18, mushroom: 34};
  const SPIN = new Set(['flower', 'star', 'leaf', 'snowflake', 'candy', 'motif']);
  const ANIM = {cloud: 'a-drift', fish: 'a-swim', seaweed: 'a-sway', flower: 'a-sway', star: 'a-twinkle', lolly: 'a-sway', bubble: 'a-bob',
    snowflake: 'a-spin', leaf: 'a-sway', grass: 'a-sway', tree: 'a-sway', pine: 'a-sway', heart: 'a-bob', diya: 'a-flick', coral: 'a-sway'};

  // ---------- the ten stages ----------
  const SCENES = [
    {name: 'Sunset beach', sky: ['#ffc9da', '#ffe7c7'], glow: [300, 262, 30, '#fff6c2'],
      layers: [[298, '#b5e3f0', 2, 120], [322, '#9fd8ea', 4, 90], [372, '#f9e0c6', 10, 160], [450, '#f5d3b2', 8, 200]],
      decor: [['cloud', ['#ffffff', '#ffe9f0'], [70, 230], [50, 90], 3], ['rock', ['#e8cbb0', '#dcbb9f'], [360, 545], [30, 60], 4],
        ['shell', ['#fde6cf', '#f8d3dc', '#ffffff'], [380, 552], [22, 40], 6], ['star', ['#f7b08a', '#f4a3b8'], [400, 552], [18, 30], 3],
        ['bush', ['#bfe3c6', '#a9d9b6'], [345, 420], [50, 80], 1]],
      cats: ['#f7d6b6', '#fde6cf', '#f2c7aa', '#ffffff', '#f4d3da'],
      occ: [['rock', ['#e8cbb0', '#dcbb9f']], ['shell', ['#fde6cf', '#f8d3dc']], ['bush', ['#bfe3c6']]], cz: [362, 552], fx: 'sparkle'},
    {name: 'Flower garden', sky: ['#cfe8ff', '#fff3f6'], glow: [84, 130, 30, '#fff1bd'],
      layers: [[262, '#d3f0de', 16, 220], [332, '#bfe7cf', 12, 170], [420, '#aadfc0', 10, 140]],
      decor: [['cloud', ['#ffffff'], [60, 200], [50, 90], 3], ['bush', ['#9fd6b5', '#8fcca8', '#b5e4c8'], [270, 520], [50, 90], 4],
        ['flower', ['#ffb7cd', '#c9b8ff', '#ffc7a3', '#ffffff', '#ffe27a'], [280, 552], [20, 36], 12],
        ['leaf', ['#8fcca8', '#a8dcbd'], [300, 552], [16, 26], 5], ['grass', ['#94d1ad', '#a3d9b8'], [380, 552], [26, 40], 4]],
      cats: ['#ffb7cd', '#c9b8ff', '#9fd6b5', '#ffffff', '#ffc7a3'],
      occ: [['bush', ['#9fd6b5', '#8fcca8']], ['flower', ['#ffb7cd', '#c9b8ff']]], cz: [272, 552], fx: 'petals'},
    {name: 'Starry night', sky: ['#2e2a5c', '#7a6bb8'], glow: [312, 140, 28, '#fff6d8'],
      layers: [[380, '#4b4486', 18, 240], [440, '#3d376f', 14, 180], [500, '#332e5f', 8, 150]],
      decor: [['star', ['#fff6d8', '#ffe27a', '#d9d0ff'], [30, 370], [8, 18], 14], ['cloud', ['#8a7cc8', '#9d90d6'], [140, 330], [60, 100], 3],
        ['pine', ['#2c2757', '#3a3470', '#4a4285'], [380, 545], [50, 90], 5], ['bush', ['#2f2a60', '#3a3470'], [420, 552], [50, 80], 2]],
      cats: ['#3a3470', '#4b4486', '#5a4f9a', '#8a7cc8'], eye: '#ffe27a',
      occ: [['bush', ['#2f2a60', '#3a3470']], ['pine', ['#2c2757']]], socc: [['cloud', ['#8a7cc8', '#9d90d6']]], gy: 385, cz: [175, 552], fx: 'sparkle'},
    {name: 'Under the sea', sky: ['#c6eef7', '#7cc6db'],
      layers: [[470, '#f4dcb8', 12, 200], [512, '#ecd0a8', 8, 160]],
      decor: [['bubble', ['#ffffff'], [40, 450], [10, 26], 10], ['fish', ['#ffb7cd', '#ffc7a3', '#c9b8ff', '#fff1a6'], [130, 430], [30, 46], 6],
        ['seaweed', ['#7fcfa6', '#a3dbbb'], [420, 545], [50, 90], 5], ['coral', ['#ff9fb8', '#ffb38f', '#c9b8ff'], [440, 545], [40, 70], 3],
        ['shell', ['#fde6cf', '#f8d3dc'], [490, 552], [20, 34], 3], ['rock', ['#d9c3a5', '#cbb291'], [470, 552], [30, 56], 3]],
      cats: ['#ffb38f', '#f4dcb8', '#7fcfa6', '#ff9fb8', '#a6dcea'],
      occ: [['rock', ['#d9c3a5', '#cbb291']], ['bush', ['#7fcfa6', '#a3dbbb']]], socc: [['fish', ['#ffb7cd', '#ffc7a3', '#fff1a6']]], gy: 460, cz: [165, 552], fx: 'bubbles'},
    {name: 'Autumn woods', sky: ['#ffe3cf', '#fff4d6'], glow: [90, 150, 38, '#ffd6a0'],
      layers: [[300, '#f6d6ae', 14, 220], [380, '#f2c592', 10, 180], [460, '#eeb781', 8, 150]],
      decor: [['cloud', ['#ffffff'], [60, 200], [50, 80], 2], ['tree', ['#ffb38f', '#ff9f7a', '#ffd27a', '#f7a8a0'], [270, 430], [70, 110], 5],
        ['leaf', ['#ff9f7a', '#ffd27a', '#e88d6b', '#f7a8a0'], [180, 552], [12, 24], 14], ['mushroom', ['#ff9fb8', '#ff8c7a'], [430, 552], [24, 40], 3],
        ['bush', ['#f5b47c', '#ffc995'], [400, 552], [50, 80], 2]],
      cats: ['#ffb38f', '#ffd27a', '#f2c592', '#e88d6b', '#fff4e6'],
      occ: [['bush', ['#f5b47c', '#ffc995']], ['mushroom', ['#ff9fb8']]], cz: [262, 552], fx: 'petals', pc: ['#ff9f7a', '#ffd27a', '#e88d6b']},
    {name: 'Snowy hills', sky: ['#d6e6ff', '#f8fbff'], glow: [300, 140, 26, '#fff7d6'],
      layers: [[330, '#f2f6fc', 20, 240], [410, '#e6eef9', 14, 190], [480, '#ffffff', 10, 160]],
      decor: [['cloud', ['#ffffff'], [60, 220], [50, 80], 2], ['pine', ['#a9d6c4', '#bfe3d6', '#94c9b5'], [300, 480], [60, 100], 6],
        ['snowman', ['#ffffff'], [420, 545], [50, 70], 1], ['snowflake', ['#ffffff', '#cfe1f7'], [40, 320], [14, 26], 8],
        ['bush', ['#ffffff', '#eef4fb'], [380, 552], [50, 80], 3]],
      cats: ['#ffffff', '#e6eef9', '#dbe5f2', '#f3e9e2'],
      occ: [['bush', ['#ffffff', '#eef4fb']], ['pine', ['#a9d6c4']]], cz: [292, 552], fx: 'snow'},
    {name: 'Candy land', sky: ['#ffd6ec', '#e5dcff'],
      layers: [[320, '#c8f2e0', 18, 200], [400, '#ffe1ef', 12, 160], [470, '#fff3c4', 10, 140]],
      decor: [['cloud', ['#ffffff', '#fce6ff'], [50, 250], [50, 90], 4], ['lolly', ['#ff9fc8', '#b8a6ff', '#8fe0c0', '#ffd27a'], [300, 520], [40, 70], 5],
        ['candy', ['#ff9fc8', '#b8a6ff', '#8fe0c0', '#ffd27a'], [320, 552], [22, 38], 6], ['heart', ['#ff9fc8', '#ffc7d9', '#d9ccff'], [60, 552], [14, 28], 6]],
      cats: ['#ff9fc8', '#b8a6ff', '#8fe0c0', '#ffe1ef', '#fff3c4'],
      occ: [['cloud', ['#ffffff', '#fce6ff']], ['candy', ['#ff9fc8', '#b8a6ff']]], cz: [185, 552], fx: 'sparkle'},
    {name: 'Rainy rooftops', sky: ['#c3cde2', '#ece6f5'],
      layers: [[440, '#b9c3d8', 3, 400], [505, '#a9b3ca', 3, 400]],
      decor: [['cloud', ['#b0b9d0', '#c3cbe0'], [40, 170], [70, 110], 4],
        ['house', ['#d9c9f0', '#c7d9f0', '#f3cfd8', '#cfe6dc', '#fbe3c8'], [250, 470], [60, 100], 8],
        ['umbrella', ['#ff9fb8', '#ffd27a', '#8fd0e6', '#c9b8ff'], [460, 552], [34, 50], 3]],
      cats: ['#9aa3bb', '#b9c3d8', '#d9c9f0', '#c7d9f0', '#f3cfd8'],
      occ: [['house', ['#d9c9f0', '#c7d9f0', '#f3cfd8']], ['umbrella', ['#ff9fb8', '#8fd0e6']]], cz: [215, 552], fx: 'rain'},
    {name: 'Desert dunes', sky: ['#ffe9b8', '#ffd6c4'], glow: [110, 160, 44, '#fff1bd'],
      layers: [[330, '#f7dcaa', 22, 260], [400, '#f1cd94', 18, 210], [470, '#ebc184', 12, 170]],
      decor: [['cloud', ['#ffffff'], [60, 220], [50, 80], 2], ['cactus', ['#9fd6b5', '#8fcca8', '#b5e4c8'], [320, 545], [50, 90], 6],
        ['rock', ['#e3b47f', '#d9a36f', '#efc799'], [360, 552], [26, 50], 6]],
      cats: ['#f1cd94', '#ebc184', '#f7dcaa', '#d9a36f', '#fff1dc'],
      occ: [['rock', ['#e3b47f', '#d9a36f']], ['cactus', ['#9fd6b5']]], cz: [272, 552], fx: 'sparkle'},
    {name: 'Kolam festival', sky: ['#ffd9e8', '#fff0e0'], bunting: true,
      layers: [[285, '#fff8f1', 0, 400], [420, '#fff2e8', 0, 400]],
      decor: [['star', ['#ffe27a', '#fff1bd'], [40, 250], [8, 14], 10], ['motif', ['#ff9fb8', '#b8a6ff', '#ffb38f', '#8fd0b6'], [300, 552], [34, 56], 9],
        ['diya', ['#ffb38f', '#e88d6b', '#f7a8a0'], [300, 552], [22, 34], 8], ['flower', ['#ffd27a', '#ffffff', '#ff9f7a', '#ffb7cd'], [290, 552], [14, 24], 12]],
      cats: ['#ffffff', '#ffd27a', '#ff9fb8', '#fff8f1', '#b8a6ff', '#ffb38f'],
      occ: [['diya', ['#ffb38f', '#e88d6b']], ['flower', ['#ffd27a', '#ffb7cd']]], cz: [302, 552], fx: 'sparkle'}
  ];
  const COUNTS = [1, 1, 2, 2, 3, 3, 3, 4, 4, 5];
  const MOVES = ['move-bop', 'move-sway', 'move-hop', 'move-twirl'];
  const DANCERS = [['#ffffff', '#fff4f7'], ['#ffcf9e', '#fff1df'], ['#e4def2', '#f7f4ff'], ['#fff3c9', '#fffbea'], ['#5a5170', '#efe9f7'],
    ['#ffd6e4', '#fff4f8'], ['#ffffff', '#fff4f7'], ['#f6c89f', '#fff1df'], ['#d4ebff', '#f4faff'], ['#ffffff', '#fff4f7']];
  const POSE_H = {sit: 92, loaf: 64, sleep: 50, peek: 52};
  const ORD = ['', '1st', '2nd', '3rd', '4th', '5th', '6th'];
  const PAST = ['#ffb7cd', '#c9b8ff', '#a9e4cb', '#ffc7a3', '#ffe27a', '#a9d6ff'];

  function catSVG(p, c, o, e) {
    const st = `stroke="${o}" stroke-width="4" stroke-linejoin="round"`;
    const tail = d => `<path d="${d}" fill="none" stroke="${o}" stroke-width="12" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`;
    const head = (x, y, sleep) =>
      `<path fill="${c}" ${st} d="M${x - 18} ${y - 8}L${x - 16} ${y - 30}L${x - 3} ${y - 18}Z M${x + 18} ${y - 8}L${x + 16} ${y - 30}L${x + 3} ${y - 18}Z"/>` +
      `<circle cx="${x}" cy="${y}" r="20" fill="${c}" ${st}/>` +
      (sleep
        ? `<path d="M${x - 11} ${y + 1}q4 3 8 0M${x + 3} ${y + 1}q4 3 8 0" fill="none" stroke="${o}" stroke-width="2.6" stroke-linecap="round"/>`
        : `<circle cx="${x - 7}" cy="${y - 1}" r="3.4" fill="${e}"/><circle cx="${x + 7}" cy="${y - 1}" r="3.4" fill="${e}"/>`) +
      `<path d="M${x - 2.5} ${y + 6}h5l-2.5 3z" fill="${o}"/>`;
    if (p === 'sit') return tail('M18 -6C44 -8 46 -34 32 -46') + `<path fill="${c}" ${st} d="M-24 0C-28-30-18-50 0-52 18-50 28-30 24 0Z"/>` + head(0, -62);
    if (p === 'loaf') return tail('M32 -6C48 -4 50 -16 42 -22') + `<ellipse cx="6" cy="-18" rx="38" ry="18" fill="${c}" ${st}/>` + head(-22, -34);
    if (p === 'sleep') return `<circle cx="4" cy="-22" r="26" fill="${c}" ${st}/>` + tail('M24 -8C8 4-20 4-28-2') + head(-12, -18, true);
    return head(0, -22) + `<ellipse cx="-12" cy="-1" rx="8" ry="5.5" fill="${c}" ${st}/><ellipse cx="12" cy="-1" rx="8" ry="5.5" fill="${c}" ${st}/>`;
  }

  function dancerSVG(c, belly) {
    const o = '#2b2230', eye = c === '#5a5170' ? '#ffe27a' : o;
    const st = `stroke="${o}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
    const limb = (d, w) => `<path d="${d}" fill="none" stroke="${o}" stroke-width="${w + 9}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
    const side = s => `<path d="M${-36 * s} -164L${-32 * s} -206 ${-6 * s} -186Z" fill="${c}" ${st}/><path d="M${-29 * s} -172L${-28 * s} -196 ${-14 * s} -185Z" fill="#ffb7cd"/>`;
    const eyes = s => `<ellipse cx="${-15 * s}" cy="-156" rx="5.5" ry="7.5" fill="${eye}"/><circle cx="${-13 * s}" cy="-159" r="2.2" fill="#fff"/><ellipse cx="${-27 * s}" cy="-139" rx="7" ry="4.5" fill="#ffb7cd" opacity=".85"/>`;
    return `<ellipse cx="0" cy="-2" rx="56" ry="9" fill="rgba(64,50,79,.18)"/>
<g class="dance">
 <g class="d-tail">${limb('M36 -56C80 -62 86 -110 62 -130', 8)}</g>
 <g class="d-leg-l"><rect x="-32" y="-48" width="20" height="44" rx="9" fill="${c}" ${st}/><ellipse cx="-25" cy="-6" rx="15" ry="8" fill="${c}" ${st}/></g>
 <g class="d-leg-r"><rect x="12" y="-48" width="20" height="44" rx="9" fill="${c}" ${st}/><ellipse cx="25" cy="-6" rx="15" ry="8" fill="${c}" ${st}/></g>
 <path d="M-42 -40C-50 -98 -28 -126 0 -126 28 -126 50 -98 42 -40 30 -28 -30 -28 -42 -40Z" fill="${c}" ${st}/>
 <ellipse cx="0" cy="-74" rx="22" ry="28" fill="${belly}"/>
 <g class="d-arm-l">${limb('M-34 -104C-58 -100 -70 -86 -70 -70', 10)}</g>
 <g class="d-arm-r">${limb('M34 -104C58 -100 70 -86 70 -70', 10)}</g>
 <g class="d-head">${side(1)}${side(-1)}<circle cx="0" cy="-152" r="42" fill="${c}" ${st}/>${eyes(1)}${eyes(-1)}
  <path d="M-5 -146H5L0 -140Z" fill="#f29bb2"/>
  <path d="M-9 -135Q-4.5 -130 0 -136Q4.5 -130 9 -135" fill="none" stroke="${o}" stroke-width="3" stroke-linecap="round"/>
  <path d="M-30 -146H-52M-30 -140L-50 -133M30 -146H52M30 -140L50 -133" stroke="${o}" stroke-width="2.5" stroke-linecap="round"/></g>
</g>`;
  }

  function wave(y, a, wl, ph) {
    let d = `M0 ${H}L0 ${f(y + Math.sin(ph) * a)}`;
    for (let x = 10; x <= W; x += 10) d += `L${x} ${f(y + Math.sin(x / wl * 6.283 + ph) * a)}`;
    return d + `L${W} ${H}Z`;
  }

  function particles(sc) {
    let s = '<g class="parts" aria-hidden="true">';
    const time = (a, b) => `animation-duration:${rnd(a, b).toFixed(2)}s;animation-delay:-${rnd(0, b).toFixed(2)}s`;
    for (let i = 0; i < 22; i++) {
      const x = f(rnd(0, W)), y = f(rnd(0, H));
      if (sc.fx === 'snow') s += `<circle class="p-fall" cx="${x}" cy="-10" r="${f(rnd(1.5, 3.6))}" fill="#fff" style="${time(7, 13)}"/>`;
      if (sc.fx === 'rain') s += `<path class="p-rain" d="M${x} -20l-4 14" stroke="#8697bb" stroke-width="1.6" stroke-linecap="round" style="${time(.7, 1.1)}"/>`;
      if (sc.fx === 'petals') s += `<ellipse class="p-petal" cx="${x}" cy="-12" rx="4.5" ry="2.6" fill="${pick(sc.pc || PAST)}" style="${time(8, 14)}"/>`;
      if (sc.fx === 'bubbles') s += `<circle class="p-rise" cx="${x}" cy="${H + 10}" r="${f(rnd(2, 5))}" fill="none" stroke="#fff" stroke-width="1.5" style="${time(6, 11)}"/>`;
      if (sc.fx === 'sparkle' && i < 14) s += `<path class="p-spark" fill="#fff" d="M${x} ${y - 6}L${f(+x + 1.6)} ${f(y - 1.6)} ${f(+x + 6)} ${y} ${f(+x + 1.6)} ${f(+y + 1.6)} ${x} ${f(+y + 6)} ${f(x - 1.6)} ${f(+y + 1.6)} ${f(x - 6)} ${y} ${f(x - 1.6)} ${f(y - 1.6)}Z" style="${time(2, 3.4)}"/>`;
    }
    return s + '</g>';
  }

  function bunting() {
    const cols = ['#ff9fb8', '#ffd27a', '#b8a6ff', '#8fd0b6', '#ffb38f'];
    let s = '<path d="M-10 150Q200 205 410 150" fill="none" stroke="#c98fa6" stroke-width="2"/>';
    for (let i = 1; i < 16; i++) {
      const t = i / 16, x = (1 - t) ** 2 * -10 + 2 * (1 - t) * t * 200 + t * t * 410, y = (1 - t) ** 2 * 150 + 2 * (1 - t) * t * 205 + t * t * 150;
      s += `<path d="M${f(x - 9)} ${f(y)}h18l-9 20z" fill="${cols[i % cols.length]}"/>`;
    }
    return s;
  }

  // ---------- build one randomized stage ----------
  function build(k) {
    const sc = SCENES[k], n = COUNTS[k];
    const base = 54 - k * 2.8, grow = 1 + k * .12;
    const cats = [];
    for (let tries = 0; cats.length < n && tries < 4000; tries++) {
      const size = base * rnd(.9, 1.1), pose = pick(['sit', 'sit', 'loaf', 'sleep', 'peek']);
      const x = rnd(30, 370), y = rnd(sc.cz[0], sc.cz[1]), h = POSE_H[pose] * size / 100, cy = y - h * .5;
      if (y - h < 128 || (x > 112 && x < 288 && y > 336)) continue;
      if (cats.some(c => Math.hypot(c.x - x, c.cy - cy) < (size + c.size) * .85)) continue;
      const col = pick(sc.cats);
      cats.push({x, y, cy, h, size, pose, col, flip: R() < .5, r: Math.max(24, h * .62),
        o: shade(col, -(.44 - k * .033)), e: sc.eye || shade(col, -.72)});
    }
    const items = [];
    sc.decor.forEach(([t, cols, zone, sz, cnt]) => {
      for (let i = 0, m = Math.round(cnt * grow); i < m; i++) {
        const y = rnd(zone[0], zone[1]), depth = Math.max(0, (y - 120) / 440);
        const s = rnd(sz[0], sz[1]) * (.8 + .4 * depth);
        items.push({t, c: pick(cols), x: rnd(-10, W + 10), y, key: y, s, rot: SPIN.has(t) ? rnd(-180, 180) : rnd(-10, 10), flip: R() < .5, anim: ANIM[t]});
      }
    });
    // keep every cat's face clear of the scenery in front of it
    items.forEach(d => {
      d.back = cats.some(c => Math.hypot(d.x - c.x, d.y - (c.y - c.h * .72)) < d.s * .5 + c.size * .2);
    });
    cats.forEach(c => {
      if (c.pose !== 'peek' && R() > .28 + k * .06) return;
      const [t, cols] = pick(sc.socc && c.y < sc.gy ? sc.socc : sc.occ);
      const s = c.size * rnd(1, 1.25), cover = c.pose === 'peek' ? 0 : .3;
      items.push({t, c: pick(cols), x: c.x + rnd(-.18, .18) * c.size, y: c.y - cover * c.h + (TOP[t] || 35) * s / 100, key: c.y + .5, s, rot: rnd(-5, 5), flip: R() < .5, occ: true});
    });
    cats.forEach(c => items.push({cat: c, key: c.y}));
    items.sort((a, b) => (a.back === b.back ? a.key - b.key : a.back ? -1 : 1));

    const dec = d => `<g transform="translate(${f(d.x)} ${f(d.y)}) rotate(${f(d.rot)}) scale(${f((d.flip ? -1 : 1) * d.s / 100 * 1000) / 1000} ${f(d.s / 100 * 1000) / 1000})">` +
      (d.anim && !d.occ ? `<g class="${d.anim}" style="animation-delay:-${rnd(0, 6).toFixed(1)}s">${D[d.t](d.c)}</g>` : D[d.t](d.c)) + '</g>';
    const cat = (c, i) => `<g class="hc" data-i="${i}" data-cx="${f(c.x)}" data-cy="${f(c.cy)}" transform="translate(${f(c.x)} ${f(c.y)}) scale(${f((c.flip ? -1 : 1) * c.size)/100} ${f(c.size)/100})"><g class="hc-in">${catSVG(c.pose, c.col, c.o, c.e)}</g></g>`;

    const [dc, belly] = DANCERS[k];
    let html = `<defs><linearGradient id="gsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sc.sky[0]}"/><stop offset="1" stop-color="${sc.sky[1]}"/></linearGradient>` +
      (sc.glow ? `<radialGradient id="ghalo"><stop offset="0" stop-color="${sc.glow[3]}" stop-opacity=".85"/><stop offset="1" stop-color="${sc.glow[3]}" stop-opacity="0"/></radialGradient>` : '') +
      `</defs><rect width="${W}" height="${H}" fill="url(#gsky)"/>`;
    if (sc.glow) {
      const [gx, gy, gr, gc] = sc.glow;
      html += `<circle class="g-glow" cx="${gx}" cy="${gy}" r="${gr * 2.6}" fill="url(#ghalo)"/><circle cx="${gx}" cy="${gy}" r="${gr}" fill="${gc}"/>`;
    }
    sc.layers.forEach(([y, c, a, wl]) => { html += `<path fill="${c}" d="${wave(y, a, wl, rnd(0, 6.28))}"/>`; });
    if (sc.bunting) html += bunting();
    let i = 0;
    items.forEach(it => { html += it.cat ? cat(it.cat, i++) : dec(it); });
    html += particles(sc);
    html += `<g class="dancer ${MOVES[k % 4]}" transform="translate(200 552) scale(.88)">${dancerSVG(dc, belly)}</g><g id="gfx"></g>`;
    // match each cat to its element order
    const ordered = items.filter(it => it.cat).map(it => it.cat);
    return {html, cats: ordered};
  }

  // ---------- play ----------
  let stage = 0, cats = [], foundN = 0, hints = 0, misses = 0, elapsed = 0, playing = false, visible = false;
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { saved = {}; }
  let unlocked = Math.min(10, Math.max(1, saved.unlocked || 1)), stars = saved.stars || [];
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({unlocked, stars})); } catch (e) { /* private mode */ } };

  const title = q('.g-title'), countEl = q('.g-count'), stageEl = q('.g-stage'), toast = q('.g-toast');
  const over = q('.g-over'), status = q('.g-status'), dots = q('.stages');
  const say = t => { status.textContent = t; };
  const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

  function hud() {
    stageEl.textContent = `Stage ${stage + 1}/10 · ${SCENES[stage].name}`;
    countEl.textContent = `🐾 ${foundN}/${cats.length} · ${clock(elapsed)}`;
    title.textContent = foundN < cats.length ? `Find the ${ORD[foundN + 2]} cat` : 'All cats found!';
  }

  function renderDots() {
    dots.innerHTML = SCENES.map((s, i) => {
      const st = stars[i] ? '★'.repeat(stars[i]) : '';
      return `<li><button type="button" data-stage="${i}" class="${i === stage ? 'current' : ''} ${stars[i] ? 'done' : ''}" ${i >= unlocked ? 'disabled' : ''} aria-label="Stage ${i + 1}${i >= unlocked ? ', locked' : ''}">${i + 1}<small>${st}</small></button></li>`;
    }).join('');
  }

  function start(k) {
    stage = k;
    const b = build(k);
    svg.innerHTML = b.html;
    const els = svg.querySelectorAll('.hc');
    cats = b.cats.map((c, i) => Object.assign(c, {el: els[i], found: false, hintN: 0}));
    foundN = hints = misses = 0; elapsed = 0; playing = true;
    over.hidden = true;
    hud(); renderDots(); say('');
    const n = cats.length;
    toast.textContent = `${n} ${n > 1 ? 'cats are' : 'cat is'} hiding`;
    toast.classList.remove('show'); void toast.offsetWidth; toast.classList.add('show');
    clearTimeout(start.t); start.t = setTimeout(() => toast.classList.remove('show'), 2300);
  }

  function toClient(x, y) {
    const r = svg.getBoundingClientRect();
    return [r.left + x / W * r.width, r.top + y / H * r.height];
  }

  function burst(x, y, n) {
    if (!motion) return;
    for (let i = 0; i < n; i++) {
      const bit = document.body.appendChild(document.createElement('i'));
      bit.className = 'pop';
      bit.style.cssText = `left:${x}px;top:${y}px;background:${PAST[i % PAST.length]}`;
      const a = R() * 6.283, d = 40 + R() * 110;
      bit.animate([
        {transform: 'translate(0,0) scale(1.2)', opacity: 1},
        {transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d + 70}px) rotate(${R() * 720}deg) scale(.4)`, opacity: 0}
      ], {duration: 800 + R() * 600, easing: 'cubic-bezier(.15,.7,.4,1)'}).onfinish = () => bit.remove();
    }
  }

  const fx = (markup, ms) => {
    const g = svg.querySelector('#gfx');
    g.insertAdjacentHTML('beforeend', markup);
    const el = g.lastElementChild;
    if (ms) setTimeout(() => el.remove(), ms);
    return el;
  };

  function found(c) {
    c.found = true; foundN++;
    svg.insertBefore(c.el, svg.querySelector('.dancer'));
    c.el.classList.add('found');
    fx(`<circle class="g-ring" cx="${f(c.x)}" cy="${f(c.cy)}" r="${f(c.r * 1.1)}"/>`);
    burst(...toClient(c.x, c.cy), 22);
    hud();
    const left = cats.length - foundN;
    say(left ? `Found one! ${left} more to go.` : 'You found them all!');
    if (!left) { playing = false; setTimeout(cleared, 1200); }
  }

  function miss(x, y) {
    misses++;
    fx(`<circle class="g-miss" cx="${f(x)}" cy="${f(y)}" r="16"/>`, 700);
    if (motion) { frame.classList.remove('shake'); void frame.offsetWidth; frame.classList.add('shake'); }
    if (misses % 3 === 1) say(pick(['Not there. Keep looking!', 'Nope, no cat there.', 'Look closer: try the bushes and shadows.']));
  }

  function hint() {
    if (!playing) return;
    const left = cats.filter(c => !c.found);
    if (!left.length) return;
    const c = left.reduce((a, b) => (b.hintN < a.hintN ? b : a));
    c.hintN++; hints++;
    const r = Math.max(c.r * 1.6, 118 - 28 * (c.hintN - 1)), a = R() * 6.283, off = R() * r * .4;
    const x = Math.min(W - 10, Math.max(10, c.x + Math.cos(a) * off)), y = Math.min(H - 10, Math.max(10, c.cy + Math.sin(a) * off));
    fx(`<circle class="g-hint" cx="${f(x)}" cy="${f(y)}" r="${f(r)}"/>`, 2600);
    say(c.hintN > 1 ? 'A smaller circle this time. The cat is inside it.' : 'A cat is somewhere inside the circle.');
  }

  function cleared() {
    let s = 3;
    if (hints) s--;
    if (hints > 2) s--;
    if (misses > 8) s--;
    s = Math.max(1, s);
    stars[stage] = Math.max(stars[stage] || 0, s);
    unlocked = Math.max(unlocked, Math.min(10, stage + 2));
    save(); renderDots();
    const last = stage === SCENES.length - 1;
    const total = stars.reduce((a, b) => a + (b || 0), 0);
    q('.g-k').textContent = last ? 'You found every cat!' : `Stage ${stage + 1} cleared`;
    q('.g-stars').textContent = '★'.repeat(s) + '☆'.repeat(3 - s);
    q('.g-msg').textContent = last
      ? `All ten stages done. You have ${total} of 30 stars.`
      : `${cats.length} ${cats.length > 1 ? 'cats' : 'cat'} found in ${clock(elapsed)}${hints ? `, with ${hints} ${hints > 1 ? 'hints' : 'hint'}` : ''}.`;
    q('[data-act="next"]').textContent = last ? 'Play from stage 1' : 'Next stage →';
    over.hidden = false;
    q('[data-act="next"]').focus({preventScroll: true});
    say(q('.g-k').textContent + '. ' + q('.g-msg').textContent);
  }

  svg.addEventListener('click', e => {
    if (!playing) return;
    const r = svg.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H;
    let best = null, bd = Infinity;
    cats.forEach(c => {
      if (c.found) return;
      const d = Math.hypot(c.x - x, c.cy - y);
      if (d < c.r && d < bd) { best = c; bd = d; }
    });
    if (best) return found(best);
    if (x > 136 && x < 264 && y > 370) {
      const d = svg.querySelector('.dancer');
      d.classList.remove('yay'); void d.getBBox(); d.classList.add('yay');
      setTimeout(() => d.classList.remove('yay'), 1000);
      return say('That is the dancing cat. Find the ones that are hiding!');
    }
    miss(x, y);
  });

  game.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.stage) {
      start(+b.dataset.stage);
      const r = frame.getBoundingClientRect();
      if (r.top < 70 || r.bottom > innerHeight) frame.scrollIntoView({block: 'center', behavior: motion ? 'smooth' : 'auto'});
      return;
    }
    const act = b.dataset.act;
    if (act === 'hint') hint();
    if (act === 'shuffle') start(stage);
    if (act === 'again') start(stage);
    if (act === 'next') start(stage === SCENES.length - 1 ? 0 : stage + 1);
  });

  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    frame.classList.toggle('paused', !visible);
  }, {threshold: .3}).observe(frame);

  let last = performance.now();
  setInterval(() => {
    const now = performance.now();
    if (playing && visible && !document.hidden) { elapsed += (now - last) / 1000; hud(); }
    last = now;
  }, 250);

  start(unlocked >= 10 && stars[9] ? 0 : unlocked - 1);
})();
