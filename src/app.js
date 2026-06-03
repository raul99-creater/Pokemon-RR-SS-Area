import { AREAS, WILD_ENCOUNTERS, TRAINERS, SPECIAL_BATTLES, SPECIES, DATA_SUMMARY } from './data/gameData.js';
import { trainerSpriteFor, isNamedTrainer } from './data/trainerImages.js';
import { displayName, hydrateKoreanNames, onKoNameUpdate, searchNameBlob } from './services/koNames.js';
import { fetchPokemonProfile, typeKo } from './services/pokemonDetails.js';
import { areaKo, debounce, escapeHtml, methodKo, normalizeText, num, partyTextKo, pokemonSprite, trainerKo } from './utils.js';

const app = document.querySelector('#app');
const RIVAL_STARTERS = ['Treecko', 'Torchic', 'Mudkip'];
const RIVAL_EVOLUTION_TO_STARTER = {
  Treecko:'Treecko', Grovyle:'Treecko', Sceptile:'Treecko',
  Torchic:'Torchic', Combusken:'Torchic', Blaziken:'Torchic',
  Mudkip:'Mudkip', Marshtomp:'Mudkip', Swampert:'Mudkip'
};
const METHOD_ORDER = ['Grass', 'Tall Grass', 'Walking', 'DexNav', 'Horde', 'Surfing', 'Surf', 'Old Rod', 'Good Rod', 'Super Rod', 'Rock Smash', 'Birds'];

const state = {
  tab: 'wild',
  query: '',
  area: 'all',
  method: 'all',
  trainerKind: 'all',
  limit: 40,
  koProgress: { completed: 0, total: 0 },
  pokemonDetailCache: new Map()
};

const WILD_DATA = ensureBirdsEncounter(WILD_ENCOUNTERS);
const TRAINER_DATA = consolidateRivals(makeTrainerRows());
const wildAreaNames = [...new Set(WILD_DATA.map(w => w.area))];
const trainerAreaNames = [...new Set(TRAINER_DATA.map(t => t.area))];
const methods = [...new Set(WILD_DATA.map(w => w.method))]
  .sort((a, b) => (METHOD_ORDER.indexOf(a) === -1 ? 999 : METHOD_ORDER.indexOf(a)) - (METHOD_ORDER.indexOf(b) === -1 ? 999 : METHOD_ORDER.indexOf(b)) || methodKo(a).localeCompare(methodKo(b), 'ko'));
const allPokemonNames = [...new Set([
  ...SPECIES,
  ...WILD_DATA.flatMap(w => w.species),
  ...TRAINER_DATA.flatMap(t => getTrainerParties(t).flatMap(party => party.map(p => p.species)))
])];

function ensureBirdsEncounter(rows) {
  const exists = rows.some(r => r.area === 'Soaring in the Sky' && r.method === 'Birds');
  if (exists) return rows;
  return [...rows, {
    id: 'wild-0436',
    area: 'Soaring in the Sky',
    method: 'Birds',
    level: '60',
    species: ['Pidgeot', 'Dragonite', 'Staraptor', 'Honchkrow', 'Togekiss', 'Unfezant', 'Talonflame'],
    note: 'Requires .cro file. Hidden ability and at least 3 perfect IVs.'
  }];
}

function makeTrainerRows() {
  return [
    ...TRAINERS.map(t => ({ ...t, isSpecial: false, battleName: null })),
    ...SPECIAL_BATTLES.map((b, idx) => ({
      uid: `special-${idx}`,
      id: '★',
      trainer: b.name,
      area: b.area,
      section: `Special Battle - ${b.name}`,
      party: b.party,
      isRematch: false,
      isSpecial: true,
      battleName: b.name
    }))
  ];
}

function isRivalRow(t) {
  const name = `${t.trainer || ''} ${t.battleName || ''}`;
  return /PKMN Trainer (Brendan|May)/i.test(name) || /^Rival\s*\(/i.test(t.battleName || t.trainer || '');
}

function starterFromParty(party = [], fallback = '') {
  const direct = fallback.match(/\(([^)]+)\)/)?.[1];
  if (direct && RIVAL_STARTERS.includes(direct)) return direct;
  for (const mon of party) {
    const starter = RIVAL_EVOLUTION_TO_STARTER[mon.species];
    if (starter) return starter;
  }
  return 'Starter';
}

function cleanRivalVariantSource(t) {
  if (/May/i.test(t.trainer || '')) return false;
  return true;
}

function consolidateRivals(rows) {
  const output = [];
  const buckets = new Map();
  for (const t of rows) {
    if (!isRivalRow(t)) { output.push(t); continue; }
    if (!cleanRivalVariantSource(t)) continue;
    const key = ['rival', t.area, t.isSpecial ? 'special' : 'trainer', t.isRematch ? 'rematch' : 'normal', t.section?.replace(/Special Battle - Rival \([^)]+\)/, 'Special Battle - Rival') || ''].join('|');
    if (!buckets.has(key)) {
      buckets.set(key, {
        uid: `rival-${buckets.size + 1}`,
        id: t.id,
        trainer: 'PKMN Trainer Brendan',
        displayName: '라이벌 브렌든',
        area: t.area,
        section: t.section,
        party: t.party,
        isRematch: Boolean(t.isRematch),
        isSpecial: Boolean(t.isSpecial),
        isConsolidatedRival: true,
        battleName: t.isSpecial ? 'Rival' : null,
        variants: []
      });
    }
    const group = buckets.get(key);
    const starter = starterFromParty(t.party, t.battleName || t.trainer || '');
    if (!group.variants.some(v => v.starter === starter && JSON.stringify(v.party) === JSON.stringify(t.party))) {
      group.variants.push({
        starter,
        label: starter === 'Starter' ? '스타팅 분기' : `스타팅: ${displayName(starter)}`,
        sourceId: t.id,
        party: t.party,
        isSpecial: t.isSpecial
      });
    }
    group.id = mergeIds(group.id, t.id);
  }
  for (const group of buckets.values()) {
    group.variants.sort((a, b) => RIVAL_STARTERS.indexOf(a.starter) - RIVAL_STARTERS.indexOf(b.starter));
    group.party = group.variants[0]?.party || group.party;
    output.push(group);
  }
  return output.sort((a,b) => areaSortKey(a.area).localeCompare(areaSortKey(b.area), 'en') || String(a.id).localeCompare(String(b.id), 'en'));
}

function mergeIds(a, b) {
  if (!a || a === b) return b || a || '';
  const parts = new Set(String(a).split('/').concat(String(b).split('/')).filter(Boolean));
  const arr = [...parts];
  return arr.length > 3 ? `${arr[0]}~${arr[arr.length - 1]}` : arr.join('/');
}

function areaSortKey(area = '') {
  const m = area.match(/Route\s+(\d+)/i);
  return m ? `Route ${String(m[1]).padStart(3, '0')} ${area}` : area;
}

function getTrainerParties(t) {
  if (t.variants?.length) return t.variants.map(v => v.party);
  return [t.party || []];
}

function init() {
  app.innerHTML = layout();
  bindStaticEvents();
  renderFilters();
  renderResults();
  hydrateKoreanNames(allPokemonNames).catch(() => {});
  onKoNameUpdate(progress => {
    state.koProgress = progress;
    updateStatus();
    scheduleResults();
  });
}

function layout() {
  return `
    <section class="pokedex-device dex-v2 dex-v3">
      <header class="dex-top compact-top dex-top-v3">
        <div class="lens-wrap"><div class="lens"><i></i></div></div>
        <div class="led red"></div><div class="led yellow"></div><div class="led green"></div>
        <div class="title-block">
          <b>RRSS WIDE POKéDEX</b>
          <span>야생 조우 · 트레이너 전투 데이터</span>
        </div>
      </header>

      <main class="dex-body-v3">
        <aside class="dex-sidebar-v3" aria-label="검색과 필터">
          <section class="lcd-panel mini-lcd side-lcd-v3">
            <div class="lcd-grid"></div>
            <div class="lcd-content">
              <p class="lcd-kicker">DATA CARTRIDGE ONLINE</p>
              <h1>라이징 루비 / 싱킹 사파이어</h1>
              <div class="dex-counters">
                <b><span>${num(wildAreaNames.length)}</span>지역</b>
                <b><span>${num(WILD_DATA.length)}</span>조우표</b>
                <b><span>${num(TRAINER_DATA.length)}</span>트레이너</b>
              </div>
            </div>
          </section>

          <section class="controls controls-v3">
            <div class="side-label-v3">SEARCH TERMINAL</div>
            <div class="search-line search-line-v3">
              <span class="search-icon">⌕</span>
              <input id="searchInput" autocomplete="off" inputmode="search" placeholder="포켓몬 / 지역 / 트레이너 검색" />
              <button id="clearSearch" class="mini-btn" type="button">RESET</button>
            </div>
            <div class="tab-row tab-row-v3">
              <button class="tab-btn" data-tab="wild">야생 포켓몬</button>
              <button class="tab-btn" data-tab="trainers">트레이너</button>
            </div>
            <div id="filterHost" class="filter-host filter-host-v3"></div>
            <div class="side-help-v3">
              <b>조작법</b>
              <p>왼쪽에서 검색·필터를 고르면 오른쪽 도감 화면이 즉시 갱신됩니다.</p>
            </div>
          </section>

          <footer class="dex-bottom dex-bottom-v3">
            <button class="dpad" type="button" aria-label="decorative d-pad"><span></span></button>
            <div class="green-slot"></div>
            <div class="blue-slot"></div>
            <div class="speaker"><i></i><i></i><i></i></div>
          </footer>
        </aside>

        <section class="screen-frame wide-screen screen-frame-v3" aria-label="도감 정보 화면">
          <div class="screen-head screen-head-v3">
            <div><span id="screenKicker">DATA</span><b id="screenTitle">목록</b></div>
            <div id="koStatus" class="ko-status"></div>
          </div>
          <div id="resultHost" class="result-host result-v2 result-v3"></div>
        </section>
      </main>
    </section>
    <div id="drawer" class="drawer" hidden></div>
  `;
}

const scheduleResults = debounce(renderResults, 110);

function bindStaticEvents() {
  const input = document.querySelector('#searchInput');
  input.addEventListener('input', () => {
    state.query = input.value;
    state.limit = 40;
    scheduleResults();
  });
  document.querySelector('#clearSearch').addEventListener('click', () => {
    input.value = '';
    state.query = '';
    state.limit = 40;
    renderResults();
    input.focus();
  });
  document.querySelector('.tab-row').addEventListener('click', e => {
    const btn = e.target.closest('[data-tab]');
    if (!btn || btn.dataset.tab === state.tab) return;
    state.tab = btn.dataset.tab;
    state.area = 'all';
    state.method = 'all';
    state.trainerKind = 'all';
    state.limit = 40;
    renderFilters();
    renderResults();
  });
  document.querySelector('#filterHost').addEventListener('change', e => {
    const el = e.target;
    if (el.id === 'areaFilter') state.area = el.value;
    if (el.id === 'methodFilter') state.method = el.value;
    if (el.id === 'trainerKind') state.trainerKind = el.value;
    state.limit = 40;
    renderResults();
  });
  document.querySelector('#resultHost').addEventListener('click', e => {
    const more = e.target.closest('[data-more]');
    if (more) { state.limit += 40; renderResults(); return; }
    const pokemon = e.target.closest('[data-pokemon-name]');
    if (pokemon) { openPokemon(pokemon.dataset.pokemonName); return; }
    const trainer = e.target.closest('[data-trainer-uid]');
    if (trainer) openTrainer(trainer.dataset.trainerUid);
  });
  document.addEventListener('click', e => {
    if (e.target.closest('[data-close-drawer]')) closeDrawer();
  });
}

function renderFilters() {
  document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.toggle('active', btn.dataset.tab === state.tab));
  document.querySelector('#filterHost').innerHTML = state.tab === 'wild' ? wildFilters() : trainerFilters();
}

function renderResults() {
  if (state.tab === 'wild') renderWild(); else renderTrainers();
  updateStatus();
}

function updateStatus() {
  const box = document.querySelector('#koStatus');
  if (!box) return;
  const p = state.koProgress;
  box.textContent = (!p.total || p.completed >= p.total) ? '한글명 준비 완료' : `한글명 ${p.completed}/${p.total}`;
}

function wildFilters() {
  return `
    <select id="areaFilter" aria-label="지역 필터">
      <option value="all">전체 지역</option>
      ${wildAreaNames.map(name => `<option value="${escapeHtml(name)}" ${state.area === name ? 'selected' : ''}>${escapeHtml(areaKo(name))}</option>`).join('')}
    </select>
    <select id="methodFilter" aria-label="출현 방식 필터">
      <option value="all">전체 조우 방식</option>
      ${methods.map(m => `<option value="${escapeHtml(m)}" ${state.method === m ? 'selected' : ''}>${escapeHtml(methodKo(m))}</option>`).join('')}
    </select>
  `;
}

function trainerFilters() {
  return `
    <select id="areaFilter" aria-label="지역 필터">
      <option value="all">전체 지역</option>
      ${trainerAreaNames.map(name => `<option value="${escapeHtml(name)}" ${state.area === name ? 'selected' : ''}>${escapeHtml(areaKo(name))}</option>`).join('')}
    </select>
    <select id="trainerKind" aria-label="트레이너 구분">
      <option value="all" ${state.trainerKind === 'all' ? 'selected' : ''}>전체</option>
      <option value="normal" ${state.trainerKind === 'normal' ? 'selected' : ''}>일반전</option>
      <option value="rematch" ${state.trainerKind === 'rematch' ? 'selected' : ''}>재대결</option>
      <option value="rival" ${state.trainerKind === 'rival' ? 'selected' : ''}>라이벌</option>
      <option value="named" ${state.trainerKind === 'named' ? 'selected' : ''}>네임드</option>
      <option value="special" ${state.trainerKind === 'special' ? 'selected' : ''}>스페셜</option>
    </select>
  `;
}

function qMatch(...parts) {
  if (!state.query) return true;
  const q = normalizeText(state.query);
  return parts.some(part => normalizeText(part).includes(q));
}

function wildSearchText(row) {
  return [row.area, areaKo(row.area), row.method, methodKo(row.method), row.level, row.note || '', ...row.species, ...row.species.map(searchNameBlob)].join(' ');
}

function trainerSearchText(t) {
  const parties = getTrainerParties(t).flat();
  return [
    t.area, areaKo(t.area), t.trainer, t.displayName || '', trainerKo(t.trainer), t.id, t.section || '',
    t.isSpecial ? '스페셜 배틀' : '', t.isRematch ? '재대결' : '일반전', t.isConsolidatedRival ? '라이벌 브렌든 스타팅 분기' : '',
    ...parties.map(p => p.species), ...parties.map(p => searchNameBlob(p.species)),
    ...parties.flatMap(p => [p.item, p.ability, ...(p.moves || [])])
  ].join(' ');
}

function renderWild() {
  document.querySelector('#screenTitle').textContent = '야생 포켓몬';
  document.querySelector('#screenKicker').textContent = 'WILD ENCOUNTER';
  const filtered = WILD_DATA.filter(row => {
    if (state.area !== 'all' && row.area !== state.area) return false;
    if (state.method !== 'all' && row.method !== state.method) return false;
    return qMatch(wildSearchText(row));
  });
  const grouped = new Map();
  for (const row of filtered) {
    if (!grouped.has(row.area)) grouped.set(row.area, []);
    grouped.get(row.area).push(row);
  }
  const blocks = [...grouped.entries()].slice(0, state.limit).map(([area, rows]) => wildAreaBlock(area, rows)).join('');
  document.querySelector('#resultHost').innerHTML = `
    ${summaryStrip([['지역', grouped.size], ['조우표', filtered.length], ['포켓몬', new Set(filtered.flatMap(r => r.species)).size]])}
    <div class="area-stack area-stack-v2">${blocks || emptyState('조건에 맞는 야생 포켓몬이 없습니다.')}</div>
    ${grouped.size > state.limit ? moreButton(grouped.size - state.limit) : ''}
  `;
}

function renderTrainers() {
  document.querySelector('#screenTitle').textContent = '트레이너 도감';
  document.querySelector('#screenKicker').textContent = 'TRAINER DATABASE';
  const filtered = TRAINER_DATA.filter(t => {
    if (state.area !== 'all' && t.area !== state.area) return false;
    if (state.trainerKind === 'normal' && (t.isRematch || t.isSpecial)) return false;
    if (state.trainerKind === 'rematch' && !t.isRematch) return false;
    if (state.trainerKind === 'rival' && !t.isConsolidatedRival) return false;
    if (state.trainerKind === 'named' && !(isNamedTrainer(t.trainer) || t.isSpecial || t.isConsolidatedRival)) return false;
    if (state.trainerKind === 'special' && !t.isSpecial) return false;
    return qMatch(trainerSearchText(t));
  });
  const visible = filtered.slice(0, state.limit);
  document.querySelector('#resultHost').innerHTML = `
    ${summaryStrip([['트레이너', filtered.length], ['라이벌통합', filtered.filter(t => t.isConsolidatedRival).length], ['평균파티', avgParty(filtered)]])}
    <div class="trainer-stack trainer-stack-v2">${visible.map(trainerCard).join('') || emptyState('조건에 맞는 트레이너가 없습니다.')}</div>
    ${filtered.length > state.limit ? moreButton(filtered.length - state.limit) : ''}
  `;
}

function summaryStrip(items) {
  return `<div class="summary-strip summary-v2">${items.map(([label, value]) => `<div><span>${escapeHtml(label)}</span><b>${escapeHtml(String(value))}</b></div>`).join('')}</div>`;
}

function avgParty(list) {
  if (!list.length) return '0';
  const count = list.reduce((s, t) => s + (t.variants?.length ? Math.round(t.variants.reduce((x, v) => x + v.party.length, 0) / t.variants.length) : t.party.length), 0);
  return (count / list.length).toFixed(1);
}

function emptyState(text) { return `<div class="empty-state"><b>?</b><p>${escapeHtml(text)}</p></div>`; }
function moreButton(left) { return `<button class="load-more" data-more="1">${num(left)}개 더 보기</button>`; }

function wildAreaBlock(area, rows) {
  const species = [...new Set(rows.flatMap(r => r.species))];
  const methodLine = rows.map(r => methodKo(r.method)).join(' · ');
  return `<article class="pixel-card area-block area-block-v2">
    <header class="area-head area-head-v2">
      <div class="map-chip"><span></span><i></i><b></b></div>
      <div>
        <small>${escapeHtml(area)}</small>
        <h2>${escapeHtml(areaKo(area))}</h2>
        <p>${rows.length}개 조우표 · ${species.length}종 · ${escapeHtml(methodLine)}</p>
      </div>
    </header>
    <div class="encounter-list encounter-list-v2">${rows.map(row => encounterRow(row)).join('')}</div>
  </article>`;
}

function methodIcon(method = '') {
  if (/Grass/.test(method)) return '▰';
  if (/Horde/.test(method)) return '●●';
  if (/Surf/.test(method)) return '≈';
  if (/Rod/.test(method)) return '⌐';
  if (/Rock/.test(method)) return '◆';
  if (/Birds/.test(method)) return '✦';
  if (/DexNav/.test(method)) return '◎';
  return '□';
}

function encounterRow(row) {
  const featured = row.species.slice(0, 3);
  return `<section class="encounter-row encounter-row-v2 ${row.method === 'Birds' ? 'birds-row' : ''}">
    <div class="encounter-stage">
      <div class="method-gem"><strong>${escapeHtml(methodIcon(row.method))}</strong><span>${escapeHtml(methodKo(row.method))}</span></div>
      <div class="stage-sprites">${featured.map((p, i) => `<img class="sprite-${i}" src="${pokemonSprite(p)}" alt="" loading="lazy" onerror="this.remove()"/>`).join('')}</div>
    </div>
    <div class="encounter-info">
      <div class="encounter-title"><b>${escapeHtml(methodKo(row.method))}</b><span>Lv.${escapeHtml(row.level)}</span></div>
      ${row.note ? `<p class="encounter-note">${escapeHtml(row.note)}</p>` : ''}
      <div class="pokemon-lane">${row.species.map(pokemonChip).join('')}</div>
    </div>
  </section>`;
}

function pokemonChip(name) {
  return `<button class="pokemon-chip pokemon-chip-v2" title="${escapeHtml(name)}" type="button" data-pokemon-name="${escapeHtml(name)}">
    <img src="${pokemonSprite(name)}" alt="" loading="lazy" onerror="this.remove()" />
    <span>${escapeHtml(displayName(name))}</span>
    <small>${escapeHtml(name)}</small>
  </button>`;
}


function openPokemon(name) {
  const drawer = document.querySelector('#drawer');
  const occurrences = pokemonOccurrences(name);
  drawer.hidden = false;
  drawer.innerHTML = `<div class="drawer-backdrop" data-close-drawer></div>
    <section class="drawer-panel drawer-panel-v2 pokemon-drawer">
      <button class="drawer-close" data-close-drawer>닫기</button>
      <div class="pokemon-detail-shell">
        ${pokemonDetailHeader(name, null, true)}
        ${pokemonOccurrencePanel(name, occurrences)}
        <div id="pokemonApiDetail" class="pokemon-api-detail loading-detail">
          <b>도감 데이터를 불러오는 중...</b>
          <p>타입, 특성, 포획률, 종족값 정보를 온라인 도감에서 가져옵니다.</p>
        </div>
      </div>
    </section>`;
  loadPokemonProfileIntoDrawer(name, occurrences);
}

function pokemonOccurrences(name) {
  return WILD_DATA
    .filter(row => row.species.includes(name))
    .map(row => ({ area: row.area, method: row.method, level: row.level, note: row.note || '' }));
}

function pokemonDetailHeader(name, profile = null, loading = false) {
  const types = profile?.types?.length ? profile.types : [];
  return `<section class="pokemon-hero-card">
    <div class="pokemon-hero-bg"><span></span><i></i><b></b></div>
    <div class="pokemon-hero-sprite">
      <img src="${pokemonSprite(name)}" alt="" onerror="this.remove()" />
    </div>
    <div class="pokemon-hero-info">
      <small>${escapeHtml(name)}</small>
      <h2>${escapeHtml(displayName(name))}</h2>
      <div class="type-row">
        ${types.length ? types.map(t => `<span class="type-pill type-${escapeHtml(t)}">${escapeHtml(typeKo(t))}</span>`).join('') : '<span class="type-pill muted">정보 대기</span>'}
      </div>
      <div class="hero-mini-stats">
        <b><span>${escapeHtml(profile?.captureRate ?? (loading ? '?' : '-'))}</span>포획률</b>
        <b><span>${escapeHtml(profile?.baseExperience ?? '?')}</span>기초EXP</b>
        <b><span>${escapeHtml(String(profile?.heightM ?? '?'))}</span>m</b>
        <b><span>${escapeHtml(String(profile?.weightKg ?? '?'))}</span>kg</b>
      </div>
    </div>
  </section>`;
}

function pokemonOccurrencePanel(name, occurrences) {
  const areaCount = new Set(occurrences.map(o => o.area)).size;
  return `<section class="pokemon-info-panel occurrence-panel">
    <header><b>출현 위치</b><span>${num(areaCount)}개 지역 · ${num(occurrences.length)}개 조우표</span></header>
    <div class="occurrence-chips">
      ${occurrences.map(o => `<article>
        <strong>${escapeHtml(areaKo(o.area))}</strong>
        <span>${escapeHtml(methodKo(o.method))} · Lv.${escapeHtml(o.level)}</span>
        ${o.note ? `<small>${escapeHtml(o.note)}</small>` : ''}
      </article>`).join('') || '<p class="muted-text">현재 야생 출현 데이터에는 없습니다.</p>'}
    </div>
  </section>`;
}

async function loadPokemonProfileIntoDrawer(name, occurrences) {
  const target = document.querySelector('#pokemonApiDetail');
  const shell = document.querySelector('.pokemon-detail-shell');
  if (!target || !shell) return;
  try {
    let profile = state.pokemonDetailCache.get(name);
    if (!profile) {
      profile = await fetchPokemonProfile(name);
      state.pokemonDetailCache.set(name, profile);
    }
    if (!document.querySelector('#pokemonApiDetail')) return;
    const hero = shell.querySelector('.pokemon-hero-card');
    if (hero) hero.outerHTML = pokemonDetailHeader(name, profile, false);
    target.className = 'pokemon-api-detail';
    target.innerHTML = pokemonProfileHtml(profile);
  } catch (error) {
    target.className = 'pokemon-api-detail error-detail';
    target.innerHTML = `<b>상세 정보를 불러오지 못했습니다.</b><p>네트워크가 막혀 있어도 출현 위치 데이터는 그대로 사용할 수 있습니다.</p>`;
  }
}

function pokemonProfileHtml(profile) {
  return `<div class="pokemon-info-grid">
    <section class="pokemon-info-panel">
      <header><b>특성</b><span>Ability</span></header>
      <div class="ability-list">
        ${profile.abilities.map(a => `<p><b>${escapeHtml(a.ko || a.name)}</b><span>${a.hidden ? '숨겨진 특성' : '일반 특성'}</span></p>`).join('') || '<p>-</p>'}
      </div>
    </section>
    <section class="pokemon-info-panel">
      <header><b>도감 설명</b><span>Flavor</span></header>
      <p class="flavor-text">${escapeHtml(profile.flavorText || '도감 설명 정보가 없습니다.')}</p>
    </section>
    <section class="pokemon-info-panel stat-panel">
      <header><b>종족값</b><span>Total ${escapeHtml(String(profile.statTotal || 0))}</span></header>
      <div class="stat-bars">
        ${profile.stats.map(s => statBar(s)).join('')}
      </div>
    </section>
  </div>`;
}

function statBar(stat) {
  const labelMap = { hp: 'HP', attack: '공격', defense: '방어', 'special-attack': '특공', 'special-defense': '특방', speed: '스피드' };
  const value = Number(stat.value || 0);
  const width = Math.min(100, Math.round(value / 180 * 100));
  return `<div class="stat-line"><span>${escapeHtml(labelMap[stat.name] || stat.name)}</span><b>${value}</b><i><em style="width:${width}%"></em></i></div>`;
}

function trainerKindLabel(t) {
  if (t.isConsolidatedRival) return '라이벌 통합';
  if (t.isSpecial) return '스페셜';
  if (t.isRematch) return '재대결';
  return '일반';
}

function trainerCard(t) {
  const src = trainerSpriteFor(t.trainer);
  const named = isNamedTrainer(t.trainer) || t.isSpecial || t.isConsolidatedRival;
  const parties = getTrainerParties(t);
  const firstParty = parties[0] || [];
  const title = t.displayName || trainerKo(t.trainer);
  const desc = t.isConsolidatedRival ? `성별 남성 고정 · 스타팅 ${t.variants.length || 1}분기 통합` : partyTextKo(firstParty.slice(0, 6), displayName);
  return `<article class="pixel-card trainer-card trainer-card-v2 ${named ? 'named' : ''} ${t.isConsolidatedRival ? 'rival-card' : ''}" data-trainer-uid="${escapeHtml(t.uid)}">
    <div class="portrait portrait-v2 ${named ? 'portrait-named' : ''}">
      ${src ? `<img src="${src}" alt="" loading="lazy" onerror="this.parentElement.classList.add('fallback');this.remove()" />` : `<span>${escapeHtml(title.slice(0, 1))}</span>`}
    </div>
    <div class="trainer-info">
      <div class="trainer-meta"><span>${escapeHtml(trainerKindLabel(t))}</span><em>${escapeHtml(areaKo(t.area))}</em></div>
      <h3><small>${escapeHtml(String(t.id || ''))}</small>${escapeHtml(title)}</h3>
      <p>${escapeHtml(desc)}</p>
      <div class="party-sprites party-sprites-v2">${firstParty.slice(0, 6).map(p => `<img src="${pokemonSprite(p.species)}" title="${escapeHtml(displayName(p.species))}" alt="" loading="lazy" onerror="this.remove()"/>`).join('')}</div>
      ${t.isConsolidatedRival ? `<div class="starter-badges">${t.variants.map(v => `<b>${escapeHtml(displayName(v.starter))}</b>`).join('')}</div>` : ''}
    </div>
    <span class="open-indicator">▶</span>
  </article>`;
}

function openTrainer(uid) {
  const t = TRAINER_DATA.find(x => x.uid === uid);
  if (!t) return;
  const drawer = document.querySelector('#drawer');
  const title = t.displayName || trainerKo(t.trainer);
  drawer.hidden = false;
  drawer.innerHTML = `<div class="drawer-backdrop" data-close-drawer></div>
    <section class="drawer-panel drawer-panel-v2">
      <button class="drawer-close" data-close-drawer>닫기</button>
      <div class="drawer-title">
        <small>${escapeHtml(areaKo(t.area))} · ${escapeHtml(trainerKindLabel(t))}</small>
        <h2>${escapeHtml(title)}</h2>
        ${t.isConsolidatedRival ? '<p>성별은 남성 라이벌 기준으로 통일했습니다. 스타팅 포켓몬 분기는 아래에 한 번에 묶어 표시합니다.</p>' : ''}
      </div>
      ${t.variants?.length ? rivalVariants(t) : `<div class="drawer-party">${(t.party || []).map(mon => partyDetail(mon, t.isSpecial)).join('')}</div>`}
    </section>`;
}

function rivalVariants(t) {
  return `<div class="variant-list">
    ${t.variants.map(v => `<section class="variant-block">
      <h3>${escapeHtml(v.label)}</h3>
      <div class="drawer-party">${v.party.map(mon => partyDetail(mon, t.isSpecial || v.isSpecial)).join('')}</div>
    </section>`).join('')}
  </div>`;
}

function closeDrawer() {
  const drawer = document.querySelector('#drawer');
  drawer.hidden = true;
  drawer.innerHTML = '';
}

function partyDetail(mon, special) {
  return `<article class="party-detail party-detail-v2">
    <div class="party-sprite-big"><img src="${pokemonSprite(mon.species)}" alt="" onerror="this.remove()" /></div>
    <div>
      <h3>${escapeHtml(displayName(mon.species))}<small>${escapeHtml(mon.species)} · Lv.${escapeHtml(mon.level || '?')}</small></h3>
      ${special ? `<dl>
        <dt>도구</dt><dd>${escapeHtml(mon.item || '-')}</dd>
        <dt>특성</dt><dd>${escapeHtml(mon.ability || '-')}</dd>
        <dt>기술</dt><dd>${escapeHtml((mon.moves || []).join(' / ') || '-')}</dd>
      </dl>` : ''}
    </div>
  </article>`;
}

init();
