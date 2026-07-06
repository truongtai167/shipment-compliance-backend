import { ClassifierService } from './classifier.service';

describe('ClassifierService', () => {
  let service: ClassifierService;

  beforeEach(() => {
    service = new ClassifierService();
  });

  it('returns low-confidence fallback when description is empty', async () => {
    const result = await service.classifyHsCode('   ');

    expect(result.confidence).toBe(0);
    expect(result.requires_human_review).toBe(true);
  });

  it('classifies electronic goods with high confidence', async () => {
    const result = await service.classifyHsCode(
      'High-grade Microprocessors and Circuit Boards',
    );

    expect(result.suggested_hs_code).toBe('8542.31.00');
    expect(result.confidence).toBeGreaterThanOrEqual(90);
    expect(result.requires_human_review).toBe(false);
  });

  it('flags wood products for human review', async () => {
    const result = await service.classifyHsCode('Handcrafted Oak Flooring Planks');

    expect(result.suggested_hs_code).toBe('4407.91.90');
    expect(result.requires_human_review).toBe(true);
  });
});
