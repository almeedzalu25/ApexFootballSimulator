// js/ui-shared.js
// Komponen UI Bersama, Modal Profil & Edit Nama Pemain/Klub, Toast, & Sinkronisasi Filter

import { state, getZonesByTier, getManagedClub } from "./state.js";
import { renamePlayer, renameClub } from "./sim-club.js";

export function formatMoney(val) {
  const num = Number(val || 0);
  const sym = state.ui.currencySymbol || "€";
  if (Math.abs(num) >= 1_000_000_000) return `${sym}${(num / 1_000_000_000).toFixed(2)}M`;
  if (Math.abs(num) >= 1_000_000) return `${sym}${(num / 1_000_000).toFixed(2)}jt`;
  if (Math.abs(num) >= 1_000) return `${sym}${(num / 1_000).toFixed(0)}rb`;
  return `${sym}${num.toLocaleString("id-ID")}`;
}

export function showToast(message) {
  const box = document.getElementById("toast-container");
  if (!box) return;
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = message;
  box.appendChild(el);
  setTimeout(() => el.remove(), 3400);
}

export function openModal(title, htmlContent) {
  const backdrop = document.getElementById("modal-backdrop");
  const titleEl = document.getElementById("modal-title");
  const bodyEl = document.getElementById("modal-body");
  if (!backdrop || !titleEl || !bodyEl) return;
  titleEl.textContent = title;
  bodyEl.innerHTML = htmlContent;
  backdrop.classList.remove("hidden");
}

export function closeModal() {
  const backdrop = document.getElementById("modal-backdrop");
  if (backdrop) backdrop.classList.add("hidden");
}

export function renderTopHeaderState() {
  if (!state.league) return;
  const meta = state.league.meta;
  const managed = getManagedClub();

  document.title = `${meta.leagueName} — Apex Pyramid Director`;
  const titleEl = document.getElementById("ui-league-title");
  const subEl = document.getElementById("ui-league-subtitle");
  if (titleEl) titleEl.textContent = meta.leagueName;
  if (subEl) {
    subEl.textContent = `${state.league.clubs.length.toLocaleString("id-ID")} Klub • ${state.league.zones.length} Zona • Kuota ${meta.promoQuota}`;
  }

  const clubNameEl = document.getElementById("ui-managed-club-name");
  const clubMetaEl = document.getElementById("ui-managed-club-meta");
  const clubCashEl = document.getElementById("ui-managed-club-cash");
  if (managed && clubNameEl && clubMetaEl && clubCashEl) {
    const z = state.zoneMap.get(managed.zoneId);
    clubNameEl.textContent = managed.name;
    clubMetaEl.textContent = `Tier ${managed.tier} • ${z ? z.name : managed.zoneId}`;
    clubCashEl.textContent = formatMoney(managed.budget);
  }

  const seasonBadge = document.getElementById("ui-season-badge");
  const phaseBadge = document.getElementById("ui-phase-badge");
  if (seasonBadge) seasonBadge.textContent = `Musim ${meta.season} • Pekan ${meta.week}/${meta.regularWeeks}`;
  if (phaseBadge) {
    const mapPhase = {
      REGULAR: "Musim Reguler (50 Klub/Zona)",
      SHIELD: "Turnamen Shield (Promosi)",
      OFFSEASON: "Prabaru & Rebalancing"
    };
    phaseBadge.textContent = mapPhase[meta.phase] || meta.phase;
  }

  syncTierAndZoneSelectors();
}

export function syncTierAndZoneSelectors() {
  const tierSel = document.getElementById("global-tier-select");
  const zoneSel = document.getElementById("global-zone-select");
  if (!tierSel || !zoneSel || !state.league) return;

  if (tierSel.options.length !== state.league.pyramid.length) {
    tierSel.innerHTML = state.league.pyramid
      .map(t => `<option value="${t.tier}">Tier ${t.tier} (${t.zones} Zona)</option>`)
      .join("");
  }
  tierSel.value = String(state.ui.selectedTier);

  const zones = getZonesByTier(state.ui.selectedTier);
  zoneSel.innerHTML = zones
    .map(z => `<option value="${z.id}">${z.name}</option>`)
    .join("");

  if (!zones.some(z => z.id === state.ui.selectedZoneId) && zones[0]) {
    state.ui.selectedZoneId = zones[0].id;
  }
  zoneSel.value = state.ui.selectedZoneId || "";
}

export function openPlayerDetailModal(playerId, onSavedCallback = null) {
  const p = state.playerMap.get(playerId);
  if (!p) return;
  const club = state.clubMap.get(p.clubId);
  openModal(`${p.name} (${p.pos} • OVR ${p.ovr})`, `
    <div class="card" style="margin-bottom:12px;background:var(--bg-main);">
      <div class="form-row" style="margin-bottom:0;">
        <div class="field" style="flex:1;">
          <label>Koreksi / Edit Nama Pemain (Tersimpan Otomatis di IndexedDB)</label>
          <input type="text" id="modal-edit-player-name" value="${p.name}" />
        </div>
        <button id="modal-save-player-name" class="btn btn-primary">Simpan Nama</button>
      </div>
    </div>

    <div class="grid-3" style="margin-bottom:12px;">
      <div class="stat-box"><div class="stat-label">Klub</div><div class="stat-value" style="font-size:14px;">${club ? club.name : "Bebas Transfer"}</div></div>
      <div class="stat-box"><div class="stat-label">Market Value</div><div class="stat-value" style="font-size:14px;color:#34d399;">${formatMoney(p.marketValue)}</div></div>
      <div class="stat-box"><div class="stat-label">Gaji / Kontrak</div><div class="stat-value" style="font-size:14px;">${formatMoney(p.wage)}/mgg (${p.contractYears} thn)</div></div>
    </div>
    <div class="grid-2">
      <div class="card">
        <h3>Identitas & Kondisi</h3>
        <p>Usia: <b>${p.age} tahun</b> | Rumpun: <b>${p.culture}</b></p>
        <p>Posisi Utama: <b>${p.pos}</b> | Alternatif: <b>${(p.altPos || []).join(", ") || "-"}</b></p>
        <p>Kebugaran: <b>${p.fitness}%</b> | Moral: <b>${p.moral}%</b></p>
        <p>Status Cedera: <b>${p.injuryWeeks > 0 ? `Cedera (${p.injuryWeeks} pekan)` : "Bugar"}</b></p>
        <p>Statistik Musim: <b>${p.stats.apps} Main • ${p.stats.goals} Gol • ${p.stats.assists} Assist</b></p>
      </div>
      <div class="card">
        <h3>Atribut Fisik & Teknis</h3>
        <p>Pace (Kecepatan): <b>${p.attrs.pace}</b> | Stamina: <b>${p.attrs.stamina}</b></p>
        <p>Strength (Kekuatan): <b>${p.attrs.strength}</b> | Agility: <b>${p.attrs.agility}</b></p>
        <p>Passing: <b>${p.attrs.passing}</b> | Shooting: <b>${p.attrs.shooting}</b></p>
        <p>Dribbling: <b>${p.attrs.dribbling}</b> | Defending: <b>${p.attrs.defending}</b></p>
        <p>Tactical Vision: <b>${p.attrs.vision}</b> | GK Reflex: <b>${p.attrs.gk}</b></p>
      </div>
    </div>
  `);

  document.getElementById("modal-save-player-name")?.addEventListener("click", async () => {
    const newName = document.getElementById("modal-edit-player-name").value;
    const res = await renamePlayer(p.id, newName);
    showToast(res.msg);
    if (res.ok) {
      document.getElementById("modal-title").textContent = `${p.name} (${p.pos} • OVR ${p.ovr})`;
      if (typeof onSavedCallback === "function") onSavedCallback();
    }
  });
}

export function openClubRenameModal(clubId, onSavedCallback = null) {
  const club = state.clubMap.get(clubId);
  if (!club) return;
  openModal(`Edit Nama Klub (${club.id})`, `
    <p class="card-sub">Perubahan nama klub akan langsung memperbarui seluruh klasemen, jadwal, berita, stadion, dan tersimpan di <b>IndexedDB</b>.</p>
    <div class="form-row">
      <div class="field" style="flex:1;">
        <label>Nama Klub Baru</label>
        <input type="text" id="modal-edit-club-name" value="${club.name}" />
      </div>
      <button id="modal-save-club-name" class="btn btn-primary">Simpan Nama Klub</button>
    </div>
  `);

  document.getElementById("modal-save-club-name")?.addEventListener("click", async () => {
    const newName = document.getElementById("modal-edit-club-name").value;
    const res = await renameClub(club.id, newName);
    showToast(res.msg);
    if (res.ok) {
      renderTopHeaderState();
      closeModal();
      if (typeof onSavedCallback === "function") onSavedCallback();
    }
  });
}
