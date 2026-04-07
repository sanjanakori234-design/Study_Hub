import placementStats from "@/data/placement-stats.json";

export type Domain = "Sci&Tech" | "Comm&Mgmt" | "Others";

const TOPIC_DOMAIN_MAP: Record<string, Domain> = {
  "dbms": "Sci&Tech",
  "database": "Sci&Tech",
  "sql": "Sci&Tech",
  "operating systems": "Sci&Tech",
  "data structures": "Sci&Tech",
  "algorithms": "Sci&Tech",
  "networking": "Sci&Tech",
  "oops": "Sci&Tech",
  "object oriented": "Sci&Tech",
  "programming": "Sci&Tech",
  "software": "Sci&Tech",
  "computer": "Sci&Tech",
  "machine learning": "Sci&Tech",
  "artificial intelligence": "Sci&Tech",
  "python": "Sci&Tech",
  "java": "Sci&Tech",
  "javascript": "Sci&Tech",
  "web": "Sci&Tech",
  "cloud": "Sci&Tech",
  "cybersecurity": "Sci&Tech",
  "marketing": "Comm&Mgmt",
  "finance": "Comm&Mgmt",
  "management": "Comm&Mgmt",
  "economics": "Comm&Mgmt",
  "accounting": "Comm&Mgmt",
  "hr": "Comm&Mgmt",
  "human resource": "Comm&Mgmt",
  "business": "Comm&Mgmt",
  "mba": "Comm&Mgmt",
};

export function getDomainForTopic(topic: string): Domain {
  const key = topic.toLowerCase();
  for (const [k, v] of Object.entries(TOPIC_DOMAIN_MAP)) {
    if (key.includes(k)) return v;
  }
  return "Sci&Tech"; // default for CS students
}

export interface DomainStats {
  domain: Domain;
  rate: string;
  avgDegreeP: string;
  avgSalary: string;
  workexWithRate: string;
  workexWithoutRate: string;
  total: number;
  placed: number;
}

export function getStatsForDomain(domain: Domain): DomainStats {
  const s = placementStats as {
    byDegree: Record<string, { total: number; placed: number; rate: string; avgDegreeP: string; avgSalary: string }>;
    workexStats: { withWorkex: string; withoutWorkex: string };
  };
  const d = s.byDegree[domain] ?? s.byDegree["Sci&Tech"];
  return {
    domain,
    rate: d.rate,
    avgDegreeP: d.avgDegreeP,
    avgSalary: d.avgSalary,
    workexWithRate: s.workexStats.withWorkex,
    workexWithoutRate: s.workexStats.withoutWorkex,
    total: d.total,
    placed: d.placed,
  };
}
