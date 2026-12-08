// js/sim-club.js
// Finansial Klub, Sponsor, Fasilitas, Pemulihan Cedera, & Edit Nama Klub/Pemain ke IndexedDB

import { state, getManagedClub, getClubPlayers, saveActiveLeagueToStorage } from "./state.js";

export function processWeeklyClubOperations() {
  if (!state.league) return;
  const managed = getManagedClub();
  if (!managed) return;

  const squad = getClubPlayers(managed.id);
  const weeklyWage = squad.reduce((acc, p) => acc + (p.wage || 0), 0);
  const matchdayIncome = Math.round(managed.stadiumCapacity * (22 - managed.tier * 1.5));
  const sponsorIncome = Math.round(managed.facilityLevel * 28000);

  managed.budget += (matchdayIncome + sponsorIncome - weeklyWage);

  for (const p of squad) {
    if (p.injuryWeeks > 0) {
      p.injuryWeeks = Math.max(0, p.injuryWeeks - 1);
    } else {
      p.fitness = Math.min(100, p.fitness + 5);
    }
  }
}

export async function upgradeFacility() {
  const club = getManagedClub();
  if (!club) return { ok: false, msg: "Klub tidak ditemukan." };
  if (club.facilityLevel >= 10) return { ok: false, msg: "Fasilitas sudah mencapai level maksimal (10)." };

  const cost = club.facilityLevel * 1200000;
  if (club.budget < cost) return { ok: false, msg: "Anggaran tidak cukup untuk peningkatan fasilitas." };

  club.budget -= cost;
  club.facilityLevel += 1;
  club.stadiumCapacity += 2500;
  await saveActiveLeagueToStorage();
  return { ok: true, msg: `Fasilitas klub meningkat ke Level ${club.facilityLevel}!` };
}

export async function renameClub(clubId, rawNewName) {
  const club = state.clubMap.get(clubId);
  if (!club) return { ok: false, msg: "Klub tidak ditemukan." };

  const cleanName = String(rawNewName || "").trim().replace(/\s+/g, " ");
  if (cleanName.length < 2) {
    return { ok: false, msg: "Nama klub minimal terdiri dari 2 karakter." };
  }

  const duplicate = state.league.clubs.some(
    c => c.id !== club.id && c.name.toLowerCase() === cleanName.toLowerCase()
  );
  if (duplicate) {
    return { ok: false, msg: `Nama klub "${cleanName}" sudah digunakan klub lain.` };
  }

  const oldName = club.name;
  club.name = cleanName;
  if (club.stadiumName === `Stadion ${oldName}`) {
    club.stadiumName = `Stadion ${cleanName}`;
  }

  await saveActiveLeagueToStorage();
  return { ok: true, msg: `Nama klub diubah menjadi "${cleanName}" (Tersimpan di IndexedDB).` };
}

export async function renamePlayer(playerId, rawNewName) {
  const player = state.playerMap.get(playerId);
  if (!player) return { ok: false, msg: "Pemain tidak ditemukan." };

  const cleanName = String(rawNewName || "").trim().replace(/\s+/g, " ");
  if (cleanName.length < 2) {
    return { ok: false, msg: "Nama pemain minimal terdiri dari 2 karakter." };
  }

  player.name = cleanName;
  await saveActiveLeagueToStorage();
  return { ok: true, msg: `Nama pemain diubah menjadi "${cleanName}" (Tersimpan di IndexedDB).` };
}
