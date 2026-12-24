export type SetId =
  | 'alchemy'
  | 'megafauna'
  | 'gods'
  | 'camelot'
  | 'arabian-nights'
  | 'rome'
  | 'hellas';

export type ElementId =
  | 'air'
  | 'fire'
  | 'water'
  | 'earth'
  | 'life'
  | 'gnosis'
  | 'grace'
  | 'wrath'
  | 'valorous'
  | 'dolorous'
  | 'optimates'
  | 'populares'
  | 'logos'
  | 'thymos'
  | 'pathos'
  | 'court'
  | 'jinn'
  | 'voyagers'
  | 'thieves'
  | 'cursed'
  | 'neutral';

export interface CardRecord {
  id: string;
  slug: string;
  cardNumber: number;
  set: SetId;
  setName: string;
  setCode: string;
  name: string;
  element: ElementId;
  category: string;
  subtype: string | null;
  type: string;
  cost: string;
  costValue: number;
  combat: string | null;
  attack: number | null;
  defense: number | null;
  rulesText: string[];
  flavorText: string | null;
  prompt: string[];
  notes: string[];
  hasImage: boolean;
  thumbUrl: string | null;
  largeUrl: string | null;
  rawImageUrl: string | null;
  githubYamlUrl: string | null;
  githubImageUrl: string | null;
  rawYaml: string | null;
}

export interface SetMetadata {
  id: SetId;
  code: string;
  name: string;
  tagline: string;
  description: string;
  repoUrl: string;
  cardCount: number;
  imageCount: number;
  elements: {
    id: ElementId;
    name: string;
    symbol: string;
    color: string;
    count: number;
    amazonUrl?: string;
    status?: 'available' | 'coming-soon';
  }[];
}

export interface CatalogData {
  generatedAt: string;
  sets: SetMetadata[];
  cards: CardRecord[];
}

export interface DocsData {
  generatedAt: string;
  orgReadme: string;
  jrucsRules: string;
  alchemyRules: string;
  megafaunaRules: string;
  godsRules: string;
  camelotRules: string;
  romeRules: string;
  hellasRules: string;
  arabianNightsRules: string;
  alchemyContrib: string;
}

export interface FeedPost {
  slug: string;
  folderName: string;
  title: string;
  date: string;
  bodyMarkdown: string;
  excerpt: string;
  images: string[];
  githubUrl: string;
}

export interface FeedData {
  generatedAt: string;
  repoUrl: string;
  wowUrl: string;
  posts: FeedPost[];
}
