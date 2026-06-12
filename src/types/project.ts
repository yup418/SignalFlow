export type VipType = 'free' | 'pro' | 'vip';

export type ProjectCategory =
  | 'AI工具'
  | '副业'
  | '内容创业'
  | '独立开发'
  | '电商';

export interface ProjectScore {
  demand: number;
  competition: number;
  startup_cost: number;
  payback_period: number;
  tech_threshold: number;
  overall: number;
}

export interface ProjectMarket {
  demand: string;
  target_users: string[];
  pain_points: string[];
}

export interface ProjectCompetition {
  level: string;
  players: string[];
  gap: string;
  advantage: string;
}

export interface ProjectBusiness {
  model: string;
  how_to_charge: string;
  closing_method: string;
}

export interface ProjectPricing {
  free: string;
  basic: string;
  pro: string;
  enterprise: string;
}

export interface ProjectAcquisition {
  channels: string[];
  first_customer: string;
}

export interface ProjectRoadmap {
  day_1_3: string;
  day_7: string;
  day_30: string;
  day_90: string;
}

export interface ProjectRisk {
  biggest_risk: string;
  biggest_opportunity: string;
  entry_difficulty: string;
}

export interface ProjectAnalysis {
  overview: string;
  market: ProjectMarket;
  competition: ProjectCompetition;
  business: ProjectBusiness;
  pricing: ProjectPricing;
  acquisition: ProjectAcquisition;
  roadmap: ProjectRoadmap;
  risk: ProjectRisk;
  score: ProjectScore;
}

export interface Project {
  id: string;
  name: string;
  category: string | null;
  description: string | null;
  tags: string[];
  view_count: number;
  likes_count: number;
  analysis_result: ProjectAnalysis | null;
  content_markdown: string | null;
  score_overall: string | null;
  source_platform: string | null;
  is_featured: boolean;
  created_at: string;
}

export interface Analysis {
  id: string;
  project_id: string;
  user_id: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  result: ProjectAnalysis | null;
  error_msg: string | null;
  tokens_used: number;
  created_at: string;
}

export interface Profile {
  id: string;
  email: string | null;
  nickname: string | null;
  avatar_url: string | null;
  vip_type: VipType;
  daily_count: number;
  last_reset_at: string;
}
