"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ParkirController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const jwt_auth_guard_1 = require("../../common/guards/jwt-auth.guard");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const parkir_service_1 = require("./parkir.service");
let ParkirController = class ParkirController {
    constructor(parkirService) {
        this.parkirService = parkirService;
    }
    getTarif(rtId) {
        return this.parkirService.getTarifConfig(rtId);
    }
    updateTarif(rtId, body) {
        return this.parkirService.updateTarifConfig(rtId, body);
    }
    getLogs(rtId, status) {
        return this.parkirService.getLogsAndSummary(rtId, status);
    }
    catatMasuk(user, body) {
        return this.parkirService.catatMasuk(user.rtId, { id: user.id, name: user.phone }, body);
    }
    catatKeluar(rtId, id, body) {
        return this.parkirService.catatKeluar(rtId, id, body);
    }
    setorKeKas(user, body) {
        return this.parkirService.setorKeBukuKas(user.rtId, user.id, body?.catatan);
    }
};
exports.ParkirController = ParkirController;
__decorate([
    (0, common_1.Get)('tarif'),
    (0, swagger_1.ApiOperation)({ summary: 'Ambil pengaturan tarif parkir dinamis kawasan' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)('rtId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ParkirController.prototype, "getTarif", null);
__decorate([
    (0, common_1.Put)('tarif'),
    (0, swagger_1.ApiOperation)({ summary: 'Simpan pengaturan tarif parkir dinamis (Flat / Progresif)' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)('rtId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], ParkirController.prototype, "updateTarif", null);
__decorate([
    (0, common_1.Get)('logs'),
    (0, swagger_1.ApiOperation)({ summary: 'Ambil ringkasan & daftar log keluar-masuk parkir' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)('rtId')),
    __param(1, (0, common_1.Query)('status')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], ParkirController.prototype, "getLogs", null);
__decorate([
    (0, common_1.Post)('masuk'),
    (0, swagger_1.ApiOperation)({ summary: 'Catat kendaraan masuk area parkir' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], ParkirController.prototype, "catatMasuk", null);
__decorate([
    (0, common_1.Post)('keluar/:id'),
    (0, swagger_1.ApiOperation)({ summary: 'Catat kendaraan keluar dan hitung tarif otomatis' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)('rtId')),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", void 0)
], ParkirController.prototype, "catatKeluar", null);
__decorate([
    (0, common_1.Post)('setor-kas'),
    (0, swagger_1.ApiOperation)({ summary: 'Setor seluruh omzet parkir selesai ke Buku Kas pengelola' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], ParkirController.prototype, "setorKeKas", null);
exports.ParkirController = ParkirController = __decorate([
    (0, swagger_1.ApiTags)('Parkir Kawasan Ruko'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Controller)(['parkir', 'api/parkir']),
    __metadata("design:paramtypes", [parkir_service_1.ParkirService])
], ParkirController);
//# sourceMappingURL=parkir.controller.js.map