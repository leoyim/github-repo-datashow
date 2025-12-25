
export interface GithubRepo {
  name: string;
  full_name: string;
  description: string;
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
  watchers_count: number;
  owner: {
    login: string;
    avatar_url: string;
    html_url: string;
  };
  html_url: string;
  language: string;
  created_at: string;
  updated_at: string;
  size: number;
}

export interface LanguageData {
  name: string;
  value: number;
  percentage: number;
  // Added index signature to satisfy Recharts ChartDataInput requirement where objects must be indexable by string
  [key: string]: any;
}

export interface Contributor {
  login: string;
  contributions: number;
  avatar_url: string;
  html_url: string;
}

// Added RepoAnalysis interface to resolve the import error in geminiService.ts
export interface RepoAnalysis {
  summary: string;
  complexityScore: number;
  keyFeatures: string[];
  estimatedLOC: number;
}
