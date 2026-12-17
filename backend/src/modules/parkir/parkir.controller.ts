import { Controller, Get, Post, Put, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { ParkirService, ParkirTarifConfig } from './parkir.service';

@ApiTags('Parkir Kawasan Ruko')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller(['parkir', 'api/parkir'])
export class ParkirController {
  constructor(private readonly parkirService: ParkirService) {}

  @Get('tarif')
  @ApiOperation({ summary: 'Ambil pengaturan tarif parkir dinamis kawasan' })
  getTarif(@CurrentUser('rtId') rtId: string) {
    return this.parkirService.getTarifConfig(rtId);
  }

  @Put('tarif')
  @ApiOperation({ summary: 'Simpan pengaturan tarif parkir dinamis (Flat / Progresif)' })
  updateTarif(@CurrentUser('rtId') rtId: string, @Body() body: Partial<ParkirTarifConfig>) {
    return this.parkirService.updateTarifConfig(rtId, body);
  }

  @Get('logs')
  @ApiOperation({ summary: 'Ambil ringkasan & daftar log keluar-masuk parkir' })
  getLogs(@CurrentUser('rtId') rtId: string, @Query('status') status?: string) {
    return this.parkirService.getLogsAndSummary(rtId, status);
  }

  @Post('masuk')
  @ApiOperation({ summary: 'Catat kendaraan masuk area parkir' })
  catatMasuk(
    @CurrentUser() user: any,
    @Body() body: { platNomor: string; jenisKendaraan?: string; isMemberTenant?: boolean; catatan?: string },
  ) {
    return this.parkirService.catatMasuk(user.rtId, { id: user.id, name: user.phone }, body);
  }

  @Post('keluar/:id')
  @ApiOperation({ summary: 'Catat kendaraan keluar dan hitung tarif otomatis' })
  catatKeluar(
    @CurrentUser('rtId') rtId: string,
    @Param('id') id: string,
    @Body() body: { metodeBayar?: string; overrideTarif?: number },
  ) {
    return this.parkirService.catatKeluar(rtId, id, body);
  }

  @Post('setor-kas')
  @ApiOperation({ summary: 'Setor seluruh omzet parkir selesai ke Buku Kas pengelola' })
  setorKeKas(@CurrentUser() user: any, @Body() body: { catatan?: string }) {
    return this.parkirService.setorKeBukuKas(user.rtId, user.id, body?.catatan);
  }
}
