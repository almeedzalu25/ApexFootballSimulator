// js/sim-scheduler.js
// Eksekusi Jadwal & Simulasi 1.800 Klub (36 Zona x 50 Klub) secara Ringan & Cepat

import { state, getZoneClubs, getManagedClub, saveActiveLeagueToStorage } from "./state.js";
import { simulateFixture } from "./sim-match.js";
import { runAllShieldTournaments, applySeasonPromotionRelegation } from "./sim-league.js";
import { processWeeklyClubOperations } from "./sim-club.js";

function getWeekPairings(clubs, week) {
  const n = clubs.length;
  const fixed = clubs[0];
  const rotating = clubs.slice(1);
  const shift = (week - 1) % (n - 1);

  const arr = [
    fixed,
    ...rotating.slice(shift),
    ...rotating.slice(0, shift)
  ];

  const pairs = [];
  const half = n / 2;
  for (let i = 0; i < half; i++) {
    const c1 = arr[i];
    const c2 = arr[n - 1 - i];
    if (week % 2 === 1) {
      pairs.push([c1, c2]);
    } else {
      pairs.push([c2, c1]);
    }
  }
  return pairs;
}

export function getClubNextOpponent(club) {
  if (!state.league || !club) return null;
  const meta = state.league.meta;
  if (meta.phase !== "REGULAR") return null;

  const zoneClubs = getZoneClubs(club.zoneId);
  const pairs = getWeekPairings(zoneClubs, meta.week);
  for (const [h, a] of pairs) {
    if (h.id === club.id) return { opponent: a, venue: "Kandang (H)" };
    if (a.id === club.id) return { opponent: h, venue: "Tandang (A)" };
  }
  return null;
}

export async function advanceOneWeek(persist = true) {
  if (!state.league) return;
  const meta = state.league.meta;

  if (meta.phase === "REGULAR") {
    const managed = getManagedClub();

    for (const zone of state.league.zones) {
      const zoneClubs = getZoneClubs(zone.id);
      const isManagedZone = managed && zone.id === managed.zoneId;
      const pairs = getWeekPairings(zoneClubs, meta.week);

      for (const [home, away] of pairs) {
        const res = simulateFixture(home, away, meta.week, isManagedZone);
        if (managed && (home.id === managed.id || away.id === managed.id)) {
          state.league.news.unshift({
            week: meta.week,
            headline: `Hasil Pekan ${meta.week}: ${home.name} ${res.homeGoals} - ${res.awayGoals} ${away.name}`,
            detail: `Laga ${zone.name} berlangsung sengit dengan perubahan posisi di klasemen zona.`
          });
          if (state.league.news.length > 40) state.league.news.pop();
        }
      }
    }

    processWeeklyClubOperations();

    if (meta.week >= meta.regularWeeks) {
      meta.phase = "SHIELD";
      runAllShieldTournaments();
      state.league.inbox.unshift({
        id: `MSG-SHIELD-${meta.season}`,
        week: meta.week,
        from: "Komite Kompetisi",
        subject: `Bagan Turnamen Shield Musim ${meta.season} Dirilis`,
        body: `Musim reguler 49 pekan selesai! Turnamen Shield memperebutkan 6 tiket promosi di tiap batas tier telah disimulasikan. Tekan 'Tuntaskan Fase' untuk mengesahkan promosi/degradasi musim baru.`
      });
    } else {
      meta.week += 1;
    }
  } else if (meta.phase === "SHIELD") {
    applySeasonPromotionRelegation();
    meta.season += 1;
    meta.week = 1;
    meta.phase = "REGULAR";
    state.league.inbox.unshift({
      id: `MSG-NEW-${meta.season}`,
      week: 1,
      from: "Dewan Direksi",
      subject: `Musim ${meta.season} Dimulai (Rebalancing 50 Klub/Zona Selesai)`,
      body: `Seluruh promosi dan degradasi berbasis Turnamen Shield telah disahkan. Setiap zona kembali tepat 50 klub.`
    });
  }

  if (persist) {
    await saveActiveLeagueToStorage();
  }
}

export async function advanceMultipleWeeks(count = 5) {
  for (let i = 0; i < count; i++) {
    if (state.league.meta.phase !== "REGULAR") break;
    await advanceOneWeek(false);
  }
  await saveActiveLeagueToStorage();
}

export async function completeCurrentPhase() {
  if (!state.league) return;
  if (state.league.meta.phase === "REGULAR") {
    while (state.league.meta.phase === "REGULAR") {
      await advanceOneWeek(false);
    }
    await saveActiveLeagueToStorage();
  } else {
    await advanceOneWeek(true);
  }
}
