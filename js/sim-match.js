// js/sim-match.js
// Mesin Simulasi Pertandingan (Kekuatan Tim, Taktik, Kebugaran, Cedera, & Pencetak Gol)

import { getClubPlayers } from "./state.js";

export function computeClubStrength(club) {
  const squad = getClubPlayers(club.id).filter(p => p.injuryWeeks === 0);
  if (!squad.length) return 45;
  const sorted = [...squad].sort((a, b) => b.ovr - a.ovr).slice(0, 11);
  const avgOvr = sorted.reduce((acc, p) => acc + p.ovr * (0.65 + (p.fitness / 100) * 0.35), 0) / sorted.length;
  const mentalityBonus = club.tactic?.mentality === "Menyerang" ? 1.5 : club.tactic?.mentality === "Bertahan" ? -0.5 : 0.5;
  return avgOvr + mentalityBonus;
}

export function simulateFixture(homeClub, awayClub, week, recordPlayerStats = true) {
  const homeStr = computeClubStrength(homeClub) + 2.4;
  const awayStr = computeClubStrength(awayClub);

  const diff = (homeStr - awayStr) / 14;
  const expectedHome = Math.max(0.25, 1.45 + diff);
  const expectedAway = Math.max(0.2, 1.15 - diff * 0.8);

  const homeGoals = sampleGoals(expectedHome);
  const awayGoals = sampleGoals(expectedAway);

  homeClub.table.played += 1;
  awayClub.table.played += 1;
  homeClub.table.gf += homeGoals;
  homeClub.table.ga += awayGoals;
  awayClub.table.gf += awayGoals;
  awayClub.table.ga += homeGoals;

  if (homeGoals > awayGoals) {
    homeClub.table.won += 1;
    homeClub.table.pts += 3;
    awayClub.table.lost += 1;
    pushForm(homeClub, "W");
    pushForm(awayClub, "L");
  } else if (awayGoals > homeGoals) {
    awayClub.table.won += 1;
    awayClub.table.pts += 3;
    homeClub.table.lost += 1;
    pushForm(homeClub, "L");
    pushForm(awayClub, "W");
  } else {
    homeClub.table.drawn += 1;
    awayClub.table.drawn += 1;
    homeClub.table.pts += 1;
    awayClub.table.pts += 1;
    pushForm(homeClub, "D");
    pushForm(awayClub, "D");
  }

  if (recordPlayerStats) {
    applySquadMatchEffects(homeClub.id, homeGoals);
    applySquadMatchEffects(awayClub.id, awayGoals);
  }

  return {
    week,
    homeId: homeClub.id,
    awayId: awayClub.id,
    homeGoals,
    awayGoals
  };
}

function sampleGoals(lambda) {
  const L = Math.exp(-Math.min(5.5, lambda));
  let k = 0;
  let p = 1;
  do {
    k++;
    p *= Math.random();
  } while (p > L && k < 9);
  return k - 1;
}

function pushForm(club, res) {
  club.table.form.push(res);
  if (club.table.form.length > 5) club.table.form.shift();
}

function applySquadMatchEffects(clubId, goalsScored) {
  const squad = getClubPlayers(clubId);
  if (!squad.length) return;

  const available = squad.filter(p => p.injuryWeeks === 0);
  const xi = [...available].sort((a, b) => b.ovr - a.ovr).slice(0, 11);

  for (const p of xi) {
    p.stats.apps += 1;
    p.fitness = Math.max(58, p.fitness - (3 + Math.floor(Math.random() * 4)));
    if (Math.random() < 0.008) {
      p.injuryWeeks = 1 + Math.floor(Math.random() * 3);
    }
  }

  const outfield = xi.filter(p => p.pos !== "GK");
  for (let g = 0; g < goalsScored; g++) {
    if (!outfield.length) break;
    const scorer = outfield[Math.floor(Math.random() * outfield.length)];
    scorer.stats.goals += 1;
    const assister = outfield[Math.floor(Math.random() * outfield.length)];
    if (assister && assister.id !== scorer.id) {
      assister.stats.assists += 1;
    }
  }
}
