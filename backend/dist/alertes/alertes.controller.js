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
exports.AlertesController = void 0;
const openapi = require("@nestjs/swagger");
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const supabase_guard_1 = require("../auth/supabase.guard");
const current_user_decorator_1 = require("../auth/decorators/current-user.decorator");
const alertes_service_1 = require("./alertes.service");
let AlertesController = class AlertesController {
    constructor(service) {
        this.service = service;
    }
    findAll(user) {
        return this.service.findAll(user.id);
    }
    async count(user) {
        const count = await this.service.countNonLues(user.id);
        return { count };
    }
    marquerLue(id, user) {
        return this.service.marquerLue(id, user.id);
    }
    marquerToutesLues(user) {
        return this.service.marquerToutesLues(user.id);
    }
};
exports.AlertesController = AlertesController;
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'Mes alertes (20 dernières)' }),
    openapi.ApiResponse({ status: 200 }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], AlertesController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('count'),
    (0, swagger_1.ApiOperation)({ summary: 'Nombre d\'alertes non lues' }),
    openapi.ApiResponse({ status: 200 }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AlertesController.prototype, "count", null);
__decorate([
    (0, common_1.Patch)(':id/lue'),
    (0, swagger_1.ApiOperation)({ summary: 'Marquer une alerte comme lue' }),
    openapi.ApiResponse({ status: 200, type: Object }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], AlertesController.prototype, "marquerLue", null);
__decorate([
    (0, common_1.Patch)('tout-lire'),
    (0, swagger_1.ApiOperation)({ summary: 'Marquer toutes les alertes comme lues' }),
    openapi.ApiResponse({ status: 200, type: Object }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], AlertesController.prototype, "marquerToutesLues", null);
exports.AlertesController = AlertesController = __decorate([
    (0, swagger_1.ApiTags)('Alertes'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(supabase_guard_1.SupabaseGuard),
    (0, common_1.Controller)('alertes'),
    __metadata("design:paramtypes", [alertes_service_1.AlertesService])
], AlertesController);
//# sourceMappingURL=alertes.controller.js.map