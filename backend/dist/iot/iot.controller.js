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
exports.IotController = void 0;
const openapi = require("@nestjs/swagger");
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
const swagger_2 = require("@nestjs/swagger");
const config_1 = require("@nestjs/config");
const lectures_sol_service_1 = require("../lectures-sol/lectures-sol.service");
class DonneesIotDto {
}
__decorate([
    (0, swagger_2.ApiProperty)({ description: 'ID de la parcelle à laquelle est rattaché le capteur' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], DonneesIotDto.prototype, "parcelleId", void 0);
__decorate([
    (0, swagger_2.ApiProperty)({ description: 'ID Supabase de l\'agriculteur propriétaire' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], DonneesIotDto.prototype, "userId", void 0);
__decorate([
    (0, swagger_2.ApiProperty)({ description: 'ID unique du capteur ESP32' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], DonneesIotDto.prototype, "appareilId", void 0);
__decorate([
    (0, swagger_2.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], DonneesIotDto.prototype, "azoteN", void 0);
__decorate([
    (0, swagger_2.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], DonneesIotDto.prototype, "phosphoreP", void 0);
__decorate([
    (0, swagger_2.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], DonneesIotDto.prototype, "potassiumK", void 0);
__decorate([
    (0, swagger_2.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], DonneesIotDto.prototype, "ph", void 0);
__decorate([
    (0, swagger_2.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], DonneesIotDto.prototype, "humiditePct", void 0);
__decorate([
    (0, swagger_2.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], DonneesIotDto.prototype, "temperatureSol", void 0);
__decorate([
    (0, swagger_2.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], DonneesIotDto.prototype, "conductiviteEc", void 0);
let IotController = class IotController {
    constructor(lecturesSol, config) {
        this.lecturesSol = lecturesSol;
        this.config = config;
    }
    async recevoirDonnees(dto, deviceKey) {
        const clefAttendue = this.config.get('IOT_DEVICE_KEY');
        if (clefAttendue && deviceKey !== clefAttendue) {
            throw new common_1.UnauthorizedException('Clé capteur invalide');
        }
        const lecture = await this.lecturesSol.create(dto.userId, {
            parcelleId: dto.parcelleId,
            appareilId: dto.appareilId,
            source: 'capteur_iot',
            azoteN: dto.azoteN,
            phosphoreP: dto.phosphoreP,
            potassiumK: dto.potassiumK,
            ph: dto.ph,
            humiditePct: dto.humiditePct,
            temperatureSol: dto.temperatureSol,
            conductiviteEc: dto.conductiviteEc,
        });
        return { ok: true, lectureId: lecture.id };
    }
};
exports.IotController = IotController;
__decorate([
    (0, common_1.Post)('sync'),
    (0, swagger_1.ApiOperation)({ summary: 'Réception des données d\'un capteur ESP32/Arduino' }),
    (0, swagger_1.ApiHeader)({ name: 'x-device-key', description: 'Clé d\'authentification du capteur' }),
    openapi.ApiResponse({ status: 201 }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Headers)('x-device-key')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [DonneesIotDto, String]),
    __metadata("design:returntype", Promise)
], IotController.prototype, "recevoirDonnees", null);
exports.IotController = IotController = __decorate([
    (0, swagger_1.ApiTags)('IoT — Capteurs'),
    (0, common_1.Controller)('iot'),
    __metadata("design:paramtypes", [lectures_sol_service_1.LecturesSolService,
        config_1.ConfigService])
], IotController);
//# sourceMappingURL=iot.controller.js.map