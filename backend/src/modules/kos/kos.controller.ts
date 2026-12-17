import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { KosService } from './kos.service';

@ApiTags('Manajemen Kos-kosan')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller(['kos', 'api/kos'])
export class KosController {
  constructor(private readonly kosService: KosService) {}

  @Get('kamar')
  @ApiOperation({ summary: 'Daftar seluruh kamar kos & ringkasan okupansi' })
  listKamar(@CurrentUser('rtId') rtId: string) {
    return this.kosService.listKamar(rtId);
  }

  @Post('kamar')
  @ApiOperation({ summary: 'Tambah kamar kos baru' })
  createKamar(@CurrentUser('rtId') rtId: string, @Body() body: any) {
    return this.kosService.createKamar(rtId, body);
  }

  @Patch('kamar/:id')
  @ApiOperation({ summary: 'Perbarui data atau status kamar kos' })
  updateKamar(@CurrentUser('rtId') rtId: string, @Param('id') id: string, @Body() body: any) {
    return this.kosService.updateKamar(rtId, id, body);
  }

  @Post('kamar/:id/bayar')
  @ApiOperation({ summary: 'Tandai sewa kamar LUNAS dan catat otomatis ke Buku Kas' })
  catatBayar(@CurrentUser() user: any, @Param('id') id: string, @Body() body: { nominal?: number }) {
    return this.kosService.catatBayarSewa(user.rtId, id, user.id, body?.nominal);
  }

  @Delete('kamar/:id')
  @ApiOperation({ summary: 'Hapus kamar kos' })
  deleteKamar(@CurrentUser('rtId') rtId: string, @Param('id') id: string) {
    return this.kosService.deleteKamar(rtId, id);
  }
}
