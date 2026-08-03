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
exports.CreateLectureDto = void 0;
const openapi = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
const swagger_1 = require("@nestjs/swagger");
class CreateLectureDto {
    static _OPENAPI_METADATA_FACTORY() {
        return { parcelleId: { required: true, type: () => String }, azoteN: { required: false, type: () => Number, minimum: 0 }, phosphoreP: { required: false, type: () => Number, minimum: 0 }, potassiumK: { required: false, type: () => Number, minimum: 0 }, ph: { required: false, type: () => Number, minimum: 0, maximum: 14 }, humiditePct: { required: false, type: () => Number, minimum: 0, maximum: 100 }, temperatureSol: { required: false, type: () => Number }, conductiviteEc: { required: false, type: () => Number, minimum: 0 }, source: { required: false, type: () => String }, appareilId: { required: false, type: () => String }, notes: { required: false, type: () => String } };
    }
}
exports.CreateLectureDto = CreateLectureDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateLectureDto.prototype, "parcelleId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Azote en mg/kg', example: 45.2 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], CreateLectureDto.prototype, "azoteN", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Phosphore en mg/kg', example: 23.1 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], CreateLectureDto.prototype, "phosphoreP", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Potassium en mg/kg', example: 180.5 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], CreateLectureDto.prototype, "potassiumK", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'pH du sol (0-14)', example: 6.5 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.Max)(14),
    __metadata("design:type", Number)
], CreateLectureDto.prototype, "ph", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Humidité sol en %', example: 68 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.Max)(100),
    __metadata("design:type", Number)
], CreateLectureDto.prototype, "humiditePct", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Température sol en °C', example: 28.5 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], CreateLectureDto.prototype, "temperatureSol", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Conductivité en dS/m', example: 0.8 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], CreateLectureDto.prototype, "conductiviteEc", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ enum: ['manuel', 'capteur_iot', 'importé'], default: 'manuel' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(['manuel', 'capteur_iot', 'importé']),
    __metadata("design:type", String)
], CreateLectureDto.prototype, "source", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'ID du capteur ESP32/Arduino' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateLectureDto.prototype, "appareilId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateLectureDto.prototype, "notes", void 0);
//# sourceMappingURL=create-lecture.dto.js.map