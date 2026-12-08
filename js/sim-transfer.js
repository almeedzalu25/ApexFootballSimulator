// js/sim-transfer.js
// Bursa Transfer, Pencarian Pemain, Shortlist, Negosiasi Kontrak, & Pinjaman

import { state, getManagedClub, saveActiveLeagueToStorage } from "./state.js";

export async function toggleShortlist(playerId) {
  if (!state.league) return false;
  const idx = state.league.shortlist.indexOf(playerId);
  if (idx >= 0) {
    state.league.shortlist.splice(idx, 1);
    await saveActiveLeagueToStorage();
    return false;
  } else {
    state.league.shortlist.push(playerId);
    await saveActiveLeagueToStorage();
    return true;
  }
}

export async function buyPlayer(playerId) {
  const club = getManagedClub();
  const player = state.playerMap.get(playerId);
  if (!club || !player) return { ok: false, msg: "Data pemain atau klub tidak valid." };
  if (player.clubId === club.id) return { ok: false, msg: "Pemain sudah berada di skuad Anda." };

  const fee = player.marketValue;
  if (club.budget < fee) {
    return { ok: false, msg: "Anggaran transfer klub tidak mencukupi." };
  }

  const sellerClub = state.clubMap.get(player.clubId);
  club.budget -= fee;
  if (sellerClub) sellerClub.budget += fee;

  player.clubId = club.id;
  player.contractYears = 4;

  state.league.transfers.unshift({
    season: state.league.meta.season,
    week: state.league.meta.week,
    playerId: player.id,
    playerName: player.name,
    fromClub: sellerClub ? sellerClub.name : "Bebas Transfer",
    toClub: club.name,
    fee
  });

  await saveActiveLeagueToStorage();
  return { ok: true, msg: `${player.name} resmi direkrut ke ${club.name}!` };
}

export async function renewPlayerContract(playerId, extraYears = 2) {
  const club = getManagedClub();
  const player = state.playerMap.get(playerId);
  if (!club || !player || player.clubId !== club.id) {
    return { ok: false, msg: "Pemain bukan bagian dari klub Anda." };
  }
  player.contractYears += extraYears;
  player.wage = Math.round(player.wage * 1.12);
  player.moral = Math.min(100, player.moral + 6);
  await saveActiveLeagueToStorage();
  return { ok: true, msg: `Kontrak ${player.name} diperpanjang +${extraYears} tahun.` };
}
