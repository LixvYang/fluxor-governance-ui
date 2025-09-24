// types/index.ts

export interface User {
  mixin_id: string;
  identity_number: string;
  name: string;
  avatar: string;
}

export interface Pagination {
  page: number;
  page_size: number;
  total: number;
  total_pages: number;
}

export interface SocialMeta {
  github_url?: string;
  twitter_url?: string;
  telegram_url?: string;
  discord_url?: string;
}

export interface Organization {
  organization_id: string;
  name: string;
  description: string;
  avatar: string;
  creator: User;
  proposal_count: number;
  active_proposal_count: number;
  total_vote_count: number;
  finished_proposal_count: number;
  created_at: string;
  social_meta?: SocialMeta;
}

export interface ProposalOption {
  id: number;
  name: string;
  description?: string;
}

export interface VoteDetail extends Vote {
  voter?: User;
  proposal: Partial<Proposal>;
  organization: Partial<Organization>;
}

export interface VoteStat {
  option_id: number;
  vote_count: number;
  vote_percent: string;
  total_quorum: string;
}

export interface UserVote {
  option_id: number;
  comment: string;
  anonymous: boolean;
  created_at: string;
}

export interface Proposal {
  proposal_id: string;
  title: string;
  description: string;
  url?: string;
  creator: User;
  proposal_options: ProposalOption[];
  organization: Organization;
  vote_count: number;
  status: 'active' | 'upcoming' | 'finished';
  vote_start_at: string;
  vote_end_at: string;
  vote_stats: Record<string, VoteStat>;
  user_vote?: UserVote;
}

export interface Vote {
  proposal_id: string;
  mixin_id: string;
  voter: User;
  proposal_option: {
    id: number;
    name: string;
  };
  comment: string;
  anonymous: boolean;
  quorum: string;
  created_at: string;
  proposal: {
    title: string;
    status: 'active' | 'upcoming' | 'finished';
    creator: User;
  };
  organization: {
    name: string;
    avatar: string;
    creator: User;
  };
}

export interface GlobalStats {
  total_organizations: number;
  total_proposals: number;
  active_proposals: number;
  finished_proposals: number;
  total_votes: number;
  total_participants: number;
  last_24h_votes: number;
  last_7d_proposals: number;
}

// API Response Wrappers
export interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
}

export interface PaginatedResponse<T> {
  organizations?: T[];
  proposals?: T[];
  votes?: T[];
  pagination: Pagination;
}
