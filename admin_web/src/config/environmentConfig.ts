export type TipeLingkungan = 'RT' | 'RUKO' | 'KOS';

export interface EnvironmentProfile {
  tipe: TipeLingkungan;
  label: string;
  badge: string;
  monthlyPrice: number;
  priceLabel: string;
  unitLabel: string;
  memberLabel: string;
  dashboardTitle: string;
  allowedTabs: string[];
  tabLabels: Record<string, string>;
}

export const ENVIRONMENT_CONFIG: Record<TipeLingkungan, EnvironmentProfile> = {
  RT: {
    tipe: 'RT',
    label: 'Lingkungan RT / RW',
    badge: '🏘️ RT / RW',
    monthlyPrice: 99000,
    priceLabel: 'Rp 99.000 / bulan',
    unitLabel: 'Rumah & KK',
    memberLabel: 'Warga',
    dashboardTitle: 'Buku Kas & Keuangan RT',
    allowedTabs: [
      'dashboard',
      'lapak_warga',
      'warga',
      'tagihan',
      'agenda_rt',
      'berita_rt',
      'ronda',
      'lapor_rt',
      'setting_iuran',
      'security',
      'panic_alert',
      'pengurus',
    ],
    tabLabels: {
      dashboard: 'Buku Kas & Transparansi RT',
      warga: 'Data Warga & Rumah',
      tagihan: 'Tagihan & Billing IPL',
      lapak_warga: 'Lapak UMKM Warga',
      lapor_rt: 'Lapor & Surat Pengantar RT',
      ronda: 'Jadwal Ronda Warga',
      setting_iuran: 'Pengaturan Iuran & Rekening',
    },
  },
  RUKO: {
    tipe: 'RUKO',
    label: 'Kawasan Ruko / Komersial',
    badge: '🏪 Kawasan Ruko',
    monthlyPrice: 199000,
    priceLabel: 'Rp 199.000 / bulan',
    unitLabel: 'Unit Ruko',
    memberLabel: 'Tenant',
    dashboardTitle: 'Buku Kas & Keuangan Kawasan Ruko',
    allowedTabs: [
      'dashboard',
      'parkir_ruko',
      'warga',
      'tagihan',
      'lapak_warga',
      'berita_rt',
      'lapor_rt',
      'setting_iuran',
      'security',
      'panic_alert',
      'pengurus',
    ],
    tabLabels: {
      dashboard: 'Buku Kas & Keuangan Ruko',
      parkir_ruko: 'Parkir Keluar-Masuk & Setoran',
      warga: 'Data Tenant & Unit Ruko',
      tagihan: 'Tagihan IPL & Retribusi Ruko',
      lapak_warga: 'Direktori & Promo Tenant Ruko',
      berita_rt: 'Edaran & Pengumuman Pengelola',
      lapor_rt: 'Keluhan & Perawatan Kawasan',
      setting_iuran: 'Pengaturan IPL & Rekening Ruko',
      security: 'Absensi Shift & Patroli Satpam',
    },
  },
  KOS: {
    tipe: 'KOS',
    label: 'Kos-kosan / Kontrakan',
    badge: '🛏️ Kos-kosan',
    monthlyPrice: 49000,
    priceLabel: 'Mulai Rp 49.000 / bulan',
    unitLabel: 'Kamar Kos',
    memberLabel: 'Penghuni',
    dashboardTitle: 'Buku Kas & Keuangan Kos',
    allowedTabs: [
      'dashboard',
      'kamar_kos',
      'warga',
      'tagihan',
      'berita_rt',
      'lapor_rt',
      'setting_iuran',
    ],
    tabLabels: {
      dashboard: 'Keuangan & Arus Kas Kos',
      kamar_kos: 'Manajemen Kamar & Sewa Kos',
      warga: 'Data Penghuni Kos',
      tagihan: 'Tagihan Sewa & Jatuh Tempo',
      berita_rt: 'Pengumuman & Tata Tertib Kos',
      lapor_rt: 'Keluhan & Perbaikan Kamar',
      setting_iuran: 'Pengaturan Rekening & QRIS Kos',
    },
  },
};

export function getEnvironmentConfig(tipe?: string | null): EnvironmentProfile {
  if (tipe === 'RUKO') return ENVIRONMENT_CONFIG.RUKO;
  if (tipe === 'KOS') return ENVIRONMENT_CONFIG.KOS;
  return ENVIRONMENT_CONFIG.RT;
}
