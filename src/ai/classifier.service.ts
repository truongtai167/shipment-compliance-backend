import { Injectable } from '@nestjs/common';
import { HsClassificationResult } from './models/hs-classification-result.model';

/**
 * NLP/AI classification layer for logistics document processing.
 *
 * Simulates an LLM-based HS Code classifier. The keyword-matching logic below
 * stands in for a real prompt → LLM → structured JSON response pipeline.
 * ShipmentService delegates here so the domain layer stays free of AI concerns.
 */
@Injectable()
export class ClassifierService {
  async classifyHsCode(goodsDescription: string): Promise<HsClassificationResult> {
    const normalized = goodsDescription.trim();

    if (!normalized) {
      return this.buildResult({
        suggested_hs_code: '0000.00.00',
        confidence: 0,
        explanation:
          'No goods description was provided. Unable to determine HS Code classification.',
        requires_human_review: true,
      });
    }

    return this.mockLlmClassify(normalized);
  }

  /**
   * Mock LLM inference — replace with a real LlmClient call in production.
   *
   * Example production flow:
   *   const prompt = buildHsClassificationPrompt(goodsDescription);
   *   const raw = await this.llmClient.complete(prompt);
   *   return parseHsClassificationResponse(raw);
   */
  private mockLlmClassify(goodsDescription: string): HsClassificationResult {
    const desc = goodsDescription.toLowerCase();
    const matches = (words: string[]) => words.some((w) => desc.includes(w));

    if (
      matches([
        'microprocessor',
        'electronic',
        'circuit',
        'chip',
        'processor',
        'semiconductor',
        'board',
        'cpu',
      ])
    ) {
      return this.buildResult({
        suggested_hs_code: '8542.31.00',
        confidence: 95,
        explanation:
          'Matched keywords relating to electronic integrated circuits and processors under Chapter 85.',
        requires_human_review: false,
      });
    }

    if (
      matches(['wood', 'lumber', 'oak', 'timber', 'plank', 'pallet', 'crate', 'furniture'])
    ) {
      return this.buildResult({
        suggested_hs_code: '4407.91.90',
        confidence: 88,
        explanation:
          'Matched wood or timber related products classified under Chapter 44 (Wood and articles of wood). Special agricultural/quarantine checks may apply.',
        requires_human_review: true,
      });
    }

    if (matches(['battery', 'lithium', 'power cell', 'accumulator'])) {
      return this.buildResult({
        suggested_hs_code: '8507.60.00',
        confidence: 92,
        explanation:
          'Classified under Section 8507 for electric accumulators, specifically lithium-ion batteries.',
        requires_human_review: false,
      });
    }

    if (
      matches([
        'cotton',
        'yarn',
        'cotton bale',
        'garment',
        'clothing',
        'apparel',
        'fabric',
        'textile',
      ])
    ) {
      return this.buildResult({
        suggested_hs_code: '5201.00.00',
        confidence: 85,
        explanation:
          'Matched raw cotton or textile materials classified under Chapter 52 (Cotton). Origin verification checks recommended.',
        requires_human_review: true,
      });
    }

    if (
      matches(['chemical', 'acid', 'solvent', 'pharmaceutical', 'drug', 'medicine', 'vaccine'])
    ) {
      return this.buildResult({
        suggested_hs_code: '3004.90.99',
        confidence: 75,
        explanation:
          'Matched chemical or pharmaceutical substances under Chapter 30. Ingredient composition review required.',
        requires_human_review: true,
      });
    }

    return this.buildResult({
      suggested_hs_code: '9999.99.99',
      confidence: 35,
      explanation:
        'General cargo fallback classification. Description did not match any standard high-confidence category.',
      requires_human_review: true,
    });
  }

  private buildResult(result: HsClassificationResult): HsClassificationResult {
    return { ...result };
  }
}
