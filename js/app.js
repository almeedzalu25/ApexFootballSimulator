// js/app.js
// Titik Masuk Utama Aplikasi, Routing 30 Menu Terkelompok, & Orkestrasi Seluruh Modul

import { state, loadLeagueObject, loadSavedLeagueById, getLastActiveLeagueId, getZonesByTier, getManagedClub } from "./state.js";
import { generateFictionalLeague } from "./data-generator.js";
import { renderTopHeaderState, closeModal, openPlayerDetailModal, openClubRenameModal, showToast } from "./ui-shared.js";
import { advanceOneWeek, advanceMultipleWeeks, completeCurrentPhase } from "./sim-scheduler.js";
import { renderManagerViews } from "./views-manager.js";
import { renderSquadViews, bindSquadEvents } from "./views-squad.js";
import { renderTransferViews, bindTransferEvents } from "./views-transfer.js";
import { renderClubViews, bindClubEvents } from "./views-club.js";
import { renderLeagueViews, bindLeagueEvents } from "./views-league.js";
import { renderSystemViews, bindSystemEvents } from "./views-system.js";

const MENU_GROUPS = [
  {
    id: "grp-manager",
    title: "1. Markas Manajer",
    items: [
      { id: "m01", label: "1. Beranda & Ringkasan" },
      { id: "m02", label: "2. Kotak Masuk (Inbox)" },
      { id: "m03", label: "3. Kalender & Jadwal" },
      { id: "m04", label: "4. Target & Dewan" },
      { id: "m05", label: "5. Berita & Media" }
    ]
  },
  {
    id: "grp-squad",
    title: "2. Skuad & Taktik",
    items: [
      { id: "m06", label: "6. Tim Utama (22–27)" },
      { id: "m07", label: "7. Taktik & Formasi" },
      { id: "m08", label: "8. Akademi & U-21" },
      { id: "m09", label: "9. Program Latihan" },
      { id: "m10", label: "10. Pusat Medis" }
    ]
  },
  {
    id: "grp-transfer",
    title: "3. Transfer & Kontrak",
    items: [
      { id: "m11", label: "11. Pencarian Pemain" },
      { id: "m12", label: "12. Daftar Pantauan" },
      { id: "m13", label: "13. Pemandu Bakat" },
      { id: "m14", label: "14. Riwayat Transfer" },
      { id: "m15", label: "15. Kontrak & Pinjaman" }
    ]
  },
  {
    id: "grp-club",
    title: "4. Finansial & Klub",
    items: [
      { id: "m16", label: "16. Ringkasan Keuangan" },
      { id: "m17", label: "17. Arus Kas Musim" },
      { id: "m18", label: "18. Sponsor & Komersial" },
      { id: "m19", label: "19. Fasilitas & Stadion" },
      { id: "m20", label: "20. Staf Klub" }
    ]
  },
  {
    id: "grp-league",
    title: "5. Kompetisi & Shield",
    items: [
      { id: "m21", label: "21. Klasemen & Shield" },
      { id: "m22", label: "22. Statistik Pemain" },
      { id: "m23", label: "23. Riwayat & Arsip" },
      { id: "m24", label: "24. Peta 10 Tier & Zona" },
      { id: "m25", label: "25. Ensiklopedia Liga" }
    ]
  },
  {
    id: "grp-system",
    title: "6. Liga JSON & Sistem",
    items: [
      { id: "m26", label: "26. Generator & Liga JSON" },
      { id: "m27", label: "27. Pengaturan Simulasi" },
      { id: "m28", label: "28. Tampilan & Mata Uang" },
      { id: "m29", label: "29. Impor / Ekspor JSON" },
      { id: "m30", label: "30. Panduan & Kredit" }
    ]
  }
];

function renderSidebar() {
  const nav = document.getElementById("sidebar-nav");
  if (!nav) return;
  const q = state.ui.menuFilter.toLowerCase().trim();

  nav.innerHTML = MENU_GROUPS.map(grp => {
    const filteredItems = grp.items.filter(it => !q || it.label.toLowerCase().includes(q));
    if (!filteredItems.length) return "";
    return `
      <div class="nav-group">
        <button class="nav-group-header" data-toggle-grp="${grp.id}">
          <span>${grp.title}</span>
          <span>▾</span>
        </button>
        <div class="nav-group-items">
          ${filteredItems.map(it => `
            <button class="nav-item ${state.ui.activeMenu === it.id ? "active" : ""}" data-menu-id="${it.id}">
              ${it.label}
            </button>
          `).join("")}
        </div>
      </div>
    `;
  }).join("");

  nav.querySelectorAll("[data-menu-id]").forEach(btn => {
    btn.addEventListener("click", () => {
      state.ui.activeMenu = btn.getAttribute("data-menu-id");
      renderSidebar();
      renderActiveView();
    });
  });

  nav.querySelectorAll("[data-toggle-grp]").forEach(btn => {
    btn.addEventListener("click", () => {
      btn.parentElement.classList.toggle("collapsed");
    });
  });
}

async function renderActiveView() {
  const container = document.getElementById("view-container");
  const catEl = document.getElementById("ui-view-category");
  const titleEl = document.getElementById("ui-view-title");
  if (!container || !state.league) return;

  const menuId = state.ui.activeMenu;
  let foundGroup = MENU_GROUPS[0];
  let foundItem = MENU_GROUPS[0].items[0];
  for (const g of MENU_GROUPS) {
    const m = g.items.find(i => i.id === menuId);
    if (m) {
      foundGroup = g;
      foundItem = m;
      break;
    }
  }

  if (catEl) catEl.textContent = foundGroup.title;
  if (titleEl) titleEl.textContent = foundItem.label;

  const num = Number(menuId.replace("m", ""));
  if (num <= 5) {
    container.innerHTML = renderManagerViews(menuId);
  } else if (num <= 10) {
    container.innerHTML = renderSquadViews(menuId);
    bindSquadEvents(renderActiveView);
  } else if (num <= 15) {
    container.innerHTML = renderTransferViews(menuId);
    bindTransferEvents(renderActiveView);
  } else if (num <= 20) {
    container.innerHTML = renderClubViews(menuId);
    bindClubEvents(renderActiveView);
  } else if (num <= 25) {
    container.innerHTML = renderLeagueViews(menuId);
    bindLeagueEvents(renderActiveView);
  } else {
    container.innerHTML = await renderSystemViews(menuId);
    bindSystemEvents(renderActiveView);
  }

  container.querySelectorAll("[data-player-modal]").forEach(btn => {
    btn.addEventListener("click", () => {
      openPlayerDetailModal(btn.getAttribute("data-player-modal"), renderActiveView);
    });
  });
}

function bindGlobalControls() {
  document.getElementById("menu-search-input")?.addEventListener("input", e => {
    state.ui.menuFilter = e.target.value;
    renderSidebar();
  });

  document.getElementById("btn-quick-rename-club")?.addEventListener("click", () => {
    const club = getManagedClub();
    if (club) openClubRenameModal(club.id, renderActiveView);
  });

  document.getElementById("global-tier-select")?.addEventListener("change", e => {
    state.ui.selectedTier = Number(e.target.value);
    const zones = getZonesByTier(state.ui.selectedTier);
    state.ui.selectedZoneId = zones[0]?.id || null;
    renderTopHeaderState();
    renderActiveView();
  });

  document.getElementById("global-zone-select")?.addEventListener("change", e => {
    state.ui.selectedZoneId = e.target.value;
    renderActiveView();
  });

  document.getElementById("btn-sim-week")?.addEventListener("click", async () => {
    await advanceOneWeek();
    renderTopHeaderState();
    await renderActiveView();
  });

  document.getElementById("btn-sim-5weeks")?.addEventListener("click", async () => {
    await advanceMultipleWeeks(5);
    renderTopHeaderState();
    await renderActiveView();
    showToast("Simulasi 5 pekan selesai.");
  });

  document.getElementById("btn-sim-season")?.addEventListener("click", async () => {
    await completeCurrentPhase();
    renderTopHeaderState();
    await renderActiveView();
    showToast("Fase kompetisi saat ini telah dituntaskan.");
  });

  document.getElementById("modal-close-btn")?.addEventListener("click", closeModal);
  document.getElementById("modal-backdrop")?.addEventListener("click", e => {
    if (e.target.id === "modal-backdrop") closeModal();
  });
}

async function bootstrap() {
  const lastId = await getLastActiveLeagueId();
  let loaded = false;

  if (lastId) {
    try {
      loaded = await loadSavedLeagueById(lastId);
    } catch (_) {}
  }

  if (!loaded) {
    const defaultLeague = generateFictionalLeague({
      leagueName: "Liga Nusantara Raya",
      cultureId: "austronesia-nusantara",
      seed: "DEFAULT-2026"
    });
    await loadLeagueObject(defaultLeague, true);
  }

  bindGlobalControls();
  renderSidebar();
  renderTopHeaderState();
  await renderActiveView();
}

bootstrap();
