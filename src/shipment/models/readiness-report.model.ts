export class ReadinessReport {
  shipmentSummary: {
    id: number;
    shipment_reference: string;
    exporter: string | null;
    importer: string | null;
    arrival_date: Date | null;
  };
  currentStatus: string | null;
  totalIssues: number;
  criticalBlockers: string[];
  warnings: string[];
  suggestedNextActions: string[];
  requiresHumanReview: boolean;
}
