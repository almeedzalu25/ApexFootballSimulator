// js/views-squad.js
// Renderer Tampilan Menu 6-10 (Skuad, Taktik, Akademi, Latihan, Medis)

import { getManagedClub, getClubPlayers, saveActiveLeagueToStorage } from "./state.js";
import { formatMoney, showToast } from "./ui-shared.js";

export function renderSquadViews(menuId) {
  const club = getManagedClub();
  if (!club) return `<div class="card">Klub tidak ditemukan.</div>`;
  const squad = getClubPlayers(club.id).sort((a, b) => b.ovr - a.ovr);

  if (menuId === "m06") {
    return `
      <div class="card">
        <h3>Daftar Pemain Tim Utama (${squad.length} Pemain • Klik Detail/Edit untuk koreksi nama)</h3>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Nama Pemain</th><th>Pos</th><th>Usia</th><th>OVR</th>
                <th>Pace</th><th>Stam</th><th>Str</th><th>Pass</th><th>Shoot</th><th>Def</th>
                <th>Bugar</th><th>Market Value</th><th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              ${squad.map(p => `
                <tr>
                  <td><b>${p.name}</b></td>
                  <td><span class="badge badge-blue">${p.pos}</span></td>
                  <td>${p.age}</td>
                  <td><b>${p.ovr}</b></td>
                  <td>${p.attrs.pace}</td>
                  <td>${p.attrs.stamina}</td>
                  <td>${p.attrs.strength}</td>
                  <td>${p.attrs.passing}</td>
                  <td>${p.attrs.shooting}</td>
                  <td>${p.attrs.defending}</td>
                  <td>${p.injuryWeeks > 0 ? `<span class="badge badge-red">Cedera ${p.injuryWeeks}m</span>` : `${p.fitness}%`}</td>
                  <td style="color:#34d399;">${formatMoney(p.marketValue)}</td>
                  <td><button class="btn btn-sm" data-player-modal="${p.id}">Detail / Edit</button></td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  if (menuId === "m07") {
    return `
      <div class="card">
        <h3>Taktik & Formasi ${club.name}</h3>
        <div class="form-row">
          <div class="field">
            <label>Formasi Dasar</label>
            <select id="tactic-formation">
              ${["4-3-3", "4-2-3-1", "3-5-2", "4-4-2", "5-3-2"].map(f => `<option value="${f}" ${club.tactic.formation === f ? "selected" : ""}>${f}</option>`).join("")}
            </select>
          </div>
          <div class="field">
            <label>Mentalitas Bermain</label>
            <select id="tactic-mentality">
              ${["Bertahan", "Seimbang", "Menyerang"].map(m => `<option value="${m}" ${club.tactic.mentality === m ? "selected" : ""}>${m}</option>`).join("")}
            </select>
          </div>
          <button id="btn-save-tactic" class="btn btn-primary">Simpan Taktik</button>
        </div>
      </div>
    `;
  }

  if (menuId === "m08") {
    const youth = squad.filter(p => p.age <= 21);
    return `
      <div class="card">
        <h3>Pemain Muda & Prospek Akademi (${youth.length} Pemain U-21)</h3>
        <p class="card-sub">Pemain berusia 21 tahun ke bawah yang siap dikembangkan di tim utama.</p>
        <div class="table-wrap">
          <table><thead><tr><th>Nama</th><th>Pos</th><th>Usia</th><th>OVR</th><th>Market Value</th><th>Aksi</th></tr></thead>
          <tbody>${youth.map(p => `<tr><td>${p.name}</td><td>${p.pos}</td><td>${p.age}</td><td><b>${p.ovr}</b></td><td>${formatMoney(p.marketValue)}</td><td><button class="btn btn-sm" data-player-modal="${p.id}">Edit</button></td></tr>`).join("")}</tbody></table>
        </div>
      </div>
    `;
  }

  if (menuId === "m09") {
    return `
      <div class="card">
        <h3>Program Latihan Mingguan</h3>
        <p>Level Fasilitas Latihan: <b>Level ${club.facilityLevel} / 10</b></p>
        <p class="card-sub">Latihan terpadu menjaga kebugaran dan menstabilkan atribut fisik skuad sepanjang 49 pekan musim reguler.</p>
      </div>
    `;
  }

  const injured = squad.filter(p => p.injuryWeeks > 0);
  return `
    <div class="card">
      <h3>Pusat Medis & Kebugaran (${injured.length} Pemain Cedera)</h3>
      ${injured.length
        ? `<div class="table-wrap"><table><thead><tr><th>Nama</th><th>Pos</th><th>Estimasi Pulih</th></tr></thead><tbody>${injured.map(p => `<tr><td>${p.name}</td><td>${p.pos}</td><td>${p.injuryWeeks} pekan lagi</td></tr>`).join("")}</tbody></table></div>`
        : `<p>Seluruh pemain berada dalam kondisi bugar dan siap bertanding.</p>`
      }
    </div>
  `;
}

export function bindSquadEvents(rerender) {
  const btn = document.getElementById("btn-save-tactic");
  if (btn) {
    btn.addEventListener("click", async () => {
      const club = getManagedClub();
      club.tactic.formation = document.getElementById("tactic-formation").value;
      club.tactic.mentality = document.getElementById("tactic-mentality").value;
      await saveActiveLeagueToStorage();
      showToast("Pengaturan taktik berhasil disimpan.");
      rerender();
    });
  }
}
