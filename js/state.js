// js/state.js
// Manajemen State Dinamis Berbasis 1 File JSON Terpadu + Penyimpanan IndexedDB Berkapasitas Besar

import { PYRAMID_BLUEPRINT, REGULAR_WEEKS } from "./pyramid-config.js";

const DB_NAME = "ApexPyramidDirectorDB";
const DB_VERSION = 1;
const STORE_LEAGUES = "leagues";
const STORE_META = "app_meta";

export const state = {
  league: null,         // Objek JSON terpadu liga aktif
  clubMap: new Map(),   // Index cepat clubId -> club
  playerMap: new Map(), // Index cepat playerId -> player
  zoneMap: new Map(),   // Index cepat zoneId -> zone
  ui: {
    activeMenu: "m01",
    selectedTier: 1,
    selectedZoneId: null,
    managedClubId: null,
    menuFilter: "",
    simSpeed: "normal",
    currencySymbol: "€"
  }
};

function openDatabase() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = event => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(STORE_LEAGUES)) {
        db.createObjectStore(STORE_LEAGUES, { keyPath: "meta.leagueId" });
      }
      if (!db.objectStoreNames.contains(STORE_META)) {
        db.createObjectStore(STORE_META, { keyPath: "key" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export function rebuildIndexes() {
  state.clubMap.clear();
  state.playerMap.clear();
  state.zoneMap.clear();
  if (!state.league) return;

  for (const z of state.league.zones || []) {
    state.zoneMap.set(z.id, z);
  }
  for (const c of state.league.clubs || []) {
    state.clubMap.set(c.id, c);
  }
  for (const p of state.league.players || []) {
    state.playerMap.set(p.id, p);
  }

  if (!state.ui.managedClubId || !state.clubMap.has(state.ui.managedClubId)) {
    const tier1Club = state.league.clubs.find(c => c.tier === 1) || state.league.clubs[0];
    state.ui.managedClubId = tier1Club ? tier1Club.id : null;
  }

  const managed = getManagedClub();
  if (managed && !state.ui.selectedZoneId) {
    state.ui.selectedTier = managed.tier;
    state.ui.selectedZoneId = managed.zoneId;
  }
}

export function getManagedClub() {
  return state.clubMap.get(state.ui.managedClubId) || state.league?.clubs?.[0] || null;
}

export function getClubPlayers(clubId) {
  if (!state.league) return [];
  return state.league.players.filter(p => p.clubId === clubId);
}

export function getZoneClubs(zoneId) {
  if (!state.league) return [];
  return state.league.clubs.filter(c => c.zoneId === zoneId);
}

export function getZonesByTier(tier) {
  if (!state.league) return [];
  return state.league.zones.filter(z => Number(z.tier) === Number(tier));
}

export function validateLeagueJson(raw) {
  if (!raw || typeof raw !== "object") {
    throw new Error("Format file bukan objek JSON yang valid.");
  }
  if (!raw.meta || !raw.meta.leagueName) {
    throw new Error("Metadata liga (`meta.leagueName`) tidak ditemukan di dalam JSON.");
  }
  if (!Array.isArray(raw.zones) || !Array.isArray(raw.clubs) || !Array.isArray(raw.players)) {
    throw new Error("JSON harus memuat array `zones`, `clubs`, dan `players` dalam satu paket terpadu.");
  }
  if (raw.clubs.length === 0 || raw.players.length === 0) {
    throw new Error("Data `clubs` atau `players` tidak boleh kosong.");
  }
  return true;
}

export async function loadLeagueObject(leagueData, persist = true) {
  validateLeagueJson(leagueData);

  leagueData.meta.leagueId = leagueData.meta.leagueId || slugify(leagueData.meta.leagueName);
  leagueData.meta.season = Number(leagueData.meta.season || 1);
  leagueData.meta.week = Number(leagueData.meta.week || 1);
  leagueData.meta.regularWeeks = Number(leagueData.meta.regularWeeks || REGULAR_WEEKS);
  leagueData.meta.phase = leagueData.meta.phase || "REGULAR";
  leagueData.meta.promoQuota = Number(leagueData.meta.promoQuota || 6);
  leagueData.meta.relegQuota = Number(leagueData.meta.relegQuota || 6);
  leagueData.pyramid = Array.isArray(leagueData.pyramid) && leagueData.pyramid.length
    ? leagueData.pyramid
    : PYRAMID_BLUEPRINT;
  leagueData.competitions = leagueData.competitions || {
    shieldBrackets: {},
    history: [],
    topScorers: []
  };
  leagueData.inbox = leagueData.inbox || [];
  leagueData.news = leagueData.news || [];
  leagueData.shortlist = leagueData.shortlist || [];
  leagueData.scouts = leagueData.scouts || [];
  leagueData.transfers = leagueData.transfers || [];
  leagueData.lore = leagueData.lore || [];

  state.league = leagueData;
  state.ui.selectedTier = 1;
  const tier1Zone = leagueData.zones.find(z => z.tier === 1) || leagueData.zones[0];
  state.ui.selectedZoneId = tier1Zone ? tier1Zone.id : null;
  state.ui.managedClubId = leagueData.meta.managedClubId || (leagueData.clubs[0]?.id ?? null);

  rebuildIndexes();

  if (persist) {
    await saveActiveLeagueToStorage();
  }
}

export async function saveActiveLeagueToStorage() {
  if (!state.league) return false;
  try {
    state.league.meta.managedClubId = state.ui.managedClubId;
    state.league.meta.updatedAt = new Date().toISOString();
    const db = await openDatabase();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction([STORE_LEAGUES, STORE_META], "readwrite");
      tx.objectStore(STORE_LEAGUES).put(state.league);
      tx.objectStore(STORE_META).put({ key: "lastActiveLeagueId", value: state.league.meta.leagueId });
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  } catch (err) {
    console.warn("Gagal menyimpan ke IndexedDB:", err);
    return false;
  }
}

export async function listSavedLeagues() {
  try {
    const db = await openDatabase();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_LEAGUES, "readonly");
      const req = tx.objectStore(STORE_LEAGUES).getAll();
      req.onsuccess = () => {
        const all = req.result || [];
        resolve(all.map(item => ({
          leagueId: item.meta.leagueId,
          leagueName: item.meta.leagueName,
          culture: item.meta.culture || "Kustom",
          season: item.meta.season || 1,
          week: item.meta.week || 1,
          clubCount: item.clubs?.length || 0,
          updatedAt: item.meta.updatedAt || "-"
        })));
      };
      req.onerror = () => reject(req.error);
    });
  } catch (_) {
    return [];
  }
}

export async function loadSavedLeagueById(leagueId) {
  if (!leagueId) return false;
  try {
    const db = await openDatabase();
    const record = await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_LEAGUES, "readonly");
      const req = tx.objectStore(STORE_LEAGUES).get(leagueId);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
    if (!record) return false;
    await loadLeagueObject(record, false);
    const txMeta = db.transaction(STORE_META, "readwrite");
    txMeta.objectStore(STORE_META).put({ key: "lastActiveLeagueId", value: leagueId });
    return true;
  } catch (_) {
    return false;
  }
}

export async function getLastActiveLeagueId() {
  try {
    const db = await openDatabase();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_META, "readonly");
      const req = tx.objectStore(STORE_META).get("lastActiveLeagueId");
      req.onsuccess = () => resolve(req.result?.value || null);
      req.onerror = () => resolve(null);
    });
  } catch (_) {
    return null;
  }
}

export function slugify(text) {
  return String(text || "liga-kustom")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "liga-kustom";
}
