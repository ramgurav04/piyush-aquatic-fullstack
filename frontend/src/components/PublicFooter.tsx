import React from 'react';
import { ArrowRight, Fish, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { apiConfig } from '@/services/apiConfig';
import { getWhatsAppUrl } from '@/utils/whatsapp';
const currentYear = new Date().getFullYear();
const whatsAppUrl = getWhatsAppUrl(apiConfig.whatsappNumber, 'Hello Piyush Aquatic, I would like to ask about your fish collection.');

export const PublicFooter: React.FC = () => (
  <footer className="public-footer" id="contact">
    <div className="footer-main">
      <div>
        <div className="footer-brand"> <Fish size={23} /> Piyush Aquatic </div>
        {/* management login path */}
        <p>Freshwater ornamental fish from Dabhil, Ratnagiri. <Link to="/management/login"><ArrowRight size={14}></ArrowRight></Link></p>
        <span className="demo-note">
          {apiConfig.isMockMode ? 'Demo storefront: catalogue and account data are sample records.' : 'Availability and pricing are confirmed directly by the farm.'}
        </span>
      </div>
      <div>
        <h3>Visit or enquire</h3>
        <p><MapPin size={16} /> Dabhil, Taluka Khed, Ratnagiri, Maharashtra</p>
        {whatsAppUrl
          ? <a href={whatsAppUrl} target="_blank" rel="noreferrer">Message on WhatsApp <ArrowRight size={14} /></a>
          : <Link to="/catalog">Start a catalogue enquiry <ArrowRight size={14} /></Link>}
      </div>
      <nav aria-label="Explore">
        <h3>Explore</h3>
        <Link to="/#collection">Fish collection</Link>
        <Link to="/#process">How it works</Link>
        <Link to="/#about">Our farm</Link>
        <Link to="/login">Customer login</Link>
      </nav>
    </div>
    <div className="footer-bottom">&copy; {currentYear} Piyush Aquatic. Catalogue enquiries only; no online payment is collected.</div>
  </footer>
);
