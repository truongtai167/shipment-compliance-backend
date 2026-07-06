import { HsClassificationResult } from '../models/hs-classification-result.model';

/**
 * Abstraction for an external LLM provider (OpenAI, Anthropic, Safiri AI, etc.).
 * ClassifierService uses a mock implementation today; swap in a real client in production.
 */
export interface LlmClient {
  classifyHsCode(goodsDescription: string): Promise<HsClassificationResult>;
}

export const LLM_CLIENT = Symbol('LLM_CLIENT');
