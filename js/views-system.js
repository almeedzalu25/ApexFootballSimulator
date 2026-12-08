// js/views-system.js
// Renderer Tampilan Menu 26-30 (Pilih/Upload/Generate/Ekspor 1 File JSON Terpadu, IndexedDB, & Panduan)

import { state, loadLeagueObject, listSavedLeagues, loadSavedLeagueById, saveActiveLeagueToStorage, rebuildIndexes } from "./state.js";
import { CULTURAL_GROUPS, generateFictionalLeague } from "./data-generator.js";
import { showToast, renderTopHeaderState } from "./ui-shared.js";

export async function renderSystemViews(menuId) {
  if (menuId === "m26" || menuId === "m29") {
    const savedList = await listSavedLeagues();
    return `
      <div class="grid-2">
        <div class="card">
          <h3>Pembangkit Liga Fiksi (26 Rumpun Budaya)</h3>
          <p class="card-sub">Hasilkan dunia liga baru berisi 10 Tier (1.800 klub & ~44.000 pemain) dengan variasi deterministik berbasis potongan nama saat over-limit.</p>
          <div class="form-row">
            <div class="field" style="flex:1;">
              <label>Nama Liga Baru</label>
              <input type="text" id="gen-league-name" value="Liga Gemini" placeholder="Contoh: Liga Gemini" />
            </div>
            <div class="field" style="flex:1;">
              <label>Rumpun Toponomik Budaya (26 Pilihan)</label>
              <select id="gen-culture-select">
                ${CULTURAL_GROUPS.map(c => `<option value="${c.id}">${c.label}</option>`).join("")}
              </select>
            </div>
          </div>
          <div class="form-row">
            <div class="field">
              <label>Seed Deterministik</label>
              <input type="text" id="gen-seed-input" value="GEMINI-2026" />
            </div>
            <button id="btn-generate-league" class="btn btn-primary">Generate & Simpan ke IndexedDB</button>
          </div>
        </div>

        <div class="card">
          <h3>Impor & Ekspor 1 File JSON Terpadu</h3>
          <p class="card-sub">Unggah file <code>.json</code> liga apa pun (misalnya <i>Liga Gemini</i>) dan seluruh ekosistem engine otomatis menyesuaikan identitasnya.</p>
          <div class="form-row">
            <div class="field" style="flex:1;">
              <label>Unggah File Liga (.json)</label>
              <input type="file" id="json-upload-input" accept=".json,application/json" />
            </div>
          </div>
          <div class="form-row">
            <button id="btn-export-league-json" class="btn btn-accent">Unduh JSON Liga Aktif (${state.league.meta.leagueName})</button>
            <button id="btn-save-now" class="btn btn-secondary">Simpan ke IndexedDB</button>
          </div>
        </div>
      </div>

      <div class="card">
        <h3>Ganti Klub yang Dikelola (1.800 Klub Tersedia)</h3>
        <div class="form-row">
          <div class="field" style="flex:1;">
            <label>Pilih Klub dari Tier & Zona Aktif (${state.ui.selectedZoneId})</label>
            <select id="switch-managed-club">
              ${state.league.clubs
                .filter(c => c.zoneId === state.ui.selectedZoneId)
                .map(c => `<option value="${c.id}" ${c.id === state.ui.managedClubId ? "selected" : ""}>${c.name} (Tier ${c.tier})</option>`)
                .join("")}
            </select>
          </div>
          <button id="btn-apply-managed-club" class="btn btn-primary">Kelola Klub Ini</button>
        </div>
      </div>

      ${savedList.length ? `
        <div class="card">
          <h3>Slot Liga Tersimpan di IndexedDB (${savedList.length} Liga)</h3>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Nama Liga</th><th>Rumpun</th><th>Musim/Pekan</th><th>Jumlah Klub</th><th>Aksi</th></tr></thead>
              <tbody>
                ${savedList.map(s => `
                  <tr>
                    <td><b>${s.leagueName}</b></td>
                    <td>${s.culture}</td>
                    <td>M${s.season} / P${s.week}</td>
                    <td>${s.clubCount.toLocaleString("id-ID")}</td>
                    <td><button class="btn btn-sm btn-primary" data-load-league="${s.leagueId}">Aktifkan</button></td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </div>
      ` : ""}
    `;
  }

  if (menuId === "m27" || menuId === "m28") {
    return `
      <div class="card">
        <h3>Pengaturan Simulasi & Tampilan</h3>
        <div class="form-row">
          <div class="field">
            <label>Simbol Mata Uang</label>
            <select id="setting-currency">
              ${["€", "$", "£", "¥", "Rp"].map(sym => `<option value="${sym}" ${state.ui.currencySymbol === sym ? "selected" : ""}>${sym}</option>`).join("")}
            </select>
          </div>
          <button id="btn-save-ui-settings" class="btn btn-primary">Terapkan</button>
        </div>
      </div>
    `;
  }

  return `
    <div class="card">
      <h3>Panduan Arsitektur Modular & Penyimpanan IndexedDB</h3>
      <ul>
        <li><b>16 File JavaScript Modular:</b> Dipisahkan berdasarkan domain (inti, piramida, scheduler, pertandingan, transfer, klub, liga/Shield, generator 26 rumpun, dan 6 renderer tampilan).</li>
        <li><b>Penyimpanan IndexedDB:</b> Mampu menampung 1.800 klub dan puluhan ribu pemain per liga, termasuk hasil koreksi/edit nama klub dan pemain secara permanen di browser.</li>
        <li><b>1 File JSON Terpadu:</b> Seluruh identitas liga dan perubahan nama ikut terekspor saat Anda mengunduh file `.json` liga.</li>
      </ul>
    </div>
  `;
}

export function bindSystemEvents(rerender) {
  const genBtn = document.getElementById("btn-generate-league");
  if (genBtn) {
    genBtn.addEventListener("click", () => {
      const leagueName = document.getElementById("gen-league-name").value.trim() || "Liga Gemini";
      const cultureId = document.getElementById("gen-culture-select").value;
      const seed = document.getElementById("gen-seed-input").value.trim() || "GEMINI-2026";
      showToast(`Membangkitkan ${leagueName} (1.800 klub)...`);
      setTimeout(async () => {
        const data = generateFictionalLeague({ leagueName, cultureId, seed });
        await loadLeagueObject(data, true);
        renderTopHeaderState();
        showToast(`${leagueName} berhasil dibuat & disimpan ke IndexedDB (${data.players.length.toLocaleString("id-ID")} pemain)!`);
        rerender();
      }, 30);
    });
  }

  const fileInput = document.getElementById("json-upload-input");
  if (fileInput) {
    fileInput.addEventListener("change", e => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = async ev => {
        try {
          const parsed = JSON.parse(ev.target.result);
          await loadLeagueObject(parsed, true);
          renderTopHeaderState();
          showToast(`Ekosistem berhasil beralih ke "${parsed.meta.leagueName}"!`);
          rerender();
        } catch (err) {
          showToast(`Gagal memuat JSON: ${err.message}`);
        }
      };
      reader.readAsText(file);
    });
  }

  const expBtn = document.getElementById("btn-export-league-json");
  if (expBtn) {
    expBtn.addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(state.league)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${state.league.meta.leagueId || "liga-terpadu"}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast("File JSON liga terpadu berhasil diunduh.");
    });
  }

  const saveBtn = document.getElementById("btn-save-now");
  if (saveBtn) {
    saveBtn.addEventListener("click", async () => {
      const ok = await saveActiveLeagueToStorage();
      showToast(ok ? "Progres liga tersimpan di IndexedDB." : "Gagal menyimpan ke IndexedDB.");
    });
  }

  const switchBtn = document.getElementById("btn-apply-managed-club");
  if (switchBtn) {
    switchBtn.addEventListener("click", async () => {
      const sel = document.getElementById("switch-managed-club");
      if (sel?.value) {
        state.ui.managedClubId = sel.value;
        rebuildIndexes();
        await saveActiveLeagueToStorage();
        renderTopHeaderState();
        showToast("Klub aktif berhasil diganti.");
        rerender();
      }
    });
  }

  document.querySelectorAll("[data-load-league]").forEach(btn => {
    btn.addEventListener("click", async () => {
      const id = btn.getAttribute("data-load-league");
      if (await loadSavedLeagueById(id)) {
        renderTopHeaderState();
        showToast(`Liga aktif diganti ke ${state.league.meta.leagueName}.`);
        rerender();
      }
    });
  });

  const uiBtn = document.getElementById("btn-save-ui-settings");
  if (uiBtn) {
    uiBtn.addEventListener("click", () => {
      state.ui.currencySymbol = document.getElementById("setting-currency").value;
      renderTopHeaderState();
      showToast("Pengaturan tampilan diperbarui.");
      rerender();
    });
  }
}
