// js/views-transfer.js
// Renderer Tampilan Menu 11-15 (Bursa Transfer, Pencarian, Shortlist, Scouting, Kontrak)

import { state, getManagedClub, getClubPlayers } from "./state.js";
import { formatMoney, showToast } from "./ui-shared.js";
import { buyPlayer, toggleShortlist, renewPlayerContract } from "./sim-transfer.js";

let searchQuery = "";
let posFilter = "ALL";

export function renderTransferViews(menuId) {
  const club = getManagedClub();
  if (!club) return "";

  if (menuId === "m11") {
    const filtered = state.league.players
      .filter(p => p.clubId !== club.id)
      .filter(p => posFilter === "ALL" || p.pos === posFilter)
      .filter(p => !searchQuery || p.name.toLowerCase().includes(searchQuery.toLowerCase()))
      .sort((a, b) => b.ovr - a.ovr)
      .slice(0, 60);

    return `
      <div class="card">
        <h3>Pencarian Pemain Global (${state.league.players.length.toLocaleString("id-ID")} Pemain Terdaftar)</h3>
        <div class="form-row">
          <div class="field">
            <label>Cari Nama Pemain</label>
            <input type="text" id="transfer-search-input" value="${searchQuery}" placeholder="Ketik nama pemain..." />
          </div>
          <div class="field">
            <label>Filter Posisi</label>
            <select id="transfer-pos-select">
              ${["ALL", "GK", "CB", "LB", "RB", "CDM", "CM", "CAM", "LW", "RW", "ST"].map(pos => `<option value="${pos}" ${posFilter === pos ? "selected" : ""}>${pos}</option>`).join("")}
            </select>
          </div>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Nama</th><th>Klub Asal</th><th>Pos</th><th>Usia</th><th>OVR</th><th>Market Value</th><th>Aksi</th></tr></thead>
            <tbody>
              ${filtered.map(p => {
                const c = state.clubMap.get(p.clubId);
                return `
                  <tr>
                    <td><b>${p.name}</b></td>
                    <td>${c ? `${c.name} (T${c.tier})` : "-"}</td>
                    <td><span class="badge">${p.pos}</span></td>
                    <td>${p.age}</td>
                    <td><b>${p.ovr}</b></td>
                    <td style="color:#34d399;">${formatMoney(p.marketValue)}</td>
                    <td>
                      <button class="btn btn-sm btn-primary" data-buy-player="${p.id}">Rekrut</button>
                      <button class="btn btn-sm" data-shortlist-player="${p.id}">Pantau</button>
                      <button class="btn btn-sm" data-player-modal="${p.id}">Profil / Edit</button>
                    </td>
                  </tr>
                `;
              }).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  if (menuId === "m12") {
    const list = state.league.shortlist.map(id => state.playerMap.get(id)).filter(Boolean);
    return `
      <div class="card">
        <h3>Daftar Pantauan / Shortlist (${list.length} Pemain)</h3>
        ${list.length
          ? `<div class="table-wrap"><table><thead><tr><th>Nama</th><th>Pos</th><th>OVR</th><th>Market Value</th><th>Aksi</th></tr></thead><tbody>${list.map(p => `<tr><td>${p.name}</td><td>${p.pos}</td><td><b>${p.ovr}</b></td><td>${formatMoney(p.marketValue)}</td><td><button class="btn btn-sm btn-primary" data-buy-player="${p.id}">Rekrut</button></td></tr>`).join("")}</tbody></table></div>`
          : `<p>Belum ada pemain di daftar pantauan.</p>`
        }
      </div>
    `;
  }

  if (menuId === "m13") {
    return `
      <div class="card">
        <h3>Jaringan Pemandu Bakat (Scouting)</h3>
        <p class="card-sub">Memantau talenta potensial lintas 10 Tier dan 36 Zona secara berkala.</p>
        ${state.league.scouts.map(s => `<div class="stat-box" style="margin-bottom:8px;"><b>${s.name}</b> — Wilayah: ${s.region} (Efisiensi ${s.efficiency}%)</div>`).join("")}
      </div>
    `;
  }

  if (menuId === "m14") {
    return `
      <div class="card">
        <h3>Riwayat Transfer Resmi (${state.league.transfers.length} Transaksi)</h3>
        ${state.league.transfers.length
          ? `<div class="table-wrap"><table><thead><tr><th>Musim/Pekan</th><th>Pemain</th><th>Dari</th><th>Ke</th><th>Biaya</th></tr></thead><tbody>${state.league.transfers.map(t => `<tr><td>M${t.season}/P${t.week}</td><td><b>${t.playerName}</b></td><td>${t.fromClub}</td><td>${t.toClub}</td><td>${formatMoney(t.fee)}</td></tr>`).join("")}</tbody></table></div>`
          : `<p>Belum ada transaksi transfer yang diselesaikan.</p>`
        }
      </div>
    `;
  }

  const mySquad = getClubPlayers(club.id).sort((a, b) => a.contractYears - b.contractYears);
  return `
    <div class="card">
      <h3>Manajemen Kontrak Skuad</h3>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Nama</th><th>Pos</th><th>OVR</th><th>Gaji/Mgg</th><th>Sisa Kontrak</th><th>Aksi</th></tr></thead>
          <tbody>
            ${mySquad.map(p => `
              <tr>
                <td>${p.name}</td><td>${p.pos}</td><td>${p.ovr}</td>
                <td>${formatMoney(p.wage)}</td>
                <td>${p.contractYears} tahun</td>
                <td><button class="btn btn-sm btn-secondary" data-renew-player="${p.id}">Perpanjang +2 Thn</button></td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

export function bindTransferEvents(rerender) {
  const inp = document.getElementById("transfer-search-input");
  if (inp) {
    inp.addEventListener("input", e => {
      searchQuery = e.target.value;
      rerender();
    });
  }
  const posSel = document.getElementById("transfer-pos-select");
  if (posSel) {
    posSel.addEventListener("change", e => {
      posFilter = e.target.value;
      rerender();
    });
  }

  document.querySelectorAll("[data-buy-player]").forEach(btn => {
    btn.addEventListener("click", async () => {
      const res = await buyPlayer(btn.getAttribute("data-buy-player"));
      showToast(res.msg);
      rerender();
    });
  });

  document.querySelectorAll("[data-shortlist-player]").forEach(btn => {
    btn.addEventListener("click", async () => {
      const added = await toggleShortlist(btn.getAttribute("data-shortlist-player"));
      showToast(added ? "Ditambahkan ke Shortlist." : "Dihapus dari Shortlist.");
      rerender();
    });
  });

  document.querySelectorAll("[data-renew-player]").forEach(btn => {
    btn.addEventListener("click", async () => {
      const res = await renewPlayerContract(btn.getAttribute("data-renew-player"), 2);
      showToast(res.msg);
      rerender();
    });
  });
}
