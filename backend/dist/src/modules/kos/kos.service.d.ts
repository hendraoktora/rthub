import { PrismaService } from '../../prisma/prisma.service';
export declare class KosService {
    private prisma;
    constructor(prisma: PrismaService);
    listKamar(rtId: string): Promise<{
        summary: {
            totalKamar: number;
            terisi: number;
            kosong: number;
            belumBayarCount: number;
            potensiBulanan: number;
        };
        kamar: {
            id: string;
            rtId: string;
            createdAt: Date;
            updatedAt: Date;
            status: string;
            fasilitas: string | null;
            nomorKamar: string;
            lantai: string | null;
            tipeKamar: string | null;
            hargaSewaBulanan: number;
            namaPenghuni: string | null;
            noHpPenghuni: string | null;
            tanggalJatuhTempo: number;
            statusBayarBulanIni: string;
            smartLockDeviceId: string | null;
            smartMcbDeviceId: string | null;
        }[];
    }>;
    createKamar(rtId: string, dto: {
        nomorKamar: string;
        lantai?: string;
        tipeKamar?: string;
        hargaSewaBulanan: number;
        status?: string;
        namaPenghuni?: string;
        noHpPenghuni?: string;
        tanggalJatuhTempo?: number;
        fasilitas?: string;
    }): Promise<{
        message: string;
        data: {
            id: string;
            rtId: string;
            createdAt: Date;
            updatedAt: Date;
            status: string;
            fasilitas: string | null;
            nomorKamar: string;
            lantai: string | null;
            tipeKamar: string | null;
            hargaSewaBulanan: number;
            namaPenghuni: string | null;
            noHpPenghuni: string | null;
            tanggalJatuhTempo: number;
            statusBayarBulanIni: string;
            smartLockDeviceId: string | null;
            smartMcbDeviceId: string | null;
        };
    }>;
    updateKamar(rtId: string, id: string, dto: Record<string, any>): Promise<{
        message: string;
        data: {
            id: string;
            rtId: string;
            createdAt: Date;
            updatedAt: Date;
            status: string;
            fasilitas: string | null;
            nomorKamar: string;
            lantai: string | null;
            tipeKamar: string | null;
            hargaSewaBulanan: number;
            namaPenghuni: string | null;
            noHpPenghuni: string | null;
            tanggalJatuhTempo: number;
            statusBayarBulanIni: string;
            smartLockDeviceId: string | null;
            smartMcbDeviceId: string | null;
        };
    }>;
    catatBayarSewa(rtId: string, id: string, userId: string, nominalOverride?: number): Promise<{
        message: string;
        kamar: {
            id: string;
            rtId: string;
            createdAt: Date;
            updatedAt: Date;
            status: string;
            fasilitas: string | null;
            nomorKamar: string;
            lantai: string | null;
            tipeKamar: string | null;
            hargaSewaBulanan: number;
            namaPenghuni: string | null;
            noHpPenghuni: string | null;
            tanggalJatuhTempo: number;
            statusBayarBulanIni: string;
            smartLockDeviceId: string | null;
            smartMcbDeviceId: string | null;
        };
        kasRecord: {
            id: string;
            rtId: string;
            createdAt: Date;
            kategori: string;
            createdById: string;
            tipe: import(".prisma/client").$Enums.TipeKas;
            metodeKas: string;
            nominal: import("@prisma/client/runtime/library").Decimal;
            saldoBerjalan: import("@prisma/client/runtime/library").Decimal;
            keterangan: string;
            buktiNotaUrl: string | null;
        };
    }>;
    deleteKamar(rtId: string, id: string): Promise<{
        message: string;
    }>;
}
