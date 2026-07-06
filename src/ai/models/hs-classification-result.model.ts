export interface HsClassificationResult {
  suggested_hs_code: string;
  confidence: number;
  explanation: string;
  requires_human_review: boolean;
}
