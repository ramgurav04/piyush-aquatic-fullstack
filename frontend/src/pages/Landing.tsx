import React from 'react';
import { ArrowRight, BadgeCheck, Droplets, Leaf } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { FishCard } from '../components/FishCard';
import { PublicLayout } from '@/layouts/PublicLayout';
import { fishService } from '@/services';
import { getServiceErrorMessage } from '@/services/http/errorMessage';

export const Landing: React.FC = () => {
  const catalogQuery = useQuery({ queryKey: ['catalog'], queryFn: () => fishService.getCatalog() });
  const featuredFish = (catalogQuery.data ?? []).filter((fish) => fish.featured);
  const errorMessage = catalogQuery.error ? getServiceErrorMessage(catalogQuery.error) : '';

  return (
    <PublicLayout mainClassName="landing-page">
      <section className="landing-hero" id="home" aria-labelledby="hero-heading">
        <div className="landing-hero-shade" />
        <div className="landing-hero-content">
          <div className="eyebrow landing-hero-eyebrow">ORNAMENTAL FISH FARM · DABHIL, RATNAGIRI</div>
          <h1 id="hero-heading">Freshwater fish,<br /><em>raised with care.</em></h1>
          <p>Explore our collection and enquire about current availability.</p>
          <div className="landing-hero-actions">
            <a className="button button-primary" href="#collection">Explore featured fish <ArrowRight size={17} /></a>
            <Link className="button landing-hero-secondary" to="/catalog">See the full catalogue <ArrowRight size={16} /></Link>
          </div>
        </div>
      </section>

      <section className="landing-section landing-collection" id="collection" aria-labelledby="collection-heading">
        <div className="landing-section-heading">
          <div>
            <span className="eyebrow">FEATURED FISH</span>
            <h2 id="collection-heading">Find your next favorite.</h2>
            <p>Ask us about current availability before ordering.</p>
          </div>
          <Link className="arrow-link" to="/catalog">See the full catalogue <ArrowRight size={17} /></Link>
        </div>
        {catalogQuery.isLoading ? <p className="admin-table-message" role="status">Loading the farm collection…</p>
          : errorMessage ? <p className="form-error" role="alert">{errorMessage}</p>
            : featuredFish.length ? <div className="fish-grid landing-fish-grid">{featuredFish.slice(0, 4).map((fish) => <FishCard key={fish.id} fish={fish} compact />)}</div>
              : <p className="admin-table-message">No featured fish are available yet.</p>}
      </section>

      <section className="landing-about" id="about" aria-labelledby="about-heading">
        <div className="landing-about-photo" role="img" aria-label="Aquatic plants and freshwater aquarium" />
        <div className="landing-about-content">
          <span className="eyebrow">OUR FARM</span>
          <h2 id="about-heading">Local fish, thoughtful care.</h2>
          <p>Piyush Aquatic is an ornamental fish farm in Dabhil, Ratnagiri. Explore freshwater species and contact us about availability.</p>
          <p className="landing-demo-note">Catalog and account details are demonstration content, not live farm records.</p>
          <div className="landing-values">
            <div><Droplets /><span>Freshwater species</span></div>
            <div><Leaf /><span>Fish-keeping information</span></div>
            <div><BadgeCheck /><span>Enquiry-led catalog</span></div>
          </div>
          <Link className="button button-dark" to="/signup">Create an account <ArrowRight size={16} /></Link>
        </div>
      </section>

      <section className="landing-enquiry" id="enquiry" aria-labelledby="enquiry-heading">
        <div>
          <span className="eyebrow">ENQUIRE WITH US</span>
          <h2 id="enquiry-heading">Want to ask about a fish?</h2>
          <p>Browse the catalogue to find a species and send us an availability enquiry.</p>
        </div>
        <Link to="/catalog" className="button button-primary">Browse fish &amp; enquire <ArrowRight size={17} /></Link>
      </section>
    </PublicLayout>
  );
};
