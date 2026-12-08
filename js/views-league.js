// js/views-league.js
// Renderer Tampilan Menu 21-25 (Klasemen Zona, Bagan Turnamen Shield, Statistik, Riwayat, Peta Piramida, Ensiklopedia)

import { state, getManagedClub } from "./state.js";
import { getZoneStandings, getCombinedTierStandings, runAllShieldTournaments } from "./sim-league.js";
import { getTierRule, getShieldQualifiersPerZone } from "./pyramid-config.js";
import { openClubRenameModal } from "./ui-shared.js";

let leagueSubTab = "zone";

export function renderLeagueViews(menuId) {
  const tier = state.ui.selectedTier;
  const zoneId = state.ui.selectedZoneId;
  const managed = getManagedClub();

  if (menuId === "m21") {
    const rule = getTierRule(tier, state.league.pyramid);
    const shieldCut = getShieldQualifiersPerZone(rule.zones);

    if (leagueSubTab === "shield-table") {
      const combined = getCombinedTierStandings(tier);
      return `
        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;flex-wrap:wrap;gap:8px;">
            <h3>Klasemen Gabungan Tier ${tier} (Shield Race • ${combined.length} Klub)</h3>
            <div>
              <button class="btn btn-sm" data-ltab="zone">Klasemen Zona</button>
              <button class="btn btn-sm btn-primary" data-ltab="shield-table">Klasemen Gabungan Shield</button>
              <button class="btn btn-sm" data-ltab="shield-bracket">Bagan Turnamen Shield</button>
            </div>
          </div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>#</th><th>Klub</th><th>Zona Asal</th><th>Main</th><th>M</th><th>S</th><th>K</th><th>SG</th><th>Poin</th></tr></thead>
              <tbody>
                ${combined.map((c, idx) => `
                  <tr class="${managed && c.id === managed.id ? "highlight-row" : ""}">
                    <td><b>${idx + 1}</b></td>
                    <td>${c.name}</td>
                    <td><span class="badge">${c.zoneId}</span></td>
                    <td>${c.table.played}</td><td>${c.table.won}</td><td>${c.table.drawn}</td><td>${c.table.lost}</td>
                    <td>${c.table.gf - c.table.ga}</td>
                    <td><b>${c.table.pts}</b></td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    if (leagueSubTab === "shield-bracket") {
      const brackets = state.league.competitions.shieldBrackets || {};
      const activeBracket = brackets[tier] || (tier >= 2 ? runAllShieldTournaments()[tier] : null);
      return `
        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;flex-wrap:wrap;gap:8px;">
            <h3>Turnamen Shield Tier ${tier} (Kuota Promosi: 6 Klub)</h3>
            <div>
              <button class="btn btn-sm" data-ltab="zone">Klasemen Zona</button>
              <button class="btn btn-sm" data-ltab="shield-table">Klasemen Gabungan Shield</button>
              <button class="btn btn-sm btn-primary" data-ltab="shield-bracket">Bagan Turnamen Shield</button>
            </div>
          </div>
          ${tier === 1
            ? `<p><b>Tier 1</b> adalah kasta tertinggi (Peringkat #1 dinobatkan sebagai Juara Nasional ${state.league.meta.leagueName}).</p>`
            : activeBracket
              ? `
                <p class="card-sub">Kandidat teratas lintas zona beradu memperebutkan <b>${activeBracket.quota} tiket promosi</b> ke Tier ${tier - 1}.</p>
                <div class="table-wrap">
                  <table>
                    <thead><tr><th>Babak</th><th>Unggulan Kandang</th><th>Skor</th><th>Unggulan Tandang</th><th>Pemenang Tiket Promosi</th></tr></thead>
                    <tbody>
                      ${activeBracket.matches.map(m => `
                        <tr>
                          <td>${m.round}</td>
                          <td>#${m.homeSeed} ${m.homeName} (${m.homeZone})</td>
                          <td><b>${m.score}</b></td>
                          <td>#${m.awaySeed} ${m.awayName} (${m.awayZone})</td>
                          <td><span class="badge badge-green">${m.winnerName}</span></td>
                        </tr>
                      `).join("")}
                    </tbody>
                  </table>
                </div>
              `
              : `<p>Bagan Turnamen Shield akan aktif setelah pekan ke-49 selesai.</p>`
          }
        </div>
      `;
    }

    const standings = getZoneStandings(zoneId);
    const zoneObj = state.zoneMap.get(zoneId);
    return `
      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;flex-wrap:wrap;gap:8px;">
          <h3>Klasemen ${zoneObj ? zoneObj.name : zoneId} (50 Klub • Klik ✎ untuk koreksi nama klub)</h3>
          <div>
            <button class="btn btn-sm btn-primary" data-ltab="zone">Klasemen Zona</button>
            <button class="btn btn-sm" data-ltab="shield-table">Klasemen Gabungan Shield</button>
            <button class="btn btn-sm" data-ltab="shield-bracket">Bagan Turnamen Shield</button>
          </div>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>#</th><th>Klub</th><th>Main</th><th>M</th><th>S</th><th>K</th><th>GM</th><th>GK</th><th>SG</th><th>Poin</th><th>Status</th><th>Edit</th></tr></thead>
            <tbody>
              ${standings.map((c, idx) => {
                const pos = idx + 1;
                let rowClass = managed && c.id === managed.id ? "highlight-row " : "";
                let statusBadge = "-";
                if (tier === 1 && pos === 1) {
                  rowClass += "promo-zone";
                  statusBadge = `<span class="badge badge-green">Juara</span>`;
                } else if (tier >= 2 && pos <= shieldCut) {
                  rowClass += "shield-zone";
                  statusBadge = `<span class="badge badge-blue">Zona Shield</span>`;
                } else if (tier <= 9 && pos > 50 - Math.max(1, Math.floor(6 / rule.zones))) {
                  rowClass += "releg-zone";
                  statusBadge = `<span class="badge badge-red">Degradasi</span>`;
                }
                return `
                  <tr class="${rowClass}">
                    <td><b>${pos}</b></td>
                    <td>${c.name}</td>
                    <td>${c.table.played}</td><td>${c.table.won}</td><td>${c.table.drawn}</td><td>${c.table.lost}</td>
                    <td>${c.table.gf}</td><td>${c.table.ga}</td><td>${c.table.gf - c.table.ga}</td>
                    <td><b>${c.table.pts}</b></td>
                    <td>${statusBadge}</td>
                    <td><button class="btn btn-sm" data-edit-club="${c.id}" title="Edit Nama Klub">✎</button></td>
                  </tr>
                `;
              }).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  if (menuId === "m22") {
    const scorers = [...state.league.players]
      .filter(p => p.stats.goals > 0)
      .sort((a, b) => b.stats.goals - a.stats.goals || b.stats.assists - a.stats.assists)
      .slice(0, 30);

    return `
      <div class="card">
        <h3>Statistik Top Skor & Assist (${state.league.meta.leagueName})</h3>
        ${scorers.length
          ? `<div class="table-wrap"><table><thead><tr><th>#</th><th>Pemain</th><th>Klub</th><th>Pos</th><th>Main</th><th>Gol</th><th>Assist</th></tr></thead><tbody>${scorers.map((p, i) => `<tr><td>${i + 1}</td><td><b>${p.name}</b></td><td>${state.clubMap.get(p.clubId)?.name || "-"}</td><td>${p.pos}</td><td>${p.stats.apps}</td><td><b>${p.stats.goals}</b></td><td>${p.stats.assists}</td></tr>`).join("")}</tbody></table></div>`
          : `<p>Belum ada gol tercipta. Jalankan simulasi pekan pertandingan terlebih dahulu.</p>`
        }
      </div>
    `;
  }

  if (menuId === "m23") {
    const hist = state.league.competitions.history || [];
    return `
      <div class="card">
        <h3>Riwayat & Arsip Juara Musim</h3>
        ${hist.length
          ? `<div class="table-wrap"><table><thead><tr><th>Musim</th><th>Juara Tier 1</th><th>Poin Akhir</th></tr></thead><tbody>${hist.map(h => `<tr><td>Musim ${h.season}</td><td><b>${h.championName}</b></td><td>${h.pts}</td></tr>`).join("")}</tbody></table></div>`
          : `<p>Belum ada arsip musim selesai. Selesaikan musim perdana untuk mencatat juara pertama.</p>`
        }
      </div>
    `;
  }

  if (menuId === "m24") {
    return `
      <div class="card">
        <h3>Peta Piramida 10 Tier & 36 Zona (${state.league.clubs.length.toLocaleString("id-ID")} Klub)</h3>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Tier</th><th>Jumlah Zona</th><th>Klub per Zona</th><th>Total Klub Tier</th><th>Mekanisme Promosi</th><th>Kuota Promosi/Degradasi</th></tr></thead>
            <tbody>
              ${state.league.pyramid.map(t => `
                <tr>
                  <td><b>Tier ${t.tier}</b></td>
                  <td>${t.zones} Zona</td>
                  <td>${t.clubsPerZone} Klub</td>
                  <td>${t.zones * t.clubsPerZone} Klub</td>
                  <td>${t.tier === 1 ? "Juara Nasional" : t.zones === 1 ? "Playoff Zona Tunggal" : "Turnamen Shield Lintas Zona"}</td>
                  <td>${t.tier === 1 ? "0 / 6 Klub" : t.tier === 10 ? "6 / 0 Klub" : "6 / 6 Klub"}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  return `
    <div class="card">
      <h3>Ensiklopedia & Basis Data Dunia (${state.league.meta.leagueName})</h3>
      ${state.league.lore.map(item => `
        <div style="padding:10px;border:1px solid var(--border);border-radius:8px;margin-bottom:8px;">
          <span class="badge badge-blue">${item.category}</span>
          <h4 style="margin:6px 0;">${item.title}</h4>
          <p style="margin:0;color:#cbd5e1;">${item.content}</p>
        </div>
      `).join("")}
    </div>
  `;
}

export function bindLeagueEvents(rerender) {
  document.querySelectorAll("[data-ltab]").forEach(btn => {
    btn.addEventListener("click", () => {
      leagueSubTab = btn.getAttribute("data-ltab");
      rerender();
    });
  });

  document.querySelectorAll("[data-edit-club]").forEach(btn => {
    btn.addEventListener("click", () => {
      openClubRenameModal(btn.getAttribute("data-edit-club"), rerender);
    });
  });
}
