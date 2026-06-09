import { Injectable } from '@nestjs/common';

@Injectable()
export class AiService {
  async processPrompt(prompt: string, provider: 'openai' | 'anthropic' | 'gemini' = 'gemini') {
    // This is an adapter pattern template as required by ADR/ESTRUCTURA_BASE.
    // Replace with real SDK calls.
    console.log(`Processing with ${provider}: ${prompt}`);
    return { response: `Respuesta simulada del modelo ${provider}`, status: 'success' };
  }
}
