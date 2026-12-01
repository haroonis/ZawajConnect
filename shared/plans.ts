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
    description: 'A focused start to your search with expert guidance.',
    features: ['Profile Review & Consultation', 'Receive 3 Hand-Picked Matches', '3-Month Service Duration', 'Guided Communication'],
  },
  {
    title: 'Comprehensive',
    price: 399,
    description: 'Our most popular plan for a thorough and supported search.',
    features: ['Everything in Foundation', 'Receive 6 Hand-Picked Matches', '6-Month Service Duration', 'Post-Match Feedback Sessions', 'Priority Profile Feature'],
    popular: true,
  },
  {
    title: 'Elite',
    price: 799,
    description: 'A dedicated, premium experience with a personal touch.',
    features: ['Everything in Comprehensive', 'Dedicated Personal Matchmaker', 'Unlimited Match Introductions', '12-Month Service Duration', 'Direct Wali/Family Coordination'],
  },
];

// Consultation times offered each day (UK time).
export const CONSULTATION_TIMES = ['10:00', '11:30', '14:00', '15:30', '17:00'];
