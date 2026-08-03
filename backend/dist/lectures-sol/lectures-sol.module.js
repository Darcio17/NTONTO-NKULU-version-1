"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LecturesSolModule = void 0;
const common_1 = require("@nestjs/common");
const auth_module_1 = require("../auth/auth.module");
const ia_module_1 = require("../ia/ia.module");
const lectures_sol_controller_1 = require("./lectures-sol.controller");
const lectures_sol_service_1 = require("./lectures-sol.service");
let LecturesSolModule = class LecturesSolModule {
};
exports.LecturesSolModule = LecturesSolModule;
exports.LecturesSolModule = LecturesSolModule = __decorate([
    (0, common_1.Module)({
        imports: [auth_module_1.AuthModule, ia_module_1.IaModule],
        controllers: [lectures_sol_controller_1.LecturesSolController],
        providers: [lectures_sol_service_1.LecturesSolService],
        exports: [lectures_sol_service_1.LecturesSolService],
    })
], LecturesSolModule);
//# sourceMappingURL=lectures-sol.module.js.map