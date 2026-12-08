// js/views-club.js
// Renderer Tampilan Menu 16-20 (Finansial, Arus Kas, Sponsor, Fasilitas & Stadion, Staf)

import { getManagedClub, getClubPlayers } from "./state.js";
import { formatMoney, showToast, renderTopHeaderState } from "./ui-shared.js";
import { upgradeFacility, renameClub } from "./sim-club.js";

export function renderClubViews(menuId) {
  const club = getManagedClub();
  if (!club) return "";
  const squad = getClubPlayers(club.id);
  const totalWage = squad.reduce((a, b) => a + (b.wage || 0), 0);

  if (menuId === "m16" || menuId === "m17") {
    return `
      <div class="grid-3">
        <div class="stat-box"><div class="stat-label">Saldo Kas Aktif</div><div class="stat-value" style="color:#34d399;">${formatMoney(club.budget)}</div></div>
        <div class="stat-box"><div class="stat-label">Total Gaji Mingguan</div><div class="stat-value" style="color:#fbbf24;">${formatMoney(totalWage)}</div></div>
        <div class="stat-box"><div class="stat-label">Anggaran Gaji Dasar</div><div class="stat-value">${formatMoney(club.wageBudget)}</div></div>
      </div>
      <div class="card">
        <h3>Neraca Keuangan & Proyeksi Musim</h3>
        <p>Pemasukan tiket kandang, hak siar tier, dan sponsor utama dikreditkan otomatis setiap pekan setelah pertandingan selesai.</p>
      </div>
    `;
  }

  if (menuId === "m18") {
    return `
      <div class="card">
        <h3>Sponsor & Komersial Klub</h3>
        <p>Sponsor Utama Jersey: <b>Mitra Komersial Tier ${club.tier}</b></p>
        <p>Nilai Kontrak Mingguan: <b>${formatMoney(club.facilityLevel * 28000)}</b></p>
      </div>
    `;
  }

  if (menuId === "m19") {
    const nextCost = club.facilityLevel * 1200000;
    return `
      <div class="card">
        <h3>Identitas Klub, Stadion & Infrastruktur</h3>
        <div class="form-row">
          <div class="field" style="flex:1;">
            <label>Edit Nama Klub (${club.id} • Tersimpan di IndexedDB)</label>
            <input type="text" id="club-rename-input" value="${club.name}" />
          </div>
          <button id="btn-rename-club-submit" class="btn btn-secondary">Simpan Nama Klub</button>
        </div>
        <hr style="border:none;border-top:1px solid var(--border);margin:12px 0;" />
        <p>Nama Stadion: <b>${club.stadiumName}</b></p>
        <p>Kapasitas Penonton: <b>${club.stadiumCapacity.toLocaleString("id-ID")} kursi</b></p>
        <p>Level Fasilitas Latihan & Akademi: <b>Level ${club.facilityLevel} / 10</b></p>
        ${club.facilityLevel < 10
          ? `<button id="btn-upgrade-facility" class="btn btn-primary">Tingkatkan Fasilitas (${formatMoney(nextCost)})</button>`
          : `<span class="badge badge-green">Fasilitas Maksimal</span>`
        }
      </div>
    `;
  }

  return `
    <div class="card">
      <h3>Struktur Staf Kepelatihan & Medis</h3>
      <p>Asisten Manajer, Pelatih Fisik, Kepala Medis, dan Analis Taktik beroperasi sesuai standar <b>Level ${club.facilityLevel}</b>.</p>
    </div>
  `;
}

export function bindClubEvents(rerender) {
  const btn = document.getElementById("btn-upgrade-facility");
  if (btn) {
    btn.addEventListener("click", async () => {
      const res = await upgradeFacility();
      showToast(res.msg);
      rerender();
    });
  }

  const renameBtn = document.getElementById("btn-rename-club-submit");
  if (renameBtn) {
    renameBtn.addEventListener("click", async () => {
      const club = getManagedClub();
      const newName = document.getElementById("club-rename-input").value;
      const res = await renameClub(club.id, newName);
      showToast(res.msg);
      if (res.ok) {
        renderTopHeaderState();
        rerender();
      }
    });
  }
}
