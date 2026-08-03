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
exports.IrrigationService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const ia_service_1 = require("../ia/ia.service");
let IrrigationService = class IrrigationService {
    constructor(prisma, ia) {
        this.prisma = prisma;
        this.ia = ia;
    }
    async findByParcelle(parcelleId, userId) {
        return this.prisma.sessionIrrigation.findMany({
            where: { parcelleId, userId },
            orderBy: { dateIrrigation: 'desc' },
            take: 15,
        });
    }
    async create(userId, dto) {
        const reco = await this.ia.recommanderIrrigation({
            humiditePct: dto.humiditeAvantPct,
            temperatureAir: dto.temperatureAir,
            typeSol: dto.typeSol,
        });
        const session = await this.prisma.sessionIrrigation.create({
            data: {
                ...dto,
                userId,
                commandeIot: dto.commandeIot ?? false,
                statut: 'terminé',
                syncStatus: 'synced',
                recommandationVolumeLitres: reco.volumeLitres,
                scoreUrgence: reco.urgence,
                recommandationProchainDate: reco.prochainDate,
            },
        });
        if (reco.urgence > 80) {
            await this.prisma.alerte.create({
                data: {
                    userId,
                    parcelleId: dto.parcelleId,
                    typeAlerte: 'irrigation_urgente',
                    titre: 'Irrigation urgente requise',
                    message: `Humidité ${dto.humiditeAvantPct ?? '?'}% — Score urgence ${reco.urgence}/100`,
                    niveau: 'critical',
                },
            });
        }
        return session;
    }
};
exports.IrrigationService = IrrigationService;
exports.IrrigationService = IrrigationService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        ia_service_1.IaService])
], IrrigationService);
//# sourceMappingURL=irrigation.service.js.map