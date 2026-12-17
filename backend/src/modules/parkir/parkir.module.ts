import { Module } from '@nestjs/common';
import { ParkirController } from './parkir.controller';
import { ParkirService } from './parkir.service';
import { PrismaModule } from '../../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [ParkirController],
  providers: [ParkirService],
  exports: [ParkirService],
})
export class ParkirModule {}
