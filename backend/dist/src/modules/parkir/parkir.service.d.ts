import { PrismaService } from '../../prisma/prisma.service';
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
export declare const DEFAULT_PARKIR_TARIF: ParkirTarifConfig;
export declare class ParkirService {
    private prisma;
    constructor(prisma: PrismaService);
    getTarifConfig(rtId: string): Promise<ParkirTarifConfig>;
    updateTarifConfig(rtId: string, config: Partial<ParkirTarifConfig>): Promise<{
        message: string;
        config: ParkirTarifConfig;
    }>;
    hitungTarif(jenisKendaraan: string, durasiMenit: number, isMemberTenant: boolean, cfg: ParkirTarifConfig): number;
    catatMasuk(rtId: string, user: {
        id: string;
        name?: string;
    }, dto: {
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
    catatKeluar(rtId: string, id: string, dto: {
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
    getLogsAndSummary(rtId: string, status?: string): Promise<{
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
    setorKeBukuKas(rtId: string, userId: string, catatan?: string): Promise<{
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
