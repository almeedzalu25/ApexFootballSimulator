// js/sim-league.js
// Klasemen Zona, Klasemen Gabungan Shield, Turnamen Shield (Kuota 6 Klub), & Rebalancing 50 Klub/Zona

import { state, getZonesByTier, getZoneClubs } from "./state.js";
import { getTierRule, getShieldQualifiersPerZone, CLUBS_PER_ZONE } from "./pyramid-config.js";
import { computeClubStrength } from "./sim-match.js";

export function sortStandings(clubs) {
  return [...clubs].sort((a, b) => {
    if (b.table.pts !== a.table.pts) return b.table.pts - a.table.pts;
    const gdA = a.table.gf - a.table.ga;
    const gdB = b.table.gf - b.table.ga;
    if (gdB !== gdA) return gdB - gdA;
    if (b.table.gf !== a.table.gf) return b.table.gf - a.table.gf;
    return a.name.localeCompare(b.name);
  });
}

export function getZoneStandings(zoneId) {
  return sortStandings(getZoneClubs(zoneId));
}

export function getCombinedTierStandings(tier) {
  const zones = getZonesByTier(tier);
  const allClubs = zones.flatMap(z => getZoneClubs(z.id));
  return sortStandings(allClubs);
}

export function runAllShieldTournaments() {
  if (!state.league) return;
  const promoQuota = Number(state.league.meta.promoQuota || 6);
  const brackets = {};

  for (let tier = 2; tier <= 10; tier++) {
    const rule = getTierRule(tier, state.league.pyramid);
    const zones = getZonesByTier(tier);
    const perZonePick = getShieldQualifiersPerZone(rule.zones);

    const candidates = [];
    for (const z of zones) {
      const table = getZoneStandings(z.id);
      candidates.push(...table.slice(0, perZonePick));
    }

    const seeded = sortStandings(candidates).map((club, idx) => ({
      seed: idx + 1,
      clubId: club.id,
      clubName: club.name,
      zoneId: club.zoneId,
      pts: club.table.pts,
      gd: club.table.gf - club.table.ga
    }));

    const promotedSet = new Set();
    const matches = [];

    let activePool = [...seeded];
    if (activePool.length >= 12) {
      const directBye = activePool.slice(0, 2);
      directBye.forEach(d => promotedSet.add(d.clubId));
      activePool = activePool.slice(2);
    }

    let left = 0;
    let right = activePool.length - 1;
    while (promotedSet.size < promoQuota && left < right) {
      const home = activePool[left];
      const away = activePool[right];
      const hClub = state.clubMap.get(home.clubId);
      const aClub = state.clubMap.get(away.clubId);

      const hScore = Math.max(0, Math.round((computeClubStrength(hClub) + 3 + Math.random() * 14) / 28));
      let aScore = Math.max(0, Math.round((computeClubStrength(aClub) + Math.random() * 14) / 28));
      if (hScore === aScore) aScore = Math.max(0, aScore - 1);

      const winner = hScore > aScore ? home : away;
      promotedSet.add(winner.clubId);

      matches.push({
        round: "Shield Playoff",
        homeSeed: home.seed,
        homeName: home.clubName,
        homeZone: home.zoneId,
        awaySeed: away.seed,
        awayName: away.clubName,
        awayZone: away.zoneId,
        score: `${hScore} - ${aScore}`,
        winnerId: winner.clubId,
        winnerName: winner.clubName
      });

      left++;
      right--;
    }

    brackets[tier] = {
      tier,
      quota: promoQuota,
      seeded,
      matches,
      promotedClubIds: Array.from(promotedSet)
    };
  }

  state.league.competitions.shieldBrackets = brackets;
  return brackets;
}

export function applySeasonPromotionRelegation() {
  if (!state.league) return;
  const brackets = state.league.competitions.shieldBrackets || runAllShieldTournaments();
  const relegQuota = Number(state.league.meta.relegQuota || 6);

  const tier1Top = getCombinedTierStandings(1)[0];
  if (tier1Top) {
    state.league.competitions.history.unshift({
      season: state.league.meta.season,
      championId: tier1Top.id,
      championName: tier1Top.name,
      pts: tier1Top.table.pts
    });
  }

  for (let upperTier = 1; upperTier <= 9; upperTier++) {
    const lowerTier = upperTier + 1;
    const upperZones = getZonesByTier(upperTier);
    const lowerZones = getZonesByTier(lowerTier);

    const perUpperZoneDrop = Math.max(1, Math.floor(relegQuota / upperZones.length));
    const relegatedClubs = [];
    for (const uz of upperZones) {
      const st = getZoneStandings(uz.id);
      relegatedClubs.push(...st.slice(-perUpperZoneDrop));
    }

    const promotedIds = brackets[lowerTier]?.promotedClubIds || [];
    const promotedClubs = promotedIds
      .map(id => state.clubMap.get(id))
      .filter(Boolean)
      .slice(0, relegQuota);

    const vacatedUpperZones = promotedClubs.map(c => c.zoneId);
    const vacatedLowerZones = relegatedClubs.map(c => c.zoneId);

    promotedClubs.forEach((club, idx) => {
      const targetUpperZoneId = vacatedLowerZones[idx % vacatedLowerZones.length] || upperZones[0].id;
      club.tier = upperTier;
      club.zoneId = targetUpperZoneId;
    });

    relegatedClubs.forEach((club, idx) => {
      const targetLowerZoneId = vacatedUpperZones[idx % vacatedUpperZones.length] || lowerZones[idx % lowerZones.length].id;
      club.tier = lowerTier;
      club.zoneId = targetLowerZoneId;
    });

    rebalanceTierZones(upperTier, CLUBS_PER_ZONE);
    rebalanceTierZones(lowerTier, CLUBS_PER_ZONE);
  }

  for (const club of state.league.clubs) {
    club.table = { played: 0, won: 0, drawn: 0, lost: 0, gf: 0, ga: 0, pts: 0, form: [] };
  }
  for (const player of state.league.players) {
    player.fitness = 100;
    player.injuryWeeks = 0;
    player.stats = { apps: 0, goals: 0, assists: 0, yellow: 0, red: 0 };
  }
}

function rebalanceTierZones(tier, targetCount) {
  const zones = getZonesByTier(tier);
  if (zones.length <= 1) return;

  const overflow = [];
  for (const z of zones) {
    const list = getZoneClubs(z.id);
    while (list.length > targetCount) {
      overflow.push(list.pop());
    }
  }
  for (const z of zones) {
    const list = getZoneClubs(z.id);
    while (list.length < targetCount && overflow.length > 0) {
      const moved = overflow.pop();
      moved.zoneId = z.id;
      list.push(moved);
    }
  }
}
