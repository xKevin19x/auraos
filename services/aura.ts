// AURA AI service placeholder — Phase 2 will connect to AI Gateway

interface AuraResponse {
  message: string;
  suggestions?: string[];
}

class AuraService {
  async sendMessage(content: string): Promise<AuraResponse> {
    // Placeholder — will integrate with AI Gateway
    await new Promise((resolve) => setTimeout(resolve, 1000));
    return {
      message: "Je suis AURA, votre assistant IA. Cette fonctionnalité sera disponible dans la prochaine version.",
      suggestions: ['Voir les rapports', 'Gérer les agents', 'Analyser les KPIs'],
    };
  }

  async analyzeKPIs(): Promise<AuraResponse> {
    await new Promise((resolve) => setTimeout(resolve, 800));
    return {
      message: "Analyse en cours...",
    };
  }
}

export const auraService = new AuraService();
