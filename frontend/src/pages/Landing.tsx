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
    
    <div className="process-timeline-container">
      <ol className="landing-process-grid">
        <li>
          <div className="step-marker">
            <span>01</span>
          </div>
          <div className="step-card">
            <div className="step-icon">
              {/* Simple SVG placeholder for "Explore" */}
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
            </div>
            <h3>Explore the fish</h3>
            <p>Browse the catalogue and open a species to see the details currently listed.</p>
          </div>
        </li>
        
        <li>
          <div className="step-marker">
            <span>02</span>
          </div>
          <div className="step-card">
            <div className="step-icon">
              {/* Simple SVG placeholder for "Enquire" */}
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
            </div>
            <h3>Send an enquiry</h3>
            <p>Sign in or create an account to add fish to your enquiry list and send a request.</p>
          </div>
        </li>
        
        <li>
          <div className="step-marker">
            <span>03</span>
          </div>
          <div className="step-card">
            <div className="step-icon">
              {/* Simple SVG placeholder for "Confirm" */}
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
            </div>
            <h3>Confirm with the farm</h3>
            <p>The farm confirms current availability and pricing directly with you.</p>
          </div>
        </li>
      </ol>
    </div>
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
  <div className="landing-about-container">
    <div className="landing-about-header">
      <span className="eyebrow">ROOTED IN RATNAGIRI</span>
      <h2 id="about-heading">A local farm, close to the aquatic world.</h2>
    </div>

    <div className="landing-about-body">
      <p className="landing-about-text">
        Piyush Aquatic is an ornamental fish farm based in Dabhil, Taluka Khed, Ratnagiri. This storefront helps visitors explore freshwater species and begin customer enquiries.
      </p>
      <div className="landing-demo-note">
        <span>{apiConfig.isMockMode ? 'The current demo uses sample catalogue and account records, not live farm inventory.' : 'Species availability and pricing are confirmed directly by the farm; this site does not take online payment.'}</span>
      </div>
    </div>

    <div className="landing-values-grid">
      <div className="value-card">
        <div className="value-icon"><Droplets size={24} /></div>
        <h3>Freshwater species</h3>
        <p>Explore our curated selection.</p> {/* Added a subtext to fill the card */}
      </div>
      <div className="value-card">
         <div className="value-icon"><Leaf size={24} /></div>
         <h3>Based in Dabhil</h3>
         <p>Locally rooted in Ratnagiri.</p>
      </div>
      <div className="value-card">
         <div className="value-icon"><BadgeCheck size={24} /></div>
         <h3>Enquiry-led catalogue</h3>
         <p>Direct communication with the farm.</p>
      </div>
    </div>

    <div className="landing-about-cta">
      <Link className="button button-dark" to="/catalog">Explore the catalogue <ArrowRight size={16} /></Link>
    </div>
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
