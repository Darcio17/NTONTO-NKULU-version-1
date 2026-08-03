"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const prisma_module_1 = require("./prisma/prisma.module");
const auth_module_1 = require("./auth/auth.module");
const parcelles_module_1 = require("./parcelles/parcelles.module");
const lectures_sol_module_1 = require("./lectures-sol/lectures-sol.module");
const diagnostics_module_1 = require("./diagnostics/diagnostics.module");
const irrigation_module_1 = require("./irrigation/irrigation.module");
const alertes_module_1 = require("./alertes/alertes.module");
const ia_module_1 = require("./ia/ia.module");
const iot_module_1 = require("./iot/iot.module");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({ isGlobal: true }),
            prisma_module_1.PrismaModule,
            auth_module_1.AuthModule,
            parcelles_module_1.ParcellesModule,
            lectures_sol_module_1.LecturesSolModule,
            diagnostics_module_1.DiagnosticsModule,
            irrigation_module_1.IrrigationModule,
            alertes_module_1.AlertesModule,
            ia_module_1.IaModule,
            iot_module_1.IotModule,
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map