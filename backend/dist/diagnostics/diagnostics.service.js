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
exports.DiagnosticsService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const prisma_service_1 = require("../prisma/prisma.service");
const ia_service_1 = require("../ia/ia.service");
let DiagnosticsService = class DiagnosticsService {
    constructor(prisma, ia, config) {
        this.prisma = prisma;
        this.ia = ia;
        this.config = config;
    }
    async findByParcelle(parcelleId, userId) {
        return this.prisma.diagnosticPlante.findMany({
            where: { parcelleId, userId },
            orderBy: { createdAt: 'desc' },
            take: 10,
        });
    }
    async create(userId, dto) {
        const imageUrl = await this.ia.uploaderImage(dto.imageBase64, userId);
        const detection = await this.ia.detecterMaladie(dto.imageBase64, dto.cultureConcernee);
        const diagnostic = await this.prisma.diagnosticPlante.create({
            data: {
                parcelleId: dto.parcelleId,
                userId,
                imageUrl,
                partiePlante: dto.partiePlante,
                cultureConcernee: dto.cultureConcernee,
                notes: dto.notes,
                sourceAnalyse: 'cloud',
                syncStatus: 'synced',
                maladieDetectee: detection.maladie,
                maladieNomLocal: detection.maladieNomLocal,
                scoreConfiance: detection.confiance,
                niveauGravite: detection.gravite,
                traitementRecommande: detection.traitement,
            },
        });
        if (detection.maladie && detection.gravite !== 'sain' && detection.confiance > 60) {
            await this.prisma.alerte.create({
                data: {
                    userId,
                    parcelleId: dto.parcelleId,
                    typeAlerte: 'maladie_detectee',
                    titre: `${detection.maladie} détecté${detection.gravite === 'critique' ? ' — URGENT' : ''}`,
                    message: `Confiance : ${detection.confiance}% · ${detection.traitement ?? 'Consulter un agronome'}`,
                    niveau: detection.gravite === 'critique' ? 'critical' : 'warning',
                },
            });
        }
        return diagnostic;
    }
};
exports.DiagnosticsService = DiagnosticsService;
exports.DiagnosticsService = DiagnosticsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        ia_service_1.IaService,
        config_1.ConfigService])
], DiagnosticsService);
//# sourceMappingURL=diagnostics.service.js.map