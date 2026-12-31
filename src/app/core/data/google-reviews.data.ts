export interface CustomerReview {
  readonly id: string;
  readonly label: string;
  readonly rating: number;
  readonly comment: string;
  readonly tag: string;
}

export const GOOGLE_REVIEW_SUMMARY = {
  averageRating: 4.9,
  maxRating: 5,
  sourceLabel: 'Based on online ratings',
  googleMapsUrl: 'https://maps.app.goo.gl/z9db78yjVC5ddQkV8',
};

/**
 * Starter feedback highlights based on publicly visible rating summaries
 * (individual Google Maps review text requires the Google Places API or manual copy-paste).
 * Replace entries below with exact customer names & quotes from your Google Business Profile.
 */
export const CUSTOMER_REVIEWS: readonly CustomerReview[] = [
  {
    id: 'rev-1',
    label: 'Wide Selection',
    rating: 5,
    comment: 'Strong variety of branded mountain, road, hybrid, and kids bicycles under one roof.',
    tag: 'Cycle Variety',
  },
  {
    id: 'rev-2',
    label: 'Value for Money',
    rating: 5,
    comment: 'Competitive and reasonable pricing across new bicycles, accessories, and spare parts.',
    tag: 'Pricing',
  },
  {
    id: 'rev-3',
    label: 'Helpful Service',
    rating: 5,
    comment: 'Friendly, knowledgeable assistance when picking the right cycle size and model.',
    tag: 'Customer Support',
  },
  {
    id: 'rev-4',
    label: 'Kids & Family',
    rating: 5,
    comment: 'Reliable destination in Dharmapuri for kids bicycles, tri-cycles, and walkers.',
    tag: 'Family Friendly',
  },
  {
    id: 'rev-5',
    label: 'Parts & Repairs',
    rating: 5,
    comment: 'Convenient access to genuine spare parts, accessories, and local servicing.',
    tag: 'Service & Parts',
  },
  {
    id: 'rev-6',
    label: 'Trusted Local Shop',
    rating: 5,
    comment: 'Well-regarded showroom near Indian Bank on Pennagaram Road with strong local ratings.',
    tag: 'Dharmapuri',
  },
];
