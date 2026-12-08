// js/pyramid-config.js
// Konfigurasi Piramida 10 Tier, Kapasitas 50 Klub/Zona, dan Aturan Turnamen Shield (Kuota 6 Klub)

export const PYRAMID_BLUEPRINT = [
  { tier: 1, zones: 1, clubsPerZone: 50, promoQuota: 0, relegQuota: 6, shieldMode: "none" },
  { tier: 2, zones: 1, clubsPerZone: 50, promoQuota: 6, relegQuota: 6, shieldMode: "single-zone-playoff" },
  { tier: 3, zones: 1, clubsPerZone: 50, promoQuota: 6, relegQuota: 6, shieldMode: "single-zone-playoff" },
  { tier: 4, zones: 3, clubsPerZone: 50, promoQuota: 6, relegQuota: 6, shieldMode: "multi-zone-shield" },
  { tier: 5, zones: 3, clubsPerZone: 50, promoQuota: 6, relegQuota: 6, shieldMode: "multi-zone-shield" },
  { tier: 6, zones: 3, clubsPerZone: 50, promoQuota: 6, relegQuota: 6, shieldMode: "multi-zone-shield" },
  { tier: 7, zones: 6, clubsPerZone: 50, promoQuota: 6, relegQuota: 6, shieldMode: "multi-zone-shield" },
  { tier: 8, zones: 6, clubsPerZone: 50, promoQuota: 6, relegQuota: 6, shieldMode: "multi-zone-shield" },
  { tier: 9, zones: 6, clubsPerZone: 50, promoQuota: 6, relegQuota: 6, shieldMode: "multi-zone-shield" },
  { tier: 10, zones: 6, clubsPerZone: 50, promoQuota: 6, relegQuota: 0, shieldMode: "multi-zone-shield" }
];

export const DEFAULT_PROMO_RELEG_QUOTA = 6;
export const CLUBS_PER_ZONE = 50;
export const REGULAR_WEEKS = 49; // Single round-robin penuh (49 laga per klub untuk 50 klub/zona)

export function getTierRule(tierNumber, customPyramid = null) {
  const source = Array.isArray(customPyramid) && customPyramid.length ? customPyramid : PYRAMID_BLUEPRINT;
  return source.find(t => Number(t.tier) === Number(tierNumber)) || PYRAMID_BLUEPRINT[0];
}

export function getTotalClubsCount(pyramid = PYRAMID_BLUEPRINT) {
  return pyramid.reduce((acc, t) => acc + (t.zones * t.clubsPerZone), 0); // 1.800 klub
}

export function getShieldQualifiersPerZone(zoneCount) {
  if (zoneCount === 1) return 8;  // 8 tim playoff dalam 1 zona -> 6 tiket promosi
  if (zoneCount === 3) return 4;  // 4 tim x 3 zona = 12 peserta Shield -> 6 tiket promosi
  return 3;                       // 3 tim x 6 zona = 18 peserta Shield -> 6 tiket promosi
}
