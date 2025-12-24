import { AudienceType } from '../components/audience-buttons';

export type { AudienceType };

export interface LandingPageProps {
  onSearch?: (query: string) => void;
  onAudienceSelect?: (audience: AudienceType) => void;
}
