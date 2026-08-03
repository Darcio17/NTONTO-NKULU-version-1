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
exports.LecturesSolService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const ia_service_1 = require("../ia/ia.service");
let LecturesSolService = class LecturesSolService {
    constructor(prisma, ia) {
        this.prisma = prisma;
        this.ia = ia;
    }
    async findByParcelle(parcelleId, userId) {
        return this.prisma.lectureSol.findMany({
            where: { parcelleId, userId },
            orderBy: { createdAt: 'desc' },
            take: 20,
        });
    }
    async findDerniere(parcelleId, userId) {
        return this.prisma.lectureSol.findFirst({
            where: { parcelleId, userId },
            orderBy: { createdAt: 'desc' },
        });
    }
    async create(userId, dto) {
        const analyse = await this.ia.analyserFertilite({
            azoteN: dto.azoteN,
            phosphoreP: dto.phosphoreP,
            potassiumK: dto.potassiumK,
            ph: dto.ph,
            humiditePct: dto.humiditePct,
            temperatureSol: dto.temperatureSol,
            conductiviteEc: dto.conductiviteEc,
        });
        const lecture = await this.prisma.lectureSol.create({
            data: {
                ...dto,
                userId,
                source: dto.source ?? 'manuel',
                syncStatus: 'synced',
                scoreFertilite: analyse.score,
                classification: analyse.classification,
                culturesRecommandees: analyse.culturesRecommandees,
                engraisRecommande: analyse.engraisRecommande,
                dosageEngrais: analyse.dosageEngrais,
            },
        });
        if (analyse.classification === 'pauvre' || (dto.ph && dto.ph < 5.0)) {
            await this.prisma.alerte.create({
                data: {
                    userId,
                    parcelleId: dto.parcelleId,
                    typeAlerte: analyse.classification === 'pauvre' ? 'fertilite_faible' : 'sol_acide',
                    titre: analyse.classification === 'pauvre'
                        ? 'Fertilité faible détectée'
                        : `pH acide critique (${dto.ph})`,
                    message: analyse.classification === 'pauvre'
                        ? `Score NPK : ${analyse.score}% — ${analyse.engraisRecommande ?? 'Apport urgent recommandé'}`
                        : `pH ${dto.ph} — Chaulage recommandé (2 t/ha)`,
                    niveau: 'warning',
                },
            });
        }
        return lecture;
    }
};
exports.LecturesSolService = LecturesSolService;
exports.LecturesSolService = LecturesSolService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        ia_service_1.IaService])
], LecturesSolService);
//# sourceMappingURL=lectures-sol.service.js.map