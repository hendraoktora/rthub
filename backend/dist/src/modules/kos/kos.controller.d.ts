import { KosService } from './kos.service';
export declare class KosController {
    private readonly kosService;
    constructor(kosService: KosService);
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
    createKamar(rtId: string, body: any): Promise<{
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
    updateKamar(rtId: string, id: string, body: any): Promise<{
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
    catatBayar(user: any, id: string, body: {
        nominal?: number;
    }): Promise<{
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
