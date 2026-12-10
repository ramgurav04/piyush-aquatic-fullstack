import React from 'react';
import { ArrowDown, ArrowRight, BadgeCheck, Droplets, Leaf, MapPin } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { FishCard } from '../components/FishCard';
import { PublicLayout } from '@/layouts/PublicLayout';
import { fishService } from '@/services';
import { apiConfig } from '@/services/apiConfig';
import { getServiceErrorMessage } from '@/services/http/errorMessage';
import { getWhatsAppUrl } from '@/utils/whatsapp';

const enquiryMessage = 'Hello Piyush Aquatic, I would like to ask about your fish collection.';

export const Landing: React.FC = () => {
  const catalogQuery = useQuery({ queryKey: ['catalog'], queryFn: () => fishService.getCatalog() });
  const featuredFish = (catalogQuery.data ?? []).filter((fish) => fish.featured);
  const errorMessage = catalogQuery.error ? getServiceErrorMessage(catalogQuery.error) : '';
  const whatsAppUrl = getWhatsAppUrl(apiConfig.whatsappNumber, enquiryMessage);

  return (
    <PublicLayout mainClassName="landing-page">
      <section className="landing-hero landing-section-anchor" id="home" aria-labelledby="hero-heading">
        <div className="landing-hero-shade" />
        <div className="landing-hero-content">
          <div className="eyebrow landing-hero-eyebrow"><span aria-hidden="true" /> FRESHWATER ORNAMENTAL FISH</div>
          <h1 id="hero-heading">A brighter aquarium<br /><em>starts here.</em></h1>
          <p>Explore the Piyush Aquatic collection from Dabhil, Ratnagiri. Browse species and ask us to confirm current availability before you enquire.</p>
          <div className="landing-hero-actions">
            <a className="button button-primary" href="#collection">Explore featured fish <ArrowDown size={16} /></a>
            <a className="button landing-hero-secondary" href="#process">How it works <ArrowRight size={16} /></a>
          </div>
          <p className="landing-hero-location"><MapPin size={15} /> Dabhil, Taluka Khed, Ratnagiri</p>
        </div>
      </section>

      <section className="landing-section landing-collection landing-section-anchor" id="collection" aria-labelledby="collection-heading">
        <div className="landing-section-heading">
          <div>
            <span className="eyebrow">THE COLLECTION</span>
            <h2 id="collection-heading">Find your next aquarium favourite.</h2>
            <p>Browse featured freshwater species. Availability can change, so confirm details with the farm before making plans.</p>
          </div>
          <Link className="arrow-link" to="/catalog">Browse all fish <ArrowRight size={17} /></Link>
        </div>
        {catalogQuery.isLoading ? <p className="admin-table-message" role="status">Loading the farm collection…</p>
          : errorMessage ? <p className="form-error" role="alert">{errorMessage}</p>
            : featuredFish.length ? <div className="fish-grid landing-fish-grid">{featuredFish.slice(0, 4).map((fish) => <FishCard key={fish.id} fish={fish} compact />)}</div>
              : <p className="admin-table-message">No featured fish are available yet.</p>}
      </section>

      <section className="landing-process landing-section-anchor" id="process" aria-labelledby="process-heading">
        <div className="landing-process-inner">
          <div className="landing-process-heading">
            <span className="eyebrow">A SIMPLE ENQUIRY</span>
            <h2 id="process-heading">From browsing to availability.</h2>
            <p>Know what happens next before you start.</p>
          </div>
          <ol className="landing-process-grid">
            <li><span>01</span><h3>Explore the fish</h3><p>Browse the catalogue and open a species to see the details currently listed.</p></li>
            <li><span>02</span><h3>Send an enquiry</h3><p>Sign in or create an account to add fish to your enquiry list and send a request.</p></li>
            <li><span>03</span><h3>Confirm with the farm</h3><p>The farm confirms current availability and pricing directly with you.</p></li>
          </ol>
        </div>
      </section>

      <section className="landing-trust landing-section landing-section-anchor" id="trust" aria-labelledby="trust-heading">
        <div className="landing-trust-intro">
          <span className="eyebrow">CLEAR EXPECTATIONS</span>
          <h2 id="trust-heading">An enquiry, with no guesswork.</h2>
        </div>
        <div className="landing-trust-points">
          <article><span><BadgeCheck size={19} /></span><div><h3>Confirm availability</h3><p>Catalogue listings are a starting point; check with the farm for current stock.</p></div></article>
          <article><span><Droplets size={19} /></span><div><h3>Ask before you decide</h3><p>Get the details you need about a species before making an enquiry.</p></div></article>
          <article><span><Leaf size={19} /></span><div><h3>Transparent demo content</h3><p>{apiConfig.isMockMode ? 'This site is using sample catalogue and account data.' : 'This site does not collect payment or confirm orders online.'}</p></div></article>
        </div>
      </section>

      <section className="landing-about landing-section-anchor" id="about" aria-labelledby="about-heading">
        <div className="landing-about-photo" role="img" aria-label="Aquatic plants in a freshwater aquarium" />
        <div className="landing-about-content">
          <span className="eyebrow">ROOTED IN RATNAGIRI</span>
          <h2 id="about-heading">A local farm, close to the aquatic world.</h2>
          <p>Piyush Aquatic is an ornamental fish farm based in Dabhil, Taluka Khed, Ratnagiri. This storefront helps visitors explore freshwater species and begin customer enquiries.</p>
          <p className="landing-demo-note">{apiConfig.isMockMode ? 'The current demo uses sample catalogue and account records, not live farm inventory.' : 'Species availability and pricing are confirmed directly by the farm; this site does not take online payment.'}</p>
          <div className="landing-values">
            <div><Droplets /><span>Freshwater species</span></div>
            <div><Leaf /><span>Based in Dabhil</span></div>
            <div><BadgeCheck /><span>Enquiry-led catalogue</span></div>
          </div>
          <Link className="button button-dark" to="/catalog">Explore the catalogue <ArrowRight size={16} /></Link>
        </div>
      </section>

      <section className="landing-enquiry landing-section-anchor" id="enquiry" aria-labelledby="enquiry-heading">
        <div>
          <span className="eyebrow">HAVE A QUESTION?</span>
          <h2 id="enquiry-heading">Tell us what you are looking for.</h2>
          <p>Browse the catalogue to start an enquiry, or message the farm if WhatsApp contact is configured.</p>
        </div>
        <div className="landing-enquiry-actions">
          <Link to="/catalog" className="button button-primary">Browse fish <ArrowRight size={17} /></Link>
          {whatsAppUrl && <a className="button button-outline" href={whatsAppUrl} target="_blank" rel="noreferrer">Message on WhatsApp</a>}
        </div>
      </section>
    </PublicLayout>
  );
};
