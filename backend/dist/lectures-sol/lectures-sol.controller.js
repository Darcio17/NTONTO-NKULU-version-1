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
exports.LecturesSolController = void 0;
const openapi = require("@nestjs/swagger");
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const supabase_guard_1 = require("../auth/supabase.guard");
const current_user_decorator_1 = require("../auth/decorators/current-user.decorator");
const lectures_sol_service_1 = require("./lectures-sol.service");
const create_lecture_dto_1 = require("./dto/create-lecture.dto");
let LecturesSolController = class LecturesSolController {
    constructor(service) {
        this.service = service;
    }
    findByParcelle(parcelleId, user) {
        return this.service.findByParcelle(parcelleId, user.id);
    }
    findDerniere(parcelleId, user) {
        return this.service.findDerniere(parcelleId, user.id);
    }
    create(dto, user) {
        return this.service.create(user.id, dto);
    }
};
exports.LecturesSolController = LecturesSolController;
__decorate([
    (0, common_1.Get)('parcelle/:parcelleId'),
    (0, swagger_1.ApiOperation)({ summary: 'Historique des lectures d\'une parcelle' }),
    openapi.ApiResponse({ status: 200 }),
    __param(0, (0, common_1.Param)('parcelleId')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], LecturesSolController.prototype, "findByParcelle", null);
__decorate([
    (0, common_1.Get)('parcelle/:parcelleId/derniere'),
    (0, swagger_1.ApiOperation)({ summary: 'Dernière lecture d\'une parcelle' }),
    openapi.ApiResponse({ status: 200, type: Object }),
    __param(0, (0, common_1.Param)('parcelleId')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], LecturesSolController.prototype, "findDerniere", null);
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiOperation)({ summary: 'Enregistrer une lecture sol (analyse IA automatique)' }),
    openapi.ApiResponse({ status: 201 }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_lecture_dto_1.CreateLectureDto, Object]),
    __metadata("design:returntype", void 0)
], LecturesSolController.prototype, "create", null);
exports.LecturesSolController = LecturesSolController = __decorate([
    (0, swagger_1.ApiTags)('Lectures Sol'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(supabase_guard_1.SupabaseGuard),
    (0, common_1.Controller)('lectures-sol'),
    __metadata("design:paramtypes", [lectures_sol_service_1.LecturesSolService])
], LecturesSolController);
//# sourceMappingURL=lectures-sol.controller.js.map