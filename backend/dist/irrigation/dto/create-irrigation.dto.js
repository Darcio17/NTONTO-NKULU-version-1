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
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateIrrigationDto = void 0;
const openapi = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
const swagger_1 = require("@nestjs/swagger");
class CreateIrrigationDto {
    static _OPENAPI_METADATA_FACTORY() {
        return { parcelleId: { required: true, type: () => String }, humiditeAvantPct: { required: false, type: () => Number, minimum: 0, maximum: 100 }, humiditeApresPct: { required: false, type: () => Number, minimum: 0, maximum: 100 }, volumeEauLitres: { required: false, type: () => Number, minimum: 0 }, dureeMinutes: { required: false, type: () => Number, minimum: 0 }, temperatureAir: { required: false, type: () => Number }, typeSol: { required: false, type: () => String }, methodeArrosage: { required: false, type: () => String }, commandeIot: { required: false, type: () => Boolean }, notes: { required: false, type: () => String } };
    }
}
exports.CreateIrrigationDto = CreateIrrigationDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateIrrigationDto.prototype, "parcelleId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 42 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.Max)(100),
    __metadata("design:type", Number)
], CreateIrrigationDto.prototype, "humiditeAvantPct", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 75 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.Max)(100),
    __metadata("design:type", Number)
], CreateIrrigationDto.prototype, "humiditeApresPct", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 120 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], CreateIrrigationDto.prototype, "volumeEauLitres", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 30 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], CreateIrrigationDto.prototype, "dureeMinutes", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 28.5 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], CreateIrrigationDto.prototype, "temperatureAir", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'Argileux' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateIrrigationDto.prototype, "typeSol", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ enum: ['goutte-à-goutte', 'aspersion', 'manuel'] }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(['goutte-à-goutte', 'aspersion', 'manuel']),
    __metadata("design:type", String)
], CreateIrrigationDto.prototype, "methodeArrosage", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ default: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], CreateIrrigationDto.prototype, "commandeIot", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateIrrigationDto.prototype, "notes", void 0);
//# sourceMappingURL=create-irrigation.dto.js.map