export interface ReportData {
  title: string;
  report: string;
  missingInfo: string[];
  bountyEstimate: string;
  duplicateConsideration: string;
  project?: string;
  scope?: string;
}
