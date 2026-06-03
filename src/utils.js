export const METHOD_LABELS = {
  Grass: '풀숲',
  'Tall Grass': '긴 풀숲',
  Walking: '도보/동굴',
  DexNav: '도감 내비',
  Horde: '무리배틀',
  Surfing: '파도타기',
  'Old Rod': '낡은 낚싯대',
  'Good Rod': '좋은 낚싯대',
  'Super Rod': '대단한 낚싯대',
  'Rock Smash': '바위깨기',
  Birds: '공중 조우',
  Dive: '다이빙',
  Cave: '동굴'
};

export const AREA_KO_REPLACEMENTS = [
  [/^Route (\d+)/, '$1번 도로'],
  [/Petalburg City/g, '등화도시'],
  [/Petalburg Woods/g, '등화숲'],
  [/Rustboro Gym/g, '금탄체육관'],
  [/Rustboro City/g, '금탄도시'],
  [/Rusturf Tunnel/g, '금잔터널'],
  [/Dewford Town/g, '무로마을'],
  [/Dewford Gym/g, '무로체육관'],
  [/Granite Cave/g, '석회동굴'],
  [/Slateport City/g, '잿빛도시'],
  [/Mauville City/g, '보라시티'],
  [/Mauville Gym/g, '보라체육관'],
  [/Fiery Path/g, '불꽃샛길'],
  [/Meteor Falls/g, '유성의 폭포'],
  [/Mt\. Chimney/g, '굴뚝산'],
  [/Jagged Pass/g, '울퉁불퉁 산길'],
  [/Lavaridge Gym/g, '용암체육관'],
  [/Lavaridge Town/g, '용암마을'],
  [/Petalburg Gym/g, '등화체육관'],
  [/New Mauville/g, '뉴보라'],
  [/Fortree City/g, '검방울시티'],
  [/Fortree Gym/g, '검방울체육관'],
  [/Mt\. Pyre/g, '송화산'],
  [/Safari Zone/g, '사파리존'],
  [/Lilycove City/g, '해안시티'],
  [/Magma Hideout/g, '마그마단 아지트'],
  [/Aqua Hideout/g, '아쿠아단 아지트'],
  [/Mossdeep City/g, '이끼시티'],
  [/Mossdeep Gym/g, '이끼체육관'],
  [/Shoal Cave/g, '여울의 동굴'],
  [/Seafloor Cavern/g, '해저동굴'],
  [/Cave of Origin/g, '각성의 사당'],
  [/Sootopolis City/g, '루네시티'],
  [/Sootopolis Gym/g, '루네체육관'],
  [/Soaring in the Sky/g, '하늘을 나는 지역'],
  [/Victory Road/g, '챔피언로드'],
  [/Pokémon League/g, '포켓몬리그'],
  [/Battle Resort/g, '배틀리조트'],
  [/Mirage Forest/g, '환상숲'],
  [/Mirage Mountain/g, '환상산'],
  [/Mirage Cave/g, '환상동굴'],
  [/Mirage Island/g, '환상섬'],
  [/Scorched Slab/g, '가뭄바위굴'],
  [/Sea Mauville/g, '씨보라'],
  [/Sky Pillar/g, '하늘기둥'],
  [/Secret Shore/g, '비밀의 해변'],
  [/Secret Meadow/g, '비밀의 꽃밭'],
  [/Secret Islet/g, '비밀의 작은섬'],
];

export const TRAINER_CLASS_KO = [
  ['PKMN Trainer', '포켓몬 트레이너'],
  ['Pokemon Trainer', '포켓몬 트레이너'],
  ['Leader', '체육관 관장'],
  ['Champion', '챔피언'],
  ['Elite Four', '사천왕'],
  ['Magma Leader', '마그마단 리더'],
  ['Aqua Leader', '아쿠아단 리더'],
  ['Magma Admin', '마그마단 간부'],
  ['Aqua Admin', '아쿠아단 간부'],
  ['Team Magma Grunt', '마그마단 조무래기'],
  ['Team Aqua Grunt', '아쿠아단 조무래기'],
  ['Youngster', '소년'],
  ['Bug Catcher', '곤충채집 소년'],
  ['Lass', '아가씨'],
  ['Aroma Lady', '아로마 아가씨'],
  ['Twins', '쌍둥이'],
  ['Poké Fan', '포켓몬 애호가'],
  ['Poke Fan', '포켓몬 애호가'],
  ['Fisherman', '낚시꾼'],
  ['Rich Boy', '부잣집 도련님'],
  ['Lady', '마님'],
  ['Schoolkid', '학생'],
  ['Hiker', '등산가'],
  ['Backpacker', '배낭여행객'],
  ['Battle Girl', '배틀걸'],
  ['Black Belt', '태권왕'],
  ['Swimmer', '수영팬'],
  ['Tuber', '튜브보이/걸'],
  ['Sailor', '선원'],
  ['Beauty', '미니스커트'],
  ['Triathlete', '철인'],
  ['Collector', '컬렉터'],
  ['Psychic', '초능력자'],
  ['PKMN Breeder', '포켓몬 브리더'],
  ['Bug Maniac', '곤충매니아'],
  ['Camper', '캠프보이'],
  ['Picknicker', '피크닉걸'],
  ['Picnicker', '피크닉걸'],
  ['Ninja Boy', '닌자소년'],
  ['Parasol Lady', '파라솔 아가씨'],
  ['Poké Maniac', '괴짜 포켓몬 매니아'],
  ['Poke Maniac', '괴짜 포켓몬 매니아'],
  ['Kindler', '캠프파이어'],
  ['Ace Trainer', '엘리트 트레이너'],
  ['Ace Duo', '엘리트 콤비'],
  ['Fairy Tale Girl', '동화소녀'],
  ['Street Thug', '불량배'],
  ['Delinquent', '불량소녀'],
  ['Ruin Maniac', '유적마니아'],
  ['Expert', '달인'],
  ['Guitarist', '기타리스트'],
  ['Bird Keeper', '새 조련사'],
  ['Dragon Tamer', '드래곤 조련사'],
  ['Teammates', '콤비'],
  ['Young Couple', '커플'],
  ['Sis & Bro', '남매'],
  ['Interviewers', '인터뷰어'],
  ['Sootopolitan', '루네 시민'],
  ['Lorekeeper', '전승자']
];

export const NAMED_KO = {
  Brendan: '휘웅', May: '봄이', Wally: '민진', Roxanne: '원규', Brawly: '철구', Wattson: '암페어',
  Flannery: '민지', Norman: '종길', Winona: '은송', Tate: '풍', Liza: '란', Wallace: '윤진',
  Sidney: '혁진', Phoebe: '회연', Glacia: '미혜', Drake: '권수', Steven: '성호', Maxie: '마적', Archie: '아강',
  Tabitha: '호걸', Shelly: '이연', Courtney: '구열', Matt: '해조', Zinnia: '피아나'
};

export function escapeHtml(value = '') {
  return String(value).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[ch]));
}

export function normalizeText(value = '') {
  return String(value)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’']/g, '')
    .replace(/\s+/g, '')
    .trim();
}

export const API_ALIASES = {
  'Nidoran♀': 'nidoran-f',
  'Nidoran♂': 'nidoran-m',
  'Mr. Mime': 'mr-mime',
  'Mime Jr.': 'mime-jr',
  "Farfetch'd": 'farfetchd',
  'Farfetch’d': 'farfetchd',
  'Flabébé': 'flabebe',
  'Porygon-Z': 'porygon-z',
  'Ho-Oh': 'ho-oh',
  'Darmantian': 'darmanitan'
};

export function toApiName(name = '') {
  if (API_ALIASES[name]) return API_ALIASES[name];
  return String(name).toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/♀/g, '-f').replace(/♂/g, '-m')
    .replace(/\./g, '').replace(/[’']/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function toShowdownName(name = '') {
  return toApiName(name).replace(/-/g, '');
}

export function pokemonSprite(name = '') {
  return `https://play.pokemonshowdown.com/sprites/gen5/${toShowdownName(name)}.png`;
}

export function methodKo(method = '') {
  return METHOD_LABELS[method] || method || '-';
}

export function areaKo(area = '') {
  let output = area;
  for (const [from, to] of AREA_KO_REPLACEMENTS) output = output.replace(from, to);
  return output;
}

export function trainerKo(name = '') {
  let output = name;
  for (const [from, to] of TRAINER_CLASS_KO) output = output.replace(new RegExp(from.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), to);
  for (const [from, to] of Object.entries(NAMED_KO)) output = output.replace(new RegExp(`\\b${from}\\b`, 'g'), to);
  output = output.replace(/\((\d+)\)/g, '($1차)').replace(/\(C\)/g, '(최종)');
  return output;
}

export function partyTextKo(party, displayName) {
  return party.map(p => `${displayName(p.species)} Lv.${p.level || '?'}`).join(' · ');
}

export function num(n) { return new Intl.NumberFormat('ko-KR').format(n); }

export function debounce(fn, wait = 80) {
  let timer = null;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), wait);
  };
}
