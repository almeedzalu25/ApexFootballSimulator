// js/views-manager.js
// Renderer Tampilan Menu 1-5 (Markas & Ruang Kerja Manajer)

import { state, getManagedClub, getClubPlayers } from "./state.js";
import { formatMoney } from "./ui-shared.js";
import { getZoneStandings } from "./sim-league.js";
import { getClubNextOpponent } from "./sim-scheduler.js";

export function renderManagerViews(menuId) {
  const club = getManagedClub();
  if (!club) return `<div class="card">Data klub tidak tersedia.</div>`;

  if (menuId === "m01") {
    const standings = getZoneStandings(club.zoneId);
    const rank = standings.findIndex(c => c.id === club.id) + 1;
    const next = getClubNextOpponent(club);
    const squad = getClubPlayers(club.id);
    const avgOvr = squad.length ? (squad.reduce((a, b) => a + b.ovr, 0) / squad.length).toFixed(1) : "-";

    return `
      <div class="grid-4">
        <div class="stat-box"><div class="stat-label">Peringkat Zona</div><div class="stat-value">#${rank} / 50</div></div>
        <div class="stat-box"><div class="stat-label">Poin Musim Ini</div><div class="stat-value">${club.table.pts} Poin</div></div>
        <div class="stat-box"><div class="stat-label">Rata-rata OVR Skuad</div><div class="stat-value">${avgOvr}</div></div>
        <div class="stat-box"><div class="stat-label">Saldo Kas Klub</div><div class="stat-value" style="color:#34d399;">${formatMoney(club.budget)}</div></div>
      </div>

      <div class="grid-2">
        <div class="card">
          <h3>Laga Berikutnya</h3>
          ${next
            ? `<p>Lawan: <b>${next.opponent.name}</b> (${next.venue})</p>
               <p>Pekan ke-<b>${state.league.meta.week}</b> dari ${state.league.meta.regularWeeks} pekan musim reguler.</p>`
            : `<p>Musim reguler telah selesai. Cek bagan <b>Turnamen Shield</b> di menu Kompetisi.</p>`
          }
        </div>
        <div class="card">
          <h3>Sorotan Berita Terbaru</h3>
          ${state.league.news.slice(0, 4).map(n => `
            <div style="margin-bottom:8px;padding-bottom:8px;border-bottom:1px solid var(--border);">
              <div style="font-weight:700;font-size:13px;">${n.headline}</div>
              <div style="font-size:11.5px;color:var(--text-muted);">${n.detail}</div>
            </div>
          `).join("")}
        </div>
      </div>
    `;
  }

  if (menuId === "m02") {
    return `
      <div class="card">
        <h3>Kotak Masuk Manajer (${state.league.inbox.length} Pesan)</h3>
        ${state.league.inbox.map(msg => `
          <div style="padding:10px;border:1px solid var(--border);border-radius:8px;margin-bottom:8px;background:var(--bg-panel);">
            <div style="display:flex;justify-content:space-between;font-size:11.5px;color:var(--text-muted);">
              <span>Dari: <b>${msg.from}</b></span>
              <span>Pekan ${msg.week}</span>
            </div>
            <div style="font-weight:700;margin:4px 0;">${msg.subject}</div>
            <div style="font-size:12.5px;color:#cbd5e1;">${msg.body}</div>
          </div>
        `).join("")}
      </div>
    `;
  }

  if (menuId === "m03") {
    const rows = [];
    for (let w = 1; w <= Math.min(15, state.league.meta.regularWeeks); w++) {
      rows.push(`<tr><td>Pekan ${w}</td><td>Liga Reguler (${club.zoneId})</td><td>${w < state.league.meta.week ? '<span class="badge badge-green">Selesai</span>' : '<span class="badge">Terjadwal</span>'}</td></tr>`);
    }
    return `
      <div class="card">
        <h3>Kalender Kompetisi ${state.league.meta.leagueName}</h3>
        <p class="card-sub">49 Pekan Liga Reguler Penuh + Fase Pasca-Musim Turnamen Shield (Kuota Promosi 6 Klub).</p>
        <div class="table-wrap"><table><thead><tr><th>Jadwal</th><th>Fase</th><th>Status</th></tr></thead><tbody>${rows.join("")}</tbody></table></div>
      </div>
    `;
  }

  if (menuId === "m04") {
    return `
      <div class="card">
        <h3>Target & Ekspektasi Dewan Direksi</h3>
        <p>Klub: <b>${club.name}</b> (Tier ${club.tier})</p>
        <p>Target Utama: <b>Finis di zona aman atau menembus kualifikasi Turnamen Shield (Top ${club.tier <= 3 ? 8 : 4})</b></p>
        <p>Kebijakan Finansial: <b>Jaga neraca kas tetap positif & pertahankan struktur gaji sehat</b></p>
      </div>
    `;
  }

  return `
    <div class="card">
      <h3>Berita & Media ${state.league.meta.leagueName}</h3>
      ${state.league.news.map(n => `
        <div style="padding:10px;border-bottom:1px solid var(--border);">
          <span class="badge badge-blue">Pekan ${n.week}</span>
          <strong style="margin-left:6px;">${n.headline}</strong>
          <p style="margin:4px 0 0 0;color:var(--text-muted);">${n.detail}</p>
        </div>
      `).join("")}
    </div>
  `;
}
