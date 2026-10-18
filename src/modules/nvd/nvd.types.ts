export interface NvdQuery {
  startIndex?: number;
  resultsPerPage?: number;
  lastModStartDate?: string;
  lastModEndDate?: string;
  pubStartDate?: string;
  pubEndDate?: string;
}

export interface NvdPage {
  resultsPerPage: number;
  startIndex: number;
  totalResults: number;
  vulnerabilities?: NvdVulnerability[];
}

export interface NvdVulnerability {
  cve: NvdCve;
}

export interface NvdCve {
  id: string;
  published?: string;
  lastModified?: string;
  descriptions?: NvdLangValue[];
  metrics?: NvdMetrics;
  weaknesses?: NvdWeakness[];
  references?: NvdReference[];
  configurations?: NvdConfiguration[];
}

export interface NvdLangValue {
  lang?: string;
  value: string;
}

export interface NvdMetrics {
  cvssMetricV31?: NvdCvssMetric[];
  cvssMetricV30?: NvdCvssMetric[];
  cvssMetricV2?: NvdCvssMetric[];
}

export interface NvdCvssMetric {
  cvssData: NvdCvssData;
}

export interface NvdCvssData {
  vectorString?: string;
  baseScore?: number;
  baseSeverity?: string;
}

export interface NvdWeakness {
  description: NvdLangValue[];
}

export interface NvdReference {
  url?: string;
  source?: string;
  tags?: string[];
}

export interface NvdConfiguration {
  nodes?: NvdNode[];
}

export interface NvdNode {
  cpeMatch?: NvdCpeMatch[];
}

export interface NvdCpeMatch {
  vulnerable: boolean;
  criteria: string;
  versionStartIncluding?: string;
  versionStartExcluding?: string;
  versionEndIncluding?: string;
  versionEndExcluding?: string;
}