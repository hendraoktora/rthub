import React, { useEffect, useState } from 'react';
import { Car, Bike, Truck, LogIn, LogOut, Settings, Wallet, RefreshCw, CheckCircle2, Clock } from 'lucide-react';
import { api } from '../services/api';
import { showAlert } from '../services/swal';

interface ParkirTarif {
  mode: 'FLAT' | 'PROGRESIF';
  motorFlat: number;
  mobilFlat: number;
  boxFlat: number;
  motorJamPertama: number;
  motorPerJam: number;
  mobilJamPertama: number;
  mobilPerJam: number;
  boxJamPertama: number;
  boxPerJam: number;
  gratisMenitAwal: number;
  maxHarianMotor: number;
  maxHarianMobil: number;
}

export const ParkirManagement: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'PARKIR' | 'SELESAI'>('ALL');
  const [logs, setLogs] = useState<any[]>([]);
  const [summary, setSummary] = useState({
    sedangParkir: 0,
    totalMasukHariIni: 0,
    totalKeluarHariIni: 0,
    omzetHariIni: 0,
    belumDisetorCount: 0,
    belumDisetorNominal: 0,
  });

  // Form kendaraan masuk
  const [platNomor, setPlatNomor] = useState('');
  const [jenisKendaraan, setJenisKendaraan] = useState<'MOTOR' | 'MOBIL' | 'BOX'>('MOTOR');
  const [isMemberTenant, setIsMemberTenant] = useState(false);
  const [catatan, setCatatan] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Pengaturan tarif dinamis
  const [showTarifModal, setShowTarifModal] = useState(false);
  const [tarif, setTarif] = useState<ParkirTarif>({
    mode: 'FLAT',
    motorFlat: 2000,
    mobilFlat: 5000,
    boxFlat: 10000,
    motorJamPertama: 2000,
    motorPerJam: 1000,
    mobilJamPertama: 5000,
    mobilPerJam: 3000,
    boxJamPertama: 10000,
    boxPerJam: 5000,
    gratisMenitAwal: 10,
    maxHarianMotor: 10000,
    maxHarianMobil: 25000,
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [resLogs, resTarif] = await Promise.all([
        api.getParkirLogs(statusFilter),
        api.getParkirTarif(),
      ]);
      setSummary(resLogs.summary || summary);
      setLogs(resLogs.logs || []);
      if (resTarif) setTarif(resTarif);
    } catch (e: any) {
      showAlert.error('Gagal Memuat Parkir', e.message || 'Tidak dapat memuat data parkir.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [statusFilter]);

  const handleMasuk = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!platNomor.trim()) return;
    setSubmitting(true);
    try {
      await api.catatParkirMasuk({
        platNomor: platNomor.trim().toUpperCase(),
        jenisKendaraan,
        isMemberTenant,
        catatan,
      });
      setPlatNomor('');
      setCatatan('');
      setIsMemberTenant(false);
      showAlert.success('Kendaraan Masuk', `Plat ${platNomor.toUpperCase()} tercatat masuk.`);
      loadData();
    } catch (e: any) {
      showAlert.error('Gagal Catat Masuk', e.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleKeluar = async (log: any, metodeBayar: 'CASH' | 'QRIS') => {
    try {
      const res = await api.catatParkirKeluar(log.id, { metodeBayar });
      const nominal = res.data?.tarif ?? 0;
      showAlert.success(
        'Kendaraan Keluar',
        `${log.platNomor} selesai (${res.data?.durasiMenit || 1} menit). Tarif: Rp ${nominal.toLocaleString('id-ID')} (${metodeBayar}).`
      );
      loadData();
    } catch (e: any) {
      showAlert.error('Gagal Proses Keluar', e.message);
    }
  };

  const handleSetorKas = async () => {
    try {
      const res = await api.setorParkirKeKas();
      showAlert.success('Setoran Masuk Buku Kas!', res.message);
      loadData();
    } catch (e: any) {
      showAlert.error('Gagal Setor Kas', e.message);
    }
  };

  const handleSaveTarif = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.updateParkirTarif(tarif);
      showAlert.success('Tarif Disimpan', 'Pengaturan tarif parkir dinamis telah diperbarui.');
      setShowTarifModal(false);
    } catch (e: any) {
      showAlert.error('Gagal Simpan Tarif', e.message);
    }
  };

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
          <div className="text-xs font-bold uppercase text-slate-400">Sedang Parkir (Live)</div>
          <div className="text-3xl font-extrabold text-slate-900 mt-1">{summary.sedangParkir}</div>
          <div className="text-xs text-emerald-600 font-semibold mt-1">Masuk hari ini: {summary.totalMasukHariIni} unit</div>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
          <div className="text-xs font-bold uppercase text-slate-400">Omzet Parkir Hari Ini</div>
          <div className="text-3xl font-extrabold text-emerald-700 mt-1">
            Rp {summary.omzetHariIni.toLocaleString('id-ID')}
          </div>
          <div className="text-xs text-slate-500 mt-1">Selesai keluar: {summary.totalKeluarHariIni} unit</div>
        </div>
        <div className="bg-amber-50 rounded-2xl p-5 border border-amber-200 shadow-sm">
          <div className="text-xs font-bold uppercase text-amber-700">Belum Disetor ke Buku Kas</div>
          <div className="text-2xl font-extrabold text-amber-900 mt-1">
            Rp {summary.belumDisetorNominal.toLocaleString('id-ID')}
          </div>
          <button
            onClick={handleSetorKas}
            disabled={summary.belumDisetorNominal <= 0}
            className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:opacity-40 text-white text-xs font-bold transition"
          >
            <Wallet size={14} /> Setor ke Buku Kas ({summary.belumDisetorCount})
          </button>
        </div>
        <div className="bg-slate-900 text-white rounded-2xl p-5 shadow-sm flex flex-col justify-between">
          <div>
            <div className="text-xs font-bold uppercase text-slate-400">Mode Tarif Aktif</div>
            <div className="text-xl font-extrabold text-sky-400 mt-1">
              {tarif.mode === 'FLAT' ? 'Tarif FLAT per Masuk' : 'Tarif PROGRESIF / Jam'}
            </div>
            <div className="text-[11px] text-slate-300 mt-1">
              Motor Rp {(tarif.mode === 'FLAT' ? tarif.motorFlat : tarif.motorJamPertama).toLocaleString('id-ID')} • Mobil Rp{' '}
              {(tarif.mode === 'FLAT' ? tarif.mobilFlat : tarif.mobilJamPertama).toLocaleString('id-ID')}
            </div>
          </div>
          <button
            onClick={() => setShowTarifModal(true)}
            className="mt-3 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold transition"
          >
            <Settings size={14} /> Atur Tarif Dinamis
          </button>
        </div>
      </div>

      {/* Form Catat Masuk */}
      <form onSubmit={handleMasuk} className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
            <LogIn size={18} className="text-emerald-600" /> Catat Kendaraan Masuk (Pos Parkir)
          </h3>
          <span className="text-xs text-slate-400">Gratis {tarif.gratisMenitAwal} menit pertama</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-3">
            <label className="block text-xs font-bold text-slate-600 mb-1">Plat Nomor *</label>
            <input
              type="text"
              value={platNomor}
              onChange={(e) => setPlatNomor(e.target.value.toUpperCase())}
              placeholder="B 1234 XYZ"
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 font-bold uppercase tracking-wider text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>
          <div className="md:col-span-3">
            <label className="block text-xs font-bold text-slate-600 mb-1">Jenis Kendaraan</label>
            <div className="grid grid-cols-3 gap-1.5">
              {(['MOTOR', 'MOBIL', 'BOX'] as const).map((j) => (
                <button
                  type="button"
                  key={j}
                  onClick={() => setJenisKendaraan(j)}
                  className={`py-2 px-2 rounded-xl text-xs font-bold border flex items-center justify-center gap-1 transition ${
                    jenisKendaraan === j
                      ? 'bg-emerald-700 text-white border-emerald-700'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {j === 'MOTOR' ? <Bike size={14} /> : j === 'MOBIL' ? <Car size={14} /> : <Truck size={14} />}
                  {j}
                </button>
              ))}
            </div>
          </div>
          <div className="md:col-span-3">
            <label className="block text-xs font-bold text-slate-600 mb-1">Catatan (Opsional)</label>
            <input
              type="text"
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
              placeholder="Misal: Tamu Blok B-05"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none"
            />
          </div>
          <div className="md:col-span-3 flex items-center gap-3">
            <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={isMemberTenant}
                onChange={(e) => setIsMemberTenant(e.target.checked)}
                className="rounded text-emerald-600"
              />
              Member (Rp 0)
            </label>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-bold transition disabled:opacity-50"
            >
              {submitting ? 'Menyimpan...' : '+ Masuk'}
            </button>
          </div>
        </div>
      </form>

      {/* Tabel Log Keluar-Masuk */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {(['ALL', 'PARKIR', 'SELESAI'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setStatusFilter(f)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
                  statusFilter === f ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {f === 'ALL' ? 'Semua Log' : f === 'PARKIR' ? 'Sedang Parkir' : 'Sudah Keluar'}
              </button>
            ))}
          </div>
          <button
            onClick={loadData}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900"
          >
            <RefreshCw size={14} /> Refresh
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
              <tr>
                <th className="py-3 px-4 text-left">Plat Nomor</th>
                <th className="py-3 px-4 text-left">Jenis</th>
                <th className="py-3 px-4 text-left">Masuk / Keluar</th>
                <th className="py-3 px-4 text-left">Status</th>
                <th className="py-3 px-4 text-right">Tarif</th>
                <th className="py-3 px-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-400">Memuat data parkir...</td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-400">Belum ada catatan kendaraan parkir.</td>
                </tr>
              ) : (
                logs.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-extrabold text-slate-900">
                      {item.platNomor}
                      {item.isMemberTenant && (
                        <span className="ml-2 text-[10px] bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">MEMBER</span>
                      )}
                      {item.catatan && <div className="text-[11px] font-normal text-slate-400">{item.catatan}</div>}
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-700">{item.jenisKendaraan}</td>
                    <td className="py-3 px-4 text-xs text-slate-600">
                      <div>Masuk: {new Date(item.waktuMasuk).toLocaleString('id-ID')}</div>
                      {item.waktuKeluar && (
                        <div className="text-emerald-700">
                          Keluar: {new Date(item.waktuKeluar).toLocaleString('id-ID')} ({item.durasiMenit} mnt)
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      {item.status === 'PARKIR' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
                          <Clock size={12} /> PARKIR
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                          <CheckCircle2 size={12} /> SELESAI {item.sudahDisetorKeKas ? '• Disetor' : ''}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-slate-900">
                      Rp {(item.tarif || 0).toLocaleString('id-ID')}
                      {item.status === 'SELESAI' && (
                        <div className="text-[10px] text-slate-400 font-semibold">{item.metodeBayar}</div>
                      )}
                    </td>
                    <td className="py-3 px-4 text-center">
                      {item.status === 'PARKIR' ? (
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => handleKeluar(item, 'CASH')}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                          >
                            <LogOut size={12} /> Keluar Tunai
                          </button>
                          <button
                            onClick={() => handleKeluar(item, 'QRIS')}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold"
                          >
                            QRIS
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400">Selesai</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Pengaturan Tarif Parkir Dinamis */}
      {showTarifModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <form onSubmit={handleSaveTarif} className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-lg font-extrabold text-slate-900">Pengaturan Tarif Parkir Dinamis</h3>
            <div className="grid grid-cols-2 gap-2">
              {(['FLAT', 'PROGRESIF'] as const).map((m) => (
                <button
                  type="button"
                  key={m}
                  onClick={() => setTarif({ ...tarif, mode: m })}
                  className={`py-2.5 rounded-xl text-xs font-bold border ${
                    tarif.mode === m ? 'bg-slate-900 text-white border-slate-900' : 'bg-slate-50 text-slate-600 border-slate-200'
                  }`}
                >
                  {m === 'FLAT' ? 'Mode FLAT (Per Masuk)' : 'Mode PROGRESIF (Per Jam)'}
                </button>
              ))}
            </div>

            {tarif.mode === 'FLAT' ? (
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-600">Motor (Rp)</label>
                  <input type="number" value={tarif.motorFlat} onChange={(e) => setTarif({ ...tarif, motorFlat: Number(e.target.value) })} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm" />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-600">Mobil (Rp)</label>
                  <input type="number" value={tarif.mobilFlat} onChange={(e) => setTarif({ ...tarif, mobilFlat: Number(e.target.value) })} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm" />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-600">Box/Truk (Rp)</label>
                  <input type="number" value={tarif.boxFlat} onChange={(e) => setTarif({ ...tarif, boxFlat: Number(e.target.value) })} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm" />
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-600">Motor Jam ke-1</label>
                  <input type="number" value={tarif.motorJamPertama} onChange={(e) => setTarif({ ...tarif, motorJamPertama: Number(e.target.value) })} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm" />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-600">Motor / Jam Berikutnya</label>
                  <input type="number" value={tarif.motorPerJam} onChange={(e) => setTarif({ ...tarif, motorPerJam: Number(e.target.value) })} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm" />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-600">Mobil Jam ke-1</label>
                  <input type="number" value={tarif.mobilJamPertama} onChange={(e) => setTarif({ ...tarif, mobilJamPertama: Number(e.target.value) })} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm" />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-600">Mobil / Jam Berikutnya</label>
                  <input type="number" value={tarif.mobilPerJam} onChange={(e) => setTarif({ ...tarif, mobilPerJam: Number(e.target.value) })} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm" />
                </div>
              </div>
            )}

            <div>
              <label className="text-xs font-bold text-slate-600">Gratis Menit Awal (Drop-off)</label>
              <input type="number" value={tarif.gratisMenitAwal} onChange={(e) => setTarif({ ...tarif, gratisMenitAwal: Number(e.target.value) })} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowTarifModal(false)} className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold">
                Batal
              </button>
              <button type="submit" className="px-5 py-2 rounded-xl bg-emerald-700 text-white text-xs font-bold">
                Simpan Tarif
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
