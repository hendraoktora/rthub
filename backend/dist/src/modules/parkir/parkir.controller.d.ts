import { ParkirService, ParkirTarifConfig } from './parkir.service';
export declare class ParkirController {
    private readonly parkirService;
    constructor(parkirService: ParkirService);
    getTarif(rtId: string): Promise<ParkirTarifConfig>;
    updateTarif(rtId: string, body: Partial<ParkirTarifConfig>): Promise<{
        message: string;
        config: ParkirTarifConfig;
    }>;
    getLogs(rtId: string, status?: string): Promise<{
        summary: {
            sedangParkir: number;
            totalMasukHariIni: number;
            totalKeluarHariIni: number;
            omzetHariIni: number;
            belumDisetorCount: number;
            belumDisetorNominal: number;
        };
        logs: {
            id: string;
            rtId: string;
            createdAt: Date;
            updatedAt: Date;
            status: string;
            catatan: string | null;
            petugasId: string | null;
            petugasNama: string | null;
            platNomor: string;
            jenisKendaraan: string;
            isMemberTenant: boolean;
            waktuMasuk: Date;
            waktuKeluar: Date | null;
            durasiMenit: number | null;
            tarif: number;
            metodeBayar: string;
            sudahDisetorKeKas: boolean;
        }[];
    }>;
    catatMasuk(user: any, body: {
        platNomor: string;
        jenisKendaraan?: string;
        isMemberTenant?: boolean;
        catatan?: string;
    }): Promise<{
        message: string;
        data: {
            id: string;
            rtId: string;
            createdAt: Date;
            updatedAt: Date;
            status: string;
            catatan: string | null;
            petugasId: string | null;
            petugasNama: string | null;
            platNomor: string;
            jenisKendaraan: string;
            isMemberTenant: boolean;
            waktuMasuk: Date;
            waktuKeluar: Date | null;
            durasiMenit: number | null;
            tarif: number;
            metodeBayar: string;
            sudahDisetorKeKas: boolean;
        };
    }>;
    catatKeluar(rtId: string, id: string, body: {
        metodeBayar?: string;
        overrideTarif?: number;
    }): Promise<{
        message: string;
        data: {
            id: string;
            rtId: string;
            createdAt: Date;
            updatedAt: Date;
            status: string;
            catatan: string | null;
            petugasId: string | null;
            petugasNama: string | null;
            platNomor: string;
            jenisKendaraan: string;
            isMemberTenant: boolean;
            waktuMasuk: Date;
            waktuKeluar: Date | null;
            durasiMenit: number | null;
            tarif: number;
            metodeBayar: string;
            sudahDisetorKeKas: boolean;
        };
    }>;
    setorKeKas(user: any, body: {
        catatan?: string;
    }): Promise<{
        message: string;
        totalSetoran: number;
        jumlahTransaksi: number;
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
}
