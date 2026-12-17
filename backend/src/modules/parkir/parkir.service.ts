import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { TipeKas } from '@prisma/client';

export interface ParkirTarifConfig {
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

export const DEFAULT_PARKIR_TARIF: ParkirTarifConfig = {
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
};

@Injectable()
export class ParkirService {
  constructor(private prisma: PrismaService) {}

  async getTarifConfig(rtId: string): Promise<ParkirTarifConfig> {
    const rt = await this.prisma.rT.findUnique({ where: { id: rtId }, select: { parkirTarifConfig: true } });
    if (!rt) throw new NotFoundException('Kawasan/RT tidak ditemukan');
    const saved = (rt.parkirTarifConfig as Partial<ParkirTarifConfig>) || {};
    return { ...DEFAULT_PARKIR_TARIF, ...saved };
  }

  async updateTarifConfig(rtId: string, config: Partial<ParkirTarifConfig>) {
    const current = await this.getTarifConfig(rtId);
    const merged: ParkirTarifConfig = {
      ...current,
      mode: config.mode === 'PROGRESIF' ? 'PROGRESIF' : config.mode === 'FLAT' ? 'FLAT' : current.mode,
      motorFlat: config.motorFlat !== undefined ? Math.max(0, Number(config.motorFlat)) : current.motorFlat,
      mobilFlat: config.mobilFlat !== undefined ? Math.max(0, Number(config.mobilFlat)) : current.mobilFlat,
      boxFlat: config.boxFlat !== undefined ? Math.max(0, Number(config.boxFlat)) : current.boxFlat,
      motorJamPertama: config.motorJamPertama !== undefined ? Math.max(0, Number(config.motorJamPertama)) : current.motorJamPertama,
      motorPerJam: config.motorPerJam !== undefined ? Math.max(0, Number(config.motorPerJam)) : current.motorPerJam,
      mobilJamPertama: config.mobilJamPertama !== undefined ? Math.max(0, Number(config.mobilJamPertama)) : current.mobilJamPertama,
      mobilPerJam: config.mobilPerJam !== undefined ? Math.max(0, Number(config.mobilPerJam)) : current.mobilPerJam,
      boxJamPertama: config.boxJamPertama !== undefined ? Math.max(0, Number(config.boxJamPertama)) : current.boxJamPertama,
      boxPerJam: config.boxPerJam !== undefined ? Math.max(0, Number(config.boxPerJam)) : current.boxPerJam,
      gratisMenitAwal: config.gratisMenitAwal !== undefined ? Math.max(0, Number(config.gratisMenitAwal)) : current.gratisMenitAwal,
      maxHarianMotor: config.maxHarianMotor !== undefined ? Math.max(0, Number(config.maxHarianMotor)) : current.maxHarianMotor,
      maxHarianMobil: config.maxHarianMobil !== undefined ? Math.max(0, Number(config.maxHarianMobil)) : current.maxHarianMobil,
    };

    await this.prisma.rT.update({
      where: { id: rtId },
      data: { parkirTarifConfig: merged as any },
    });

    return { message: 'Pengaturan tarif parkir dinamis berhasil disimpan', config: merged };
  }

  hitungTarif(
    jenisKendaraan: string,
    durasiMenit: number,
    isMemberTenant: boolean,
    cfg: ParkirTarifConfig,
  ): number {
    if (isMemberTenant) return 0;
    if (durasiMenit <= cfg.gratisMenitAwal) return 0;

    const jenis = (jenisKendaraan || 'MOTOR').toUpperCase();
    if (cfg.mode === 'FLAT') {
      if (jenis === 'MOBIL') return cfg.mobilFlat;
      if (jenis === 'BOX') return cfg.boxFlat;
      return cfg.motorFlat;
    }

    // Mode PROGRESIF per jam
    const jamTotal = Math.max(1, Math.ceil(durasiMenit / 60));
    const jamTambahan = Math.max(0, jamTotal - 1);
    if (jenis === 'MOBIL') {
      const total = cfg.mobilJamPertama + jamTambahan * cfg.mobilPerJam;
      return cfg.maxHarianMobil > 0 ? Math.min(total, cfg.maxHarianMobil) : total;
    }
    if (jenis === 'BOX') {
      return cfg.boxJamPertama + jamTambahan * cfg.boxPerJam;
    }
    const total = cfg.motorJamPertama + jamTambahan * cfg.motorPerJam;
    return cfg.maxHarianMotor > 0 ? Math.min(total, cfg.maxHarianMotor) : total;
  }

  async catatMasuk(
    rtId: string,
    user: { id: string; name?: string },
    dto: { platNomor: string; jenisKendaraan?: string; isMemberTenant?: boolean; catatan?: string },
  ) {
    const plat = (dto.platNomor || '').trim().toUpperCase();
    if (!plat) throw new BadRequestException('Plat nomor kendaraan wajib diisi');

    const log = await this.prisma.parkirLog.create({
      data: {
        rtId,
        petugasId: user.id,
        petugasNama: user.name || 'Petugas Parkir',
        platNomor: plat,
        jenisKendaraan: (dto.jenisKendaraan || 'MOTOR').toUpperCase(),
        isMemberTenant: Boolean(dto.isMemberTenant),
        metodeBayar: dto.isMemberTenant ? 'MEMBER' : 'CASH',
        status: 'PARKIR',
        catatan: dto.catatan?.trim() || null,
      },
    });

    return { message: `Kendaraan ${plat} berhasil dicatat masuk`, data: log };
  }

  async catatKeluar(
    rtId: string,
    id: string,
    dto: { metodeBayar?: string; overrideTarif?: number },
  ) {
    const log = await this.prisma.parkirLog.findFirst({ where: { id, rtId } });
    if (!log) throw new NotFoundException('Data parkir tidak ditemukan');
    if (log.status === 'SELESAI') {
      throw new BadRequestException('Kendaraan ini sudah tercatat keluar.');
    }

    const now = new Date();
    const durasiMenit = Math.max(1, Math.round((now.getTime() - log.waktuMasuk.getTime()) / 60000));
    const cfg = await this.getTarifConfig(rtId);
    const tarifHitung =
      dto.overrideTarif !== undefined
        ? Math.max(0, Number(dto.overrideTarif))
        : this.hitungTarif(log.jenisKendaraan, durasiMenit, log.isMemberTenant, cfg);

    const updated = await this.prisma.parkirLog.update({
      where: { id },
      data: {
        waktuKeluar: now,
        durasiMenit,
        tarif: tarifHitung,
        metodeBayar: log.isMemberTenant ? 'MEMBER' : (dto.metodeBayar || 'CASH').toUpperCase(),
        status: 'SELESAI',
      },
    });

    return { message: `Kendaraan ${log.platNomor} selesai keluar`, data: updated };
  }

  async getLogsAndSummary(rtId: string, status?: string) {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const [logs, aktifCount, hariIniLogs, belumSetorLogs] = await Promise.all([
      this.prisma.parkirLog.findMany({
        where: { rtId, ...(status && status !== 'ALL' ? { status } : {}) },
        orderBy: { waktuMasuk: 'desc' },
        take: 150,
      }),
      this.prisma.parkirLog.count({ where: { rtId, status: 'PARKIR' } }),
      this.prisma.parkirLog.findMany({
        where: { rtId, waktuMasuk: { gte: startOfDay } },
        select: { status: true, tarif: true, jenisKendaraan: true },
      }),
      this.prisma.parkirLog.findMany({
        where: { rtId, status: 'SELESAI', sudahDisetorKeKas: false, tarif: { gt: 0 } },
        select: { id: true, tarif: true },
      }),
    ]);

    const omzetHariIni = hariIniLogs
      .filter((l) => l.status === 'SELESAI')
      .reduce((acc, l) => acc + l.tarif, 0);
    const belumDisetorNominal = belumSetorLogs.reduce((acc, l) => acc + l.tarif, 0);

    return {
      summary: {
        sedangParkir: aktifCount,
        totalMasukHariIni: hariIniLogs.length,
        totalKeluarHariIni: hariIniLogs.filter((l) => l.status === 'SELESAI').length,
        omzetHariIni,
        belumDisetorCount: belumSetorLogs.length,
        belumDisetorNominal,
      },
      logs,
    };
  }

  async setorKeBukuKas(rtId: string, userId: string, catatan?: string) {
    const pending = await this.prisma.parkirLog.findMany({
      where: { rtId, status: 'SELESAI', sudahDisetorKeKas: false, tarif: { gt: 0 } },
    });

    if (pending.length === 0) {
      throw new BadRequestException('Tidak ada pendapatan parkir yang perlu disetorkan saat ini.');
    }

    const totalSetoran = pending.reduce((sum, item) => sum + item.tarif, 0);
    const ids = pending.map((p) => p.id);

    const lastKas = await this.prisma.kasRT.findFirst({
      where: { rtId },
      orderBy: { createdAt: 'desc' },
      select: { saldoBerjalan: true },
    });
    const saldoSebelumnya = lastKas ? Number(lastKas.saldoBerjalan) : 0;

    const [kasRecord] = await this.prisma.$transaction([
      this.prisma.kasRT.create({
        data: {
          rtId,
          createdById: userId,
          tipe: TipeKas.PEMASUKAN,
          metodeKas: 'TUNAI',
          kategori: 'Pendapatan Parkir Kawasan',
          nominal: totalSetoran,
          saldoBerjalan: saldoSebelumnya + totalSetoran,
          keterangan:
            catatan?.trim() ||
            `Setoran otomatis pendapatan parkir (${pending.length} transaksi kendaraan selesai)`,
        },
      }),
      this.prisma.parkirLog.updateMany({
        where: { id: { in: ids } },
        data: { sudahDisetorKeKas: true },
      }),
    ]);

    return {
      message: `Setoran parkir Rp ${totalSetoran.toLocaleString('id-ID')} (${pending.length} kendaraan) berhasil masuk ke Buku Kas!`,
      totalSetoran,
      jumlahTransaksi: pending.length,
      kasRecord,
    };
  }
}
