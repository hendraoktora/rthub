const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://api.rthub.id/api';

export interface UserSession {
  id: string;
  phone: string;
  email?: string | null;
  role: string;
  name: string;
  rtId?: string;
  rtNomor?: string;
  rwNomor?: string;
  kelurahanNama?: string;
  tipeLingkungan?: 'RT' | 'RUKO' | 'KOS';
  namaKawasan?: string | null;
  wilayah: string;
  token: string;
}

export const api = {
  getToken(): string | null {
    return localStorage.getItem('rthub_admin_token');
  },

  setToken(token: string) {
    localStorage.setItem('rthub_admin_token', token);
  },

  getUser(): UserSession | null {
    const raw = localStorage.getItem('rthub_admin_user');
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  },

  setUser(user: UserSession) {
    localStorage.setItem('rthub_admin_user', JSON.stringify(user));
  },

  clearSession() {
    localStorage.removeItem('rthub_admin_token');
    localStorage.removeItem('rthub_admin_user');
  },

  async login(username: string, password: string): Promise<{ user: UserSession; accessToken: string }> {
    const res = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({ message: 'Login gagal' }));
      throw new Error(err.message || 'Nomor WhatsApp / Email atau kata sandi salah.');
    }

    const data = await res.json();
    const u = data.user;
    const tipeLingkungan: 'RT' | 'RUKO' | 'KOS' =
      u.rt?.tipeLingkungan === 'RUKO' ? 'RUKO' : u.rt?.tipeLingkungan === 'KOS' ? 'KOS' : 'RT';
    const namaKawasan = u.rt?.namaKawasan || null;
    const session: UserSession = {
      id: u.id,
      phone: u.phone,
      email: u.email,
      role: u.role,
      name: u.profile?.namaLengkap || (u.role === 'SUPERADMIN' ? 'Superadmin Platform' : 'Pengurus'),
      rtId: u.rtId,
      rtNomor: u.rt?.nomor || (u.role === 'SUPERADMIN' ? '-' : '03'),
      rwNomor: u.rw?.nomor || (u.role === 'SUPERADMIN' ? '-' : '05'),
      kelurahanNama: u.kelurahan?.nama || (u.role === 'SUPERADMIN' ? 'Nasional' : 'Sukamaju'),
      tipeLingkungan,
      namaKawasan,
      wilayah: u.role === 'SUPERADMIN'
        ? 'Platform Owner (Nasional)'
        : tipeLingkungan === 'RT'
          ? `RT ${u.rt?.nomor || '03'} / RW ${u.rw?.nomor || '05'} - ${u.kelurahan?.nama || 'Sukamaju'}`
          : `${namaKawasan || u.rt?.nomor || 'Kawasan'} — ${u.kelurahan?.nama || ''}`,
      token: data.accessToken,
    };

    this.setToken(data.accessToken);
    this.setUser(session);
    return { user: session, accessToken: data.accessToken };
  },

  async getKasSummary(rtId?: string) {
    const token = this.getToken();
    const res = await fetch(`${API_BASE_URL}/kas/summary`, {
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
    if (!res.ok) throw new Error('Gagal memuat saldo kas RT');
    return res.json();
  },

  async catatKas(data: { tipe: string; kategori: string; nominal: number; keterangan: string }) {
    const token = this.getToken();
    const res = await fetch(`${API_BASE_URL}/kas`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Gagal mencatat mutasi kas');
    return res.json();
  },

  async getWargaList(rtId: string) {
    const token = this.getToken();
    const res = await fetch(`${API_BASE_URL}/wilayah/rt/${rtId}/warga`, {
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
    if (!res.ok) throw new Error('Gagal memuat data warga RT');
    return res.json();
  },

  async addWarga(rtId: string, data: any) {
    const token = this.getToken();
    const res = await fetch(`${API_BASE_URL}/wilayah/rt/${rtId}/warga`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ message: 'Gagal menambah warga' }));
      throw new Error(err.message || 'Gagal menambah warga');
    }
    return res.json();
  },

  async getLaporanList() {
    const token = this.getToken();
    const res = await fetch(`${API_BASE_URL}/laporan`, {
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
    if (!res.ok) throw new Error('Gagal memuat laporan warga');
    return res.json();
  },

  async createLaporan(data: any) {
    const token = this.getToken();
    const res = await fetch(`${API_BASE_URL}/laporan`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Gagal mengirim laporan');
    return res.json();
  },

  async updateLaporanStatus(id: string, data: { status: string; tanggapanRT?: string; tanggapanBy?: string; nomorSurat?: string }) {
    const token = this.getToken();
    const res = await fetch(`${API_BASE_URL}/laporan/${id}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || 'Gagal memperbarui status laporan');
    }
    return res.json();
  },

  async getLapakList() {
    const token = this.getToken();
    const res = await fetch(`${API_BASE_URL}/lapak`, {
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
    if (!res.ok) throw new Error('Gagal memuat lapak warga');
    return res.json();
  },

  async createLapak(data: any) {
    const token = this.getToken();
    const res = await fetch(`${API_BASE_URL}/lapak`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Gagal memasang produk lapak');
    return res.json();
  },

  async boostLapak(id: string, data: { durationDays: number; scope?: string; packageType?: string }) {
    const token = this.getToken();
    const res = await fetch(`${API_BASE_URL}/lapak/${id}/boost`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Gagal mengaktifkan promosi iklan sponsor');
    return res.json();
  },

  async checkoutAds(data: {
    lapakId?: string;
    productTitle?: string;
    durasiHari?: number;
    amount?: number;
    customerName?: string;
    customerEmail?: string;
    customerPhone?: string;
    paymentMethodCode?: string;
  }) {
    // 1. Coba Vercel Serverless Duitku Sandbox endpoint langsung
    try {
      const vRes = await fetch('/api/checkout-ads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (vRes.ok) {
        return await vRes.json();
      }
    } catch (_) {}

    // 2. Fallback ke server utama
    const res = await fetch(`https://api.rthub.id/payment/checkout-ads`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || 'Gagal membuat tagihan iklan via Duitku');
    }
    return res.json();
  },

  async checkPaymentStatus(merchantOrderId: string): Promise<{ isPaid: boolean; statusCode?: string; statusMessage?: string; raw?: any }> {
    // 1. Cek via Vercel Serverless direct Duitku inquiry
    try {
      const vRes = await fetch(`/api/check-status?merchantOrderId=${encodeURIComponent(merchantOrderId)}`);
      if (vRes.ok) {
        const data = await vRes.json();
        return {
          isPaid: data.isPaid === true || data.statusCode === '00',
          statusCode: data.statusCode,
          statusMessage: data.statusMessage,
          raw: data,
        };
      }
    } catch (_) {}

    // 2. Fallback via backend endpoint
    try {
      const res = await fetch(`https://api.rthub.id/payment/status/${encodeURIComponent(merchantOrderId)}`);
      if (res.ok) {
        const data = await res.json();
        return {
          isPaid: data.statusCode === '00',
          statusCode: data.statusCode,
          statusMessage: data.statusMessage,
          raw: data,
        };
      }
    } catch (_) {}

    return { isPaid: false, statusCode: '01' };
  },

  async getAllRtSummary() {
    const token = this.getToken();
    const res = await fetch(`${API_BASE_URL}/wilayah/rt-summary-all`, {
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
    if (!res.ok) throw new Error('Gagal memuat ringkasan RT');
    return res.json();
  },

  async getAddonSubscriptions() {
    const token = this.getToken();
    const res = await fetch(`${API_BASE_URL}/addons/all`, {
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
    if (!res.ok) throw new Error('Gagal memuat status langganan Add-Ons RT');
    return res.json();
  },

  async getSuperadminUangMasuk() {
    return this.get('/kas/superadmin/uang-masuk');
  },

  async updateAddonSubscription(data: { rtId: string; status: 'AKTIF' | 'TRIAL' | 'TIDAK_AKTIF'; durationDays?: number; paket?: 'BASIC' | 'PRO' }) {
    const token = this.getToken();
    const res = await fetch(`${API_BASE_URL}/addons/update`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Gagal memperbarui status paket Add-Ons RT');
    return res.json();
  },

  async getMyAddonStatus() {
    const token = this.getToken();
    const res = await fetch(`${API_BASE_URL}/addons/status`, {
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
    if (!res.ok) throw new Error('Gagal memuat status Add-Ons RT');
    return res.json();
  },

  async getFeeConfig() {
    const token = this.getToken();
    const res = await fetch(`${API_BASE_URL}/kas/superadmin/fee-config`, {
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
    if (!res.ok) throw new Error('Gagal memuat konfigurasi fee platform');
    return res.json();
  },

  async updateFeeConfig(data: any) {
    const token = this.getToken();
    const res = await fetch(`${API_BASE_URL}/kas/superadmin/fee-config`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Gagal memperbarui konfigurasi fee platform');
    return res.json();
  },

  // Agenda Kegiatan
  async getAgendaList() {
    const token = this.getToken();
    const res = await fetch(`${API_BASE_URL}/agenda`, {
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
    if (!res.ok) throw new Error('Gagal memuat agenda kegiatan');
    return res.json();
  },

  async createAgenda(data: any) {
    const token = this.getToken();
    const res = await fetch(`${API_BASE_URL}/agenda`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Gagal menambahkan agenda kegiatan');
    return res.json();
  },

  async updateAgenda(id: string, data: any) {
    const token = this.getToken();
    const res = await fetch(`${API_BASE_URL}/agenda/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Gagal memperbarui agenda kegiatan');
    return res.json();
  },

  async deleteAgenda(id: string) {
    const token = this.getToken();
    const res = await fetch(`${API_BASE_URL}/agenda/${id}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
    if (!res.ok) throw new Error('Gagal menghapus agenda kegiatan');
    return res.json();
  },

  // Berita & Pengumuman
  async getBeritaFeed() {
    const token = this.getToken();
    const res = await fetch(`${API_BASE_URL}/berita/feed`, {
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
    if (!res.ok) throw new Error('Gagal memuat berita / pengumuman');
    return res.json();
  },

  async createBerita(data: any) {
    const token = this.getToken();
    const res = await fetch(`${API_BASE_URL}/berita`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Gagal mempublikasikan pengumuman');
    return res.json();
  },

  async updateBerita(id: string, data: any) {
    const token = this.getToken();
    const res = await fetch(`${API_BASE_URL}/berita/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Gagal memperbarui pengumuman');
    return res.json();
  },

  async deleteBerita(id: string) {
    const token = this.getToken();
    const res = await fetch(`${API_BASE_URL}/berita/${id}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
    if (!res.ok) throw new Error('Gagal menghapus pengumuman');
    return res.json();
  },

  async get(endpoint: string) {
    const token = this.getToken();
    const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
    const res = await fetch(`${API_BASE_URL}${cleanEndpoint}`, {
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
    if (!res.ok) throw new Error(`HTTP Error ${res.status}`);
    return res.json();
  },

  async post(endpoint: string, data?: any) {
    const token = this.getToken();
    const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
    const res = await fetch(`${API_BASE_URL}${cleanEndpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: data ? JSON.stringify(data) : undefined,
    });
    if (!res.ok) throw new Error(`HTTP Error ${res.status}`);
    return res.json();
  },

  async getRtRekening(rtId: string) {
    return this.get(`/wilayah/rt/${rtId}/rekening`);
  },

  async updateRtRekening(rtId: string, data: { namaBank?: string; nomorRekening?: string; atasNamaRekening?: string; qrisImageUrl?: string }) {
    return this.post(`/wilayah/rt/${rtId}/rekening`, data);
  },

  async getPendingVerifikasi() {
    return this.get('/tagihan/pending-verifikasi');
  },

  async approveTransaksi(transaksiId: string) {
    return this.post(`/tagihan/transaksi/${transaksiId}/approve`);
  },

  async terimaTunai(tagihanId: string) {
    return this.post(`/tagihan/${tagihanId}/terima-tunai`);
  },

  async getMembershipSummary() {
    return this.get('/addons/summary');
  },

  async renewRtPro(durationDays = 30) {
    return this.post('/addons/renew-pro', { durationDays });
  },

  // --- MODUL PARKIR KAWASAN RUKO ---
  async getParkirTarif() {
    return this.get('/parkir/tarif');
  },

  async updateParkirTarif(config: Record<string, any>) {
    return this.put('/parkir/tarif', config);
  },

  async getParkirLogs(status = 'ALL') {
    return this.get(`/parkir/logs?status=${encodeURIComponent(status)}`);
  },

  async catatParkirMasuk(data: { platNomor: string; jenisKendaraan: string; isMemberTenant?: boolean; catatan?: string }) {
    return this.post('/parkir/masuk', data);
  },

  async catatParkirKeluar(id: string, data: { metodeBayar?: string; overrideTarif?: number } = {}) {
    return this.post(`/parkir/keluar/${id}`, data);
  },

  async setorParkirKeKas(catatan?: string) {
    return this.post('/parkir/setor-kas', { catatan });
  },

  // --- MODUL MANAJEMEN KAMAR KOS ---
  async getKamarKos() {
    return this.get('/kos/kamar');
  },

  async createKamarKos(data: Record<string, any>) {
    return this.post('/kos/kamar', data);
  },

  async updateKamarKos(id: string, data: Record<string, any>) {
    const token = this.getToken();
    const res = await fetch(`${API_BASE_URL}/kos/kamar/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ message: 'Gagal memperbarui kamar' }));
      throw new Error(err.message || 'Gagal memperbarui kamar');
    }
    return res.json();
  },

  async bayarSewaKos(id: string, nominal?: number) {
    return this.post(`/kos/kamar/${id}/bayar`, { nominal });
  },

  async deleteKamarKos(id: string) {
    return this.delete(`/kos/kamar/${id}`);
  },
};
