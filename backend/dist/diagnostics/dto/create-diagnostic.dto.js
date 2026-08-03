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
exports.CreateDiagnosticDto = void 0;
const openapi = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
const swagger_1 = require("@nestjs/swagger");
class CreateDiagnosticDto {
    static _OPENAPI_METADATA_FACTORY() {
        return { parcelleId: { required: true, type: () => String }, imageBase64: { required: true, type: () => String }, cultureConcernee: { required: false, type: () => String }, partiePlante: { required: false, type: () => String }, notes: { required: false, type: () => String } };
    }
}
exports.CreateDiagnosticDto = CreateDiagnosticDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateDiagnosticDto.prototype, "parcelleId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Image en base64 (JPEG/PNG)' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateDiagnosticDto.prototype, "imageBase64", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'Manioc' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateDiagnosticDto.prototype, "cultureConcernee", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'Feuille' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateDiagnosticDto.prototype, "partiePlante", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateDiagnosticDto.prototype, "notes", void 0);
//# sourceMappingURL=create-diagnostic.dto.js.map