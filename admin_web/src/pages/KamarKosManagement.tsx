import React, { useEffect, useState } from 'react';
import { BedDouble, Plus, CheckCircle2, MessageCircle, Trash2, RefreshCw } from 'lucide-react';
import { api } from '../services/api';
import { showAlert } from '../services/swal';

export const KamarKosManagement: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [kamarList, setKamarList] = useState<any[]>([]);
  const [summary, setSummary] = useState({
    totalKamar: 0,
    terisi: 0,
    kosong: 0,
    belumBayarCount: 0,
    potensiBulanan: 0,
  });

  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    nomorKamar: '',
    lantai: 'Lantai 1',
    tipeKamar: 'AC + KM Dalam',
    hargaSewaBulanan: 1200000,
    status: 'TERISI',
    namaPenghuni: '',
    noHpPenghuni: '',
    tanggalJatuhTempo: 5,
    fasilitas: 'WiFi, AC, Kasur',
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await api.getKamarKos();
      setSummary(res.summary || summary);
      setKamarList(res.kamar || []);
    } catch (e: any) {
      showAlert.error('Gagal Memuat Kamar', e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createKamarKos(form);
      showAlert.success('Kamar Ditambahkan', `Kamar ${form.nomorKamar} berhasil disimpan.`);
      setShowModal(false);
      setForm({ ...form, nomorKamar: '', namaPenghuni: '', noHpPenghuni: '' });
      loadData();
    } catch (e: any) {
      showAlert.error('Gagal Menambah Kamar', e.message);
    }
  };

  const handleBayarLunas = async (kamar: any) => {
    try {
      const res = await api.bayarSewaKos(kamar.id);
      showAlert.success('Sewa Lunas!', res.message);
      loadData();
    } catch (e: any) {
      showAlert.error('Gagal Catat Pembayaran', e.message);
    }
  };

  const handleDelete = async (kamar: any) => {
    try {
      await api.deleteKamarKos(kamar.id);
      showAlert.success('Dihapus', `Kamar ${kamar.nomorKamar} telah dihapus.`);
      loadData();
    } catch (e: any) {
      showAlert.error('Gagal Menghapus', e.message);
    }
  };

  const buildWaLink = (k: any) => {
    const cleanPhone = (k.noHpPenghuni || '').replace(/[^0-9]/g, '').replace(/^0/, '62');
    const msg = `Halo ${k.namaPenghuni || 'Penghuni'}, mengingatkan tagihan sewa Kamar ${k.nomorKamar} sebesar Rp ${Number(k.hargaSewaBulanan).toLocaleString('id-ID')} jatuh tempo tgl ${k.tanggalJatuhTempo}. Terima kasih!`;
    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`;
  };

  return (
    <div className="space-y-6">
      {/* KPI */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
          <div className="text-xs font-bold uppercase text-slate-400">Total Kamar</div>
          <div className="text-3xl font-extrabold text-slate-900 mt-1">{summary.totalKamar}</div>
          <div className="text-xs text-emerald-600 font-semibold mt-1">
            Terisi {summary.terisi} • Kosong {summary.kosong}
          </div>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
          <div className="text-xs font-bold uppercase text-slate-400">Potensi Sewa / Bulan</div>
          <div className="text-2xl font-extrabold text-emerald-700 mt-1">
            Rp {summary.potensiBulanan.toLocaleString('id-ID')}
          </div>
          <div className="text-xs text-slate-400 mt-1">Dari kamar berpenghuni</div>
        </div>
        <div className="bg-rose-50 rounded-2xl p-5 border border-rose-200 shadow-sm">
          <div className="text-xs font-bold uppercase text-rose-700">Belum Bayar Bulan Ini</div>
          <div className="text-3xl font-extrabold text-rose-800 mt-1">{summary.belumBayarCount}</div>
          <div className="text-xs text-rose-600 mt-1">Kamar perlu diingatkan</div>
        </div>
        <div className="bg-slate-900 text-white rounded-2xl p-5 shadow-sm flex flex-col justify-between">
          <div className="text-xs font-bold uppercase text-slate-400">Aksi Cepat</div>
          <button
            onClick={() => setShowModal(true)}
            className="mt-2 py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 text-xs font-extrabold flex items-center justify-center gap-1.5"
          >
            <Plus size={15} /> Tambah Kamar Baru
          </button>
        </div>
      </div>

      {/* Grid Kamar */}
      <div className="flex items-center justify-between">
        <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
          <BedDouble size={18} className="text-emerald-700" /> Daftar Kamar &amp; Status Sewa
        </h3>
        <button onClick={loadData} className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600">
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {loading ? (
        <div className="py-12 text-center text-slate-400">Memuat data kamar...</div>
      ) : kamarList.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center">
          <p className="text-sm text-slate-500 mb-3">Belum ada kamar kos terdaftar.</p>
          <button onClick={() => setShowModal(true)} className="px-4 py-2 rounded-xl bg-emerald-700 text-white text-xs font-bold">
            + Tambah Kamar Pertama
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {kamarList.map((k) => (
            <div key={k.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-lg font-extrabold text-slate-900">Kamar {k.nomorKamar}</span>
                  <span
                    className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold ${
                      k.status === 'TERISI'
                        ? 'bg-emerald-100 text-emerald-800'
                        : k.status === 'KOSONG'
                          ? 'bg-slate-100 text-slate-600'
                          : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {k.status}
                  </span>
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  {k.lantai} • {k.tipeKamar}
                </div>
                <div className="text-base font-extrabold text-emerald-700 mt-2">
                  Rp {Number(k.hargaSewaBulanan).toLocaleString('id-ID')} <span className="text-xs font-normal text-slate-400">/ bln</span>
                </div>
                {k.namaPenghuni && (
                  <div className="mt-2 p-2.5 rounded-xl bg-slate-50 text-xs text-slate-700">
                    <div className="font-bold">{k.namaPenghuni}</div>
                    <div className="text-slate-500">Jatuh tempo tgl {k.tanggalJatuhTempo} • Status: <strong>{k.statusBayarBulanIni}</strong></div>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                {k.status === 'TERISI' && k.statusBayarBulanIni !== 'LUNAS' && (
                  <button
                    onClick={() => handleBayarLunas(k)}
                    className="flex-1 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1"
                  >
                    <CheckCircle2 size={14} /> Catat Lunas
                  </button>
                )}
                {k.noHpPenghuni && (
                  <a
                    href={buildWaLink(k)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-2 px-3 rounded-xl bg-green-50 hover:bg-green-100 text-green-700 text-xs font-bold flex items-center gap-1"
                  >
                    <MessageCircle size={14} /> WA
                  </a>
                )}
                <button
                  onClick={() => handleDelete(k)}
                  className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600"
                  title="Hapus Kamar"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Tambah Kamar */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <form onSubmit={handleCreate} className="bg-white rounded-3xl max-w-md w-full p-6 space-y-3 shadow-2xl">
            <h3 className="text-lg font-extrabold text-slate-900">Tambah Kamar Kos</h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-600">No. Kamar *</label>
                <input required value={form.nomorKamar} onChange={(e) => setForm({ ...form, nomorKamar: e.target.value })} placeholder="A-01" className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm" />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-600">Lantai</label>
                <input value={form.lantai} onChange={(e) => setForm({ ...form, lantai: e.target.value })} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-600">Harga Sewa / Bln (Rp)</label>
                <input type="number" required value={form.hargaSewaBulanan} onChange={(e) => setForm({ ...form, hargaSewaBulanan: Number(e.target.value) })} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm" />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-600">Tgl Jatuh Tempo (1-28)</label>
                <input type="number" min={1} max={28} value={form.tanggalJatuhTempo} onChange={(e) => setForm({ ...form, tanggalJatuhTempo: Number(e.target.value) })} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-600">Nama Penghuni (Opsional)</label>
                <input value={form.namaPenghuni} onChange={(e) => setForm({ ...form, namaPenghuni: e.target.value })} placeholder="Kosongkan jika kosong" className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm" />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-600">No. WA Penghuni</label>
                <input value={form.noHpPenghuni} onChange={(e) => setForm({ ...form, noHpPenghuni: e.target.value })} placeholder="0812..." className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm" />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-3">
              <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold">Batal</button>
              <button type="submit" className="px-5 py-2 rounded-xl bg-emerald-700 text-white text-xs font-bold">Simpan Kamar</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
