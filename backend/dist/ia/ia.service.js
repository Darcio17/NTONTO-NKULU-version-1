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
var IaService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.IaService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
let IaService = IaService_1 = class IaService {
    constructor(config) {
        this.config = config;
        this.logger = new common_1.Logger(IaService_1.name);
        this.iaUrl = this.config.get('IA_SERVICE_URL') ?? 'http://localhost:8000';
    }
    async analyserFertilite(donnees) {
        try {
            const res = await fetch(`${this.iaUrl}/predict/fertilite`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(donnees),
                signal: AbortSignal.timeout(10_000),
            });
            if (res.ok)
                return res.json();
        }
        catch {
            this.logger.warn('Microservice IA indisponible — calcul local activé');
        }
        return this.calculerFertiliteLocal(donnees);
    }
    async detecterMaladie(imageBase64, culture) {
        try {
            const res = await fetch(`${this.iaUrl}/predict/maladie`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ image: imageBase64, culture }),
                signal: AbortSignal.timeout(30_000),
            });
            if (res.ok)
                return res.json();
        }
        catch {
            this.logger.warn('Microservice IA indisponible — analyse non disponible');
        }
        return {
            confiance: 0,
            gravite: 'sain',
            traitement: 'Microservice IA non disponible — analyse manuelle recommandée',
        };
    }
    async recommanderIrrigation(donnees) {
        try {
            const res = await fetch(`${this.iaUrl}/predict/irrigation`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(donnees),
                signal: AbortSignal.timeout(10_000),
            });
            if (res.ok)
                return res.json();
        }
        catch {
            this.logger.warn('Microservice IA indisponible — recommandation locale');
        }
        return this.recommanderIrrigationLocal(donnees);
    }
    async uploaderImage(imageBase64, userId) {
        const supabaseUrl = this.config.get('SUPABASE_URL');
        const serviceKey = this.config.get('SUPABASE_SERVICE_ROLE_KEY');
        if (!supabaseUrl || !serviceKey)
            return '';
        const buffer = Buffer.from(imageBase64, 'base64');
        const filename = `${userId}/${Date.now()}.jpg`;
        const res = await fetch(`${supabaseUrl}/storage/v1/object/diagnostics/${filename}`, {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${serviceKey}`,
                'Content-Type': 'image/jpeg',
            },
            body: buffer,
        });
        if (!res.ok) {
            this.logger.error('Upload image échoué');
            return '';
        }
        return `${supabaseUrl}/storage/v1/object/public/diagnostics/${filename}`;
    }
    calculerFertiliteLocal(d) {
        let score = 50;
        if (d.azoteN !== undefined)
            score += d.azoteN >= 40 ? 10 : d.azoteN >= 20 ? 5 : -10;
        if (d.phosphoreP !== undefined)
            score += d.phosphoreP >= 20 ? 10 : d.phosphoreP >= 10 ? 5 : -8;
        if (d.potassiumK !== undefined)
            score += d.potassiumK >= 150 ? 10 : d.potassiumK >= 80 ? 5 : -8;
        if (d.ph !== undefined) {
            if (d.ph >= 5.5 && d.ph <= 7.0)
                score += 10;
            else if (d.ph < 4.5 || d.ph > 8.0)
                score -= 15;
            else
                score -= 5;
        }
        if (d.humiditePct !== undefined) {
            if (d.humiditePct >= 40 && d.humiditePct <= 80)
                score += 5;
            else
                score -= 5;
        }
        score = Math.max(0, Math.min(100, score));
        const classification = score >= 65 ? 'fertile' : score >= 35 ? 'moyen' : 'pauvre';
        const tableauEngrais = {
            pauvre: { engrais: 'NPK 15-15-15', dosage: '300 kg/ha' },
            moyen: { engrais: 'Urée 46%', dosage: '150 kg/ha' },
            fertile: { engrais: 'Compost organique', dosage: '3 t/ha' },
        };
        const culturesTropicales = {
            fertile: ['Manioc', 'Maïs', 'Plantain', 'Igname', 'Tomate'],
            moyen: ['Manioc', 'Arachide', 'Soja', 'Patate douce'],
            pauvre: ['Manioc', 'Arachide', 'Mil'],
        };
        return {
            score,
            classification,
            culturesRecommandees: culturesTropicales[classification],
            engraisRecommande: tableauEngrais[classification].engrais,
            dosageEngrais: tableauEngrais[classification].dosage,
        };
    }
    recommanderIrrigationLocal(d) {
        const hum = d.humiditePct ?? 50;
        const temp = d.temperatureAir ?? 28;
        const urgence = Math.max(0, Math.min(100, (60 - hum) * 2 + (temp - 25) * 2));
        const baseVolume = {
            'Argileux': 15, 'Limoneux': 20, 'Sableux': 30,
        };
        const volumeLitres = (baseVolume[d.typeSol ?? ''] ?? 20) * (1 + urgence / 100);
        const prochainDate = new Date();
        prochainDate.setHours(prochainDate.getHours() + (urgence > 70 ? 12 : urgence > 40 ? 24 : 48));
        return { volumeLitres: Math.round(volumeLitres), urgence, prochainDate };
    }
};
exports.IaService = IaService;
exports.IaService = IaService = IaService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], IaService);
//# sourceMappingURL=ia.service.js.map