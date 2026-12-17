import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { TipeKas } from '@prisma/client';

@Injectable()
export class KosService {
  constructor(private prisma: PrismaService) {}

  async listKamar(rtId: string) {
    const kamar = await this.prisma.kamarKos.findMany({
      where: { rtId },
      orderBy: [{ lantai: 'asc' }, { nomorKamar: 'asc' }],
    });

    const terisi = kamar.filter((k) => k.status === 'TERISI');
    const kosong = kamar.filter((k) => k.status === 'KOSONG');
    const belumBayar = terisi.filter((k) => k.statusBayarBulanIni !== 'LUNAS');
    const potensiBulanan = terisi.reduce((sum, k) => sum + k.hargaSewaBulanan, 0);

    return {
      summary: {
        totalKamar: kamar.length,
        terisi: terisi.length,
        kosong: kosong.length,
        belumBayarCount: belumBayar.length,
        potensiBulanan,
      },
      kamar,
    };
  }

  async createKamar(
    rtId: string,
    dto: {
      nomorKamar: string;
      lantai?: string;
      tipeKamar?: string;
      hargaSewaBulanan: number;
      status?: string;
      namaPenghuni?: string;
      noHpPenghuni?: string;
      tanggalJatuhTempo?: number;
      fasilitas?: string;
    },
  ) {
    const nomor = (dto.nomorKamar || '').trim();
    if (!nomor) throw new BadRequestException('Nomor kamar wajib diisi');

    const exists = await this.prisma.kamarKos.findFirst({ where: { rtId, nomorKamar: nomor } });
    if (exists) throw new ConflictException(`Kamar ${nomor} sudah terdaftar.`);

    const created = await this.prisma.kamarKos.create({
      data: {
        rtId,
        nomorKamar: nomor,
        lantai: dto.lantai?.trim() || 'Lantai 1',
        tipeKamar: dto.tipeKamar?.trim() || 'Standard',
        hargaSewaBulanan: Math.max(0, Number(dto.hargaSewaBulanan) || 0),
        status: (dto.status || (dto.namaPenghuni ? 'TERISI' : 'KOSONG')).toUpperCase(),
        namaPenghuni: dto.namaPenghuni?.trim() || null,
        noHpPenghuni: dto.noHpPenghuni?.trim() || null,
        tanggalJatuhTempo: Math.min(28, Math.max(1, Number(dto.tanggalJatuhTempo) || 1)),
        fasilitas: dto.fasilitas?.trim() || null,
      },
    });

    return { message: `Kamar ${nomor} berhasil ditambahkan`, data: created };
  }

  async updateKamar(rtId: string, id: string, dto: Record<string, any>) {
    const existing = await this.prisma.kamarKos.findFirst({ where: { id, rtId } });
    if (!existing) throw new NotFoundException('Kamar tidak ditemukan');

    const updated = await this.prisma.kamarKos.update({
      where: { id },
      data: {
        ...(dto.nomorKamar !== undefined ? { nomorKamar: String(dto.nomorKamar).trim() } : {}),
        ...(dto.lantai !== undefined ? { lantai: String(dto.lantai).trim() } : {}),
        ...(dto.tipeKamar !== undefined ? { tipeKamar: String(dto.tipeKamar).trim() } : {}),
        ...(dto.hargaSewaBulanan !== undefined ? { hargaSewaBulanan: Math.max(0, Number(dto.hargaSewaBulanan)) } : {}),
        ...(dto.status !== undefined ? { status: String(dto.status).toUpperCase() } : {}),
        ...(dto.namaPenghuni !== undefined ? { namaPenghuni: dto.namaPenghuni ? String(dto.namaPenghuni).trim() : null } : {}),
        ...(dto.noHpPenghuni !== undefined ? { noHpPenghuni: dto.noHpPenghuni ? String(dto.noHpPenghuni).trim() : null } : {}),
        ...(dto.tanggalJatuhTempo !== undefined
          ? { tanggalJatuhTempo: Math.min(28, Math.max(1, Number(dto.tanggalJatuhTempo) || 1)) }
          : {}),
        ...(dto.statusBayarBulanIni !== undefined
          ? { statusBayarBulanIni: String(dto.statusBayarBulanIni).toUpperCase() }
          : {}),
        ...(dto.fasilitas !== undefined ? { fasilitas: dto.fasilitas ? String(dto.fasilitas).trim() : null } : {}),
      },
    });

    return { message: `Kamar ${updated.nomorKamar} berhasil diperbarui`, data: updated };
  }

  async catatBayarSewa(rtId: string, id: string, userId: string, nominalOverride?: number) {
    const kamar = await this.prisma.kamarKos.findFirst({ where: { id, rtId } });
    if (!kamar) throw new NotFoundException('Kamar tidak ditemukan');

    const nominal = nominalOverride !== undefined ? Math.max(0, Number(nominalOverride)) : kamar.hargaSewaBulanan;
    const bulanLabel = new Date().toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });

    const lastKas = await this.prisma.kasRT.findFirst({
      where: { rtId },
      orderBy: { createdAt: 'desc' },
      select: { saldoBerjalan: true },
    });
    const saldoSebelumnya = lastKas ? Number(lastKas.saldoBerjalan) : 0;

    const [updatedKamar, kasRecord] = await this.prisma.$transaction([
      this.prisma.kamarKos.update({
        where: { id },
        data: { statusBayarBulanIni: 'LUNAS' },
      }),
      this.prisma.kasRT.create({
        data: {
          rtId,
          createdById: userId,
          tipe: TipeKas.PEMASUKAN,
          metodeKas: 'BANK',
          kategori: 'Pembayaran Sewa Kos',
          nominal,
          saldoBerjalan: saldoSebelumnya + nominal,
          keterangan: `Sewa Kamar ${kamar.nomorKamar} (${kamar.namaPenghuni || 'Penghuni'}) — ${bulanLabel}`,
        },
      }),
    ]);

    return {
      message: `Pembayaran sewa Kamar ${kamar.nomorKamar} Rp ${nominal.toLocaleString('id-ID')} dicatat LUNAS & masuk Buku Kas!`,
      kamar: updatedKamar,
      kasRecord,
    };
  }

  async deleteKamar(rtId: string, id: string) {
    const existing = await this.prisma.kamarKos.findFirst({ where: { id, rtId } });
    if (!existing) throw new NotFoundException('Kamar tidak ditemukan');
    await this.prisma.kamarKos.delete({ where: { id } });
    return { message: `Kamar ${existing.nomorKamar} berhasil dihapus` };
  }
}
