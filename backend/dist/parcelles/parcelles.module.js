"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ParcellesModule = void 0;
const common_1 = require("@nestjs/common");
const auth_module_1 = require("../auth/auth.module");
const parcelles_controller_1 = require("./parcelles.controller");
const parcelles_service_1 = require("./parcelles.service");
let ParcellesModule = class ParcellesModule {
};
exports.ParcellesModule = ParcellesModule;
exports.ParcellesModule = ParcellesModule = __decorate([
    (0, common_1.Module)({
        imports: [auth_module_1.AuthModule],
        controllers: [parcelles_controller_1.ParcellesController],
        providers: [parcelles_service_1.ParcellesService],
        exports: [parcelles_service_1.ParcellesService],
    })
], ParcellesModule);
//# sourceMappingURL=parcelles.module.js.map