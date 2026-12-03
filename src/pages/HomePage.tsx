import { CollectionPillars } from '../components/home/CollectionPillars';
import { EditorialPointOfView } from '../components/home/EditorialPointOfView';
import { FeaturedEdit } from '../components/home/FeaturedEdit';
import { HeroCampaign } from '../components/home/HeroCampaign';
import { NewsletterSection } from '../components/home/NewsletterSection';

export function HomePage() {
  return (
    <>
      <HeroCampaign />
      <CollectionPillars />
      <FeaturedEdit />
      <EditorialPointOfView />
      <NewsletterSection />
    </>
  );
}
