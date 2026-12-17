import { Injectable, BadRequestException, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../../prisma/prisma.service';
import { RegisterRtDto } from './dto/register-rt.dto';
import { RegisterWargaDto } from './dto/register-warga.dto';
import { LoginDto } from './dto/login.dto';
import { Role, TipeLingkungan } from '@prisma/client';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  /**
   * ALGORITMA BOTTOM-UP SELF-SERVICE ONBOARDING RT (FIND-OR-CREATE AUTO GROUPING)
   */
  async registerRT(dto: RegisterRtDto) {
    // 1. Cek apakah nomor phone/whatsapp sudah terdaftar
    const existingUser = await this.prisma.user.findUnique({
      where: { phone: dto.phone },
    });
    if (existingUser) {
      throw new ConflictException('Nomor WhatsApp sudah terdaftar.');
    }

    // 1b. Cek duplikasi NIK (Tidak boleh ada NIK kembar terdaftar)
    if (dto.nik && dto.nik.trim().length === 16) {
      const cleanNik = dto.nik.trim();
      const existingNik = await this.prisma.profile.findFirst({
        where: { nik: cleanNik },
      });
      if (existingNik) {
        throw new BadRequestException(`NIK ${cleanNik} sudah terdaftar dalam sistem. Tidak boleh menggunakan NIK yang sama.`);
      }
    }

    // 2. Normalisasi string & Tipe Lingkungan (RT / RUKO / KOS)
    const rawTipe = (dto.tipeLingkungan || 'RT').toUpperCase();
    const tipeLingkungan: TipeLingkungan =
      rawTipe === 'RUKO' ? TipeLingkungan.RUKO : rawTipe === 'KOS' ? TipeLingkungan.KOS : TipeLingkungan.RT;

    const namaKelurahan = dto.namaKelurahan.trim();
    const namaKawasan = dto.namaKawasan?.trim() || null;

    let nomorRw = (dto.nomorRw || '').trim();
    let nomorRt = (dto.nomorRt || '').trim();

    if (tipeLingkungan === TipeLingkungan.RT) {
      if (!nomorRt || !nomorRw) {
        throw new BadRequestException('Nomor RT dan Nomor RW wajib diisi untuk lingkungan RT.');
      }
    } else {
      if (!namaKawasan) {
        throw new BadRequestException(
          tipeLingkungan === TipeLingkungan.RUKO
            ? 'Nama Kawasan Ruko wajib diisi.'
            : 'Nama Kos-kosan / Kontrakan wajib diisi.',
        );
      }
      nomorRw = nomorRw || '00';
      nomorRt = nomorRt || `${tipeLingkungan.slice(0, 3)}-${Math.floor(1000 + Math.random() * 9000)}`;
    }

    // 3. Find or Create Kelurahan
    let kelurahan = await this.prisma.kelurahan.findFirst({
      where: {
        nama: { equals: namaKelurahan },
        ...(dto.kecamatan ? { kecamatan: { equals: dto.kecamatan.trim() } } : {}),
      },
    });

    if (!kelurahan) {
      kelurahan = await this.prisma.kelurahan.create({
        data: {
          nama: namaKelurahan,
          kecamatan: dto.kecamatan?.trim() || null,
          kota: dto.kota?.trim() || null,
        },
      });
    }

    // 4. Find or Create RW di bawah Kelurahan ini
    let rw = await this.prisma.rW.findFirst({
      where: {
        nomor: nomorRw,
        kelurahanId: kelurahan.id,
      },
    });

    if (!rw) {
      rw = await this.prisma.rW.create({
        data: {
          nomor: nomorRw,
          kelurahanId: kelurahan.id,
        },
      });
    }

    // 5. Cek apakah RT sudah ada di bawah RW ini
    let rt = await this.prisma.rT.findFirst({
      where: {
        nomor: nomorRt,
        rwId: rw.id,
      },
    });

    if (rt) {
      // Cek apakah RT ini sudah memiliki Ketua/Admin aktif
      const existingAdmin = await this.prisma.user.findFirst({
        where: {
          rtId: rt.id,
          role: Role.ADMIN_RT,
          isActive: true,
        },
      });
      if (existingAdmin) {
        throw new ConflictException(`RT ${nomorRt} di RW ${nomorRw} Kel. ${namaKelurahan} sudah terdaftar dengan Admin aktif.`);
      }
    } else {
      // Buat RT / Kawasan baru
      rt = await this.prisma.rT.create({
        data: {
          nomor: nomorRt,
          tipeLingkungan,
          namaKawasan,
          namaJalan: dto.namaJalan?.trim() || null,
          skDokumenUrl: dto.skDokumenUrl || null,
          rwId: rw.id,
        },
      });
    }

    // 6. Buat Master Tagihan Default sesuai Tipe Lingkungan
    const defaultBilling =
      tipeLingkungan === TipeLingkungan.RUKO
        ? {
            namaTagihan: 'IPL & Keamanan Kawasan Ruko',
            nominalPokok: 250000.0,
            adminFee: 2500.0,
            deskripsi: 'Iuran pengelolaan lingkungan, kebersihan, dan keamanan kawasan ruko bulanan',
          }
        : tipeLingkungan === TipeLingkungan.KOS
          ? {
              namaTagihan: 'Sewa Kamar Kos Bulanan',
              nominalPokok: 1000000.0,
              adminFee: 2500.0,
              deskripsi: 'Tagihan sewa kamar bulanan dan fasilitas kos',
            }
          : {
              namaTagihan: 'Iuran Kas & Kebersihan Lingkungan',
              nominalPokok: 50000.0,
              adminFee: 1500.0,
              deskripsi: 'Iuran kas operasional RT dan pengelolaan sampah bulanan',
            };

    await this.prisma.masterTagihan.createMany({
      data: [{ rtId: rt.id, ...defaultBilling }],
      skipDuplicates: true,
    });

    // 7. Hash Password & Buat User Admin RT
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(dto.password, salt);

    const user = await this.prisma.user.create({
      data: {
        phone: dto.phone,
        email: dto.email || null,
        passwordHash,
        role: Role.ADMIN_RT,
        kelurahanId: kelurahan.id,
        rwId: rw.id,
        rtId: rt.id,
        profile: {
          create: {
            namaLengkap: dto.namaLengkap,
            nik: dto.nik?.trim() || null,
            skDokumenUrl: dto.skDokumenUrl || null,
          },
        },
      },
      include: {
        profile: true,
        rt: true,
        rw: true,
        kelurahan: true,
      },
    });

    const token = this.generateToken(user.id, user.phone, user.role);

    return {
      message: 'Pendaftaran RT dan Akun Admin RT berhasil!',
      autoGrouped: {
        kelurahan: kelurahan.nama,
        rw: rw.nomor,
        rt: rt.nomor,
        isExistingRw: Boolean(rw),
      },
      user: this.sanitizeUser(user),
      accessToken: token,
    };
  }

  /**
   * PENDAFTARAN WARGA
   */
  async registerWarga(dto: RegisterWargaDto) {
    const existingUser = await this.prisma.user.findUnique({
      where: { phone: dto.phone },
    });
    if (existingUser) {
      throw new ConflictException('Nomor WhatsApp sudah terdaftar.');
    }

    // Cek duplikasi NIK warga
    if (dto.nik && dto.nik.trim().length === 16) {
      const cleanNik = dto.nik.trim();
      const existingNik = await this.prisma.profile.findFirst({
        where: { nik: cleanNik },
      });
      if (existingNik) {
        throw new BadRequestException(`NIK ${cleanNik} sudah terdaftar dalam sistem. Tidak boleh menggunakan NIK yang sama.`);
      }
    }

    const rt = await this.prisma.rT.findUnique({
      where: { id: dto.rtId },
      include: { rw: { include: { kelurahan: true } } },
    });
    if (!rt) {
      throw new BadRequestException('RT yang dipilih tidak ditemukan.');
    }

    // Find or create Rumah
    let rumah = await this.prisma.rumah.findFirst({
      where: {
        rtId: rt.id,
        noRumah: dto.noRumah.trim(),
      },
    });

    if (!rumah) {
      rumah = await this.prisma.rumah.create({
        data: {
          rtId: rt.id,
          noRumah: dto.noRumah.trim(),
          alamatLengkap: `${dto.noRumah.trim()}, RT ${rt.nomor}/RW ${rt.rw.nomor}`,
        },
      });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(dto.password, salt);

    const user = await this.prisma.user.create({
      data: {
        phone: dto.phone,
        email: dto.email || null,
        passwordHash,
        role: Role.WARGA,
        rtId: rt.id,
        rwId: rt.rwId,
        kelurahanId: rt.rw.kelurahanId,
        profile: {
          create: {
            namaLengkap: dto.namaLengkap,
            noRumah: dto.noRumah.trim(),
            nik: dto.nik?.trim() || null,
            noKk: dto.noKk?.trim() || null,
          },
        },
      },
      include: {
        profile: true,
        rt: true,
        rw: true,
        kelurahan: true,
      },
    });

    const token = this.generateToken(user.id, user.phone, user.role);

    return {
      message: 'Pendaftaran Warga berhasil!',
      user: this.sanitizeUser(user),
      accessToken: token,
    };
  }

  /**
   * LOGIN (WARGA / PENGURUS / SUPERADMIN)
   */
  async login(dto: LoginDto) {
    const user = await this.prisma.user.findFirst({
      where: {
        OR: [{ phone: dto.username }, { email: dto.username }],
      },
      include: {
        profile: true,
        rt: true,
        rw: true,
        kelurahan: true,
      },
    });

    if (!user) {
      throw new UnauthorizedException('Nomor WhatsApp/Email atau kata sandi salah.');
    }

    const isMatch = await bcrypt.compare(dto.password, user.passwordHash);
    if (!isMatch) {
      throw new UnauthorizedException('Nomor WhatsApp/Email atau kata sandi salah.');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('Akun Anda dinonaktifkan. Silakan hubungi Pengurus RT.');
    }

    const token = this.generateToken(user.id, user.phone, user.role, user.rtId || undefined, user.rwId || undefined, user.kelurahanId || undefined);

    return {
      message: 'Login berhasil!',
      user: this.sanitizeUser(user),
      accessToken: token,
    };
  }

  async updateProfile(userId: string, data: {
    namaLengkap?: string;
    phone?: string;
    email?: string;
    noRumah?: string;
    nik?: string;
    noKk?: string;
    avatarUrl?: string;
    dataKeluarga?: any;
  }) {
    if (data.phone) {
      const existing = await this.prisma.user.findFirst({
        where: {
          phone: data.phone.trim(),
          NOT: { id: userId },
        },
      });
      if (existing) {
        throw new ConflictException('Nomor WhatsApp sudah digunakan oleh akun lain.');
      }
    }

    // Cek duplikasi NIK jika diupdate
    if (data.nik && data.nik.trim().length === 16) {
      const cleanNik = data.nik.trim();
      const existingNik = await this.prisma.profile.findFirst({
        where: {
          nik: cleanNik,
          userId: { not: userId },
        },
      });
      if (existingNik) {
        throw new BadRequestException(`NIK ${cleanNik} sudah digunakan oleh akun lain.`);
      }
    }

    const user = await this.prisma.user.update({
      where: { id: userId },
      data: {
        ...(data.phone ? { phone: data.phone.trim() } : {}),
        ...(data.email !== undefined ? { email: data.email?.trim() || null } : {}),
        profile: {
          upsert: {
            create: {
              namaLengkap: data.namaLengkap?.trim() || 'Warga RT',
              noRumah: data.noRumah?.trim() || null,
              nik: data.nik?.trim() || null,
              noKk: data.noKk?.trim() || null,
              avatarUrl: data.avatarUrl || null,
              dataKeluarga: data.dataKeluarga !== undefined ? data.dataKeluarga : undefined,
            },
            update: {
              ...(data.namaLengkap ? { namaLengkap: data.namaLengkap.trim() } : {}),
              ...(data.noRumah !== undefined ? { noRumah: data.noRumah?.trim() || null } : {}),
              ...(data.nik !== undefined ? { nik: data.nik?.trim() || null } : {}),
              ...(data.noKk !== undefined ? { noKk: data.noKk?.trim() || null } : {}),
              ...(data.avatarUrl !== undefined ? { avatarUrl: data.avatarUrl } : {}),
              ...(data.dataKeluarga !== undefined ? { dataKeluarga: data.dataKeluarga } : {}),
            },
          },
        },
      },
      include: {
        profile: true,
        rt: true,
        rw: true,
        kelurahan: true,
      },
    });

    return {
      message: 'Profil berhasil diperbarui di database!',
      user: this.sanitizeUser(user),
    };
  }

  async listPublicRt() {
    const rts = await this.prisma.rT.findMany({
      include: {
        rw: {
          include: {
            kelurahan: true,
          },
        },
      },
      orderBy: [
        { rw: { kelurahan: { nama: 'asc' } } },
        { rw: { nomor: 'asc' } },
        { nomor: 'asc' },
      ],
    });

    return rts.map((rt) => ({
      id: rt.id,
      nomorRt: rt.nomor,
      nomorRw: rt.rw.nomor,
      tipeLingkungan: rt.tipeLingkungan,
      namaKawasan: rt.namaKawasan,
      namaKelurahan: rt.rw.kelurahan.nama,
      kecamatan: rt.rw.kelurahan.kecamatan,
      kota: rt.rw.kelurahan.kota,
      namaJalan: rt.namaJalan,
      label:
        rt.tipeLingkungan === 'RT'
          ? `RT ${rt.nomor} / RW ${rt.rw.nomor} - Kel. ${rt.rw.kelurahan.nama} (${rt.rw.kelurahan.kota ?? ''})`
          : `[${rt.tipeLingkungan}] ${rt.namaKawasan || rt.nomor} - ${rt.rw.kelurahan.nama} (${rt.rw.kelurahan.kota ?? ''})`,
    }));
  }

  async checkNikAvailable(nik: string, excludeUserId?: string) {
    const cleanNik = nik.replace(/[^0-9]/g, '');
    if (cleanNik.length !== 16) {
      return { available: true, valid: false, message: 'Panjang NIK harus 16 digit' };
    }
    const existing = await this.prisma.profile.findFirst({
      where: {
        nik: cleanNik,
        ...(excludeUserId ? { userId: { not: excludeUserId } } : {}),
      },
      include: {
        user: { select: { phone: true, role: true } },
      },
    });
    if (existing) {
      return {
        available: false,
        valid: true,
        message: `NIK ${cleanNik} sudah terdaftar dalam sistem (Role: ${existing.user?.role ?? 'User'}).`,
      };
    }
    return {
      available: true,
      valid: true,
      message: 'NIK valid & tersedia untuk pendaftaran.',
    };
  }

  private generateToken(userId: string, phone: string, role: string, rtId?: string, rwId?: string, kelurahanId?: string): string {
    return this.jwtService.sign(
      { sub: userId, id: userId, phone, role, rtId, rwId, kelurahanId },
      {
        secret: process.env.JWT_SECRET || 'rthub-super-secret-jwt-key-2026-production',
        expiresIn: '7d',
      },
    );
  }

  private sanitizeUser(user: any) {
    const { passwordHash, ...rest } = user;
    return rest;
  }
}
