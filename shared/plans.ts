// Single source of truth for plans, used by the website and the API.
export interface Plan {
  title: string;
  price: number; // GBP, one-time
  description: string;
  features: string[];
  popular?: boolean;
}

export const PLANS: Plan[] = [
  {
    title: 'Foundation',
    price: 249,
    description: 'Three considered introductions over three months.',
    features: ['Personal consultation', '3 hand-picked introductions', '3 months of support', 'Guidance before each family meeting'],
  },
  {
    title: 'Comprehensive',
    price: 399,
    description: 'Six introductions over six months, with guidance after each family meeting.',
    features: ['Everything in Foundation', '6 hand-picked introductions', '6 months of support', 'Feedback after each meeting'],
    popular: true,
  },
  {
    title: 'Private Client',
    price: 799,
    description: 'A dedicated matchmaker for twelve months, working directly with your family.',
    features: ['Everything in Comprehensive', 'Your own dedicated matchmaker', 'Introductions for 12 months', 'Direct coordination with your family'],
  },
];

// Consultation times offered each day (UK time).
export const CONSULTATION_TIMES = ['10:00', '11:30', '14:00', '15:30', '17:00'];

export const FAMILY_OPTIONS = ['parents', 'wali', 'self'] as const;
export type FamilyInvolvement = (typeof FAMILY_OPTIONS)[number];
export const FAMILY_LABELS: Record<FamilyInvolvement, string> = {
  parents: 'My parents',
  wali: 'My wali or a guardian',
  self: 'Just me for now',
};

export const STATUSES = ['new', 'consulted', 'proceeding', 'matched', 'closed'] as const;
export type Status = (typeof STATUSES)[number];
export const STATUS_LABELS: Record<Status, string> = {
  new: 'New', consulted: 'Consulted', proceeding: 'Proceeding', matched: 'Matched', closed: 'Closed',
};
