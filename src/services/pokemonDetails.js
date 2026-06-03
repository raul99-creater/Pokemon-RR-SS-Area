import { toApiName } from '../utils.js';

const PROFILE_CACHE_KEY = 'rss-pixel-dex-pokemon-profile-cache-v1';
const ABILITY_CACHE_KEY = 'rss-pixel-dex-ability-ko-cache-v1';

let profileCache = readCache(PROFILE_CACHE_KEY);
let abilityCache = readCache(ABILITY_CACHE_KEY);

const TYPE_KO = {
  normal: '노말', fire: '불꽃', water: '물', electric: '전기', grass: '풀', ice: '얼음', fighting: '격투', poison: '독',
  ground: '땅', flying: '비행', psychic: '에스퍼', bug: '벌레', rock: '바위', ghost: '고스트', dragon: '드래곤',
  dark: '악', steel: '강철', fairy: '페어리'
};

export function typeKo(type = '') {
  return TYPE_KO[type] || type || '-';
}

function readCache(key) {
  try { return JSON.parse(localStorage.getItem(key) || '{}'); } catch { return {}; }
}

function saveCache(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}

async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Fetch failed: ${url}`);
  return res.json();
}

function cleanFlavor(text = '') {
  return String(text).replace(/\f/g, ' ').replace(/\n/g, ' ').replace(/\s+/g, ' ').trim();
}

async function abilityKo(apiAbility) {
  const key = apiAbility?.ability?.name;
  if (!key) return { name: '-', ko: '-', hidden: Boolean(apiAbility?.is_hidden) };
  if (!abilityCache[key]) {
    try {
      const data = await fetchJson(apiAbility.ability.url);
      abilityCache[key] = data.names?.find(n => n.language?.name === 'ko')?.name || key;
      saveCache(ABILITY_CACHE_KEY, abilityCache);
    } catch {
      abilityCache[key] = key;
    }
  }
  return { name: key, ko: abilityCache[key], hidden: Boolean(apiAbility.is_hidden) };
}

export async function fetchPokemonProfile(name) {
  const key = toApiName(name);
  if (profileCache[key]) return profileCache[key];

  const [pokemon, species] = await Promise.all([
    fetchJson(`https://pokeapi.co/api/v2/pokemon/${key}`),
    fetchJson(`https://pokeapi.co/api/v2/pokemon-species/${key}`)
  ]);

  const abilities = await Promise.all((pokemon.abilities || []).map(abilityKo));
  const flavorEntry = species.flavor_text_entries?.find(e => e.language?.name === 'ko')
    || species.flavor_text_entries?.find(e => e.language?.name === 'en');

  const profile = {
    key,
    name,
    koName: species.names?.find(n => n.language?.name === 'ko')?.name || name,
    captureRate: species.capture_rate ?? '-',
    baseExperience: pokemon.base_experience ?? '-',
    heightM: pokemon.height != null ? (pokemon.height / 10).toFixed(1) : '-',
    weightKg: pokemon.weight != null ? (pokemon.weight / 10).toFixed(1) : '-',
    types: (pokemon.types || []).sort((a,b)=>a.slot-b.slot).map(t => t.type.name),
    abilities,
    flavorText: cleanFlavor(flavorEntry?.flavor_text || ''),
    stats: (pokemon.stats || []).map(s => ({ name: s.stat.name, value: s.base_stat })),
    statTotal: (pokemon.stats || []).reduce((sum, s) => sum + Number(s.base_stat || 0), 0)
  };

  profileCache[key] = profile;
  saveCache(PROFILE_CACHE_KEY, profileCache);
  return profile;
}
