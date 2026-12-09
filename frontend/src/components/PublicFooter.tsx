import React from 'react';
import { Fish, MapPin, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { apiConfig } from '@/services/apiConfig';

const currentYear = new Date().getFullYear();

export const PublicFooter: React.FC = () => (
  <footer className="public-footer" id="contact">
    <div className="footer-main">
      <div>
        <div className="footer-brand"><Fish size={23} /> Piyush Aquatic</div>
        <p>Ornamental fish from Dabhil, Ratnagiri.</p>
        <span className="demo-note">
          {apiConfig.isMockMode
            ? 'Catalog and account information are demonstration data in this browser.'
            : 'Availability and pricing are confirmed directly by the farm.'}
        </span>
      </div>
      <div>
        <h3>Get in touch</h3>
        <p><MapPin size={16} /> Dabhil, Taluka Khed, Ratnagiri, Maharashtra</p>
        <p><Phone size={16} /> Contact details available on enquiry</p>
      </div>
      <nav aria-label="Explore">
        <h3>Explore</h3>
        <Link to="/#collection">Fish collection</Link>
        <Link to="/#about">Our farm</Link>
        <Link to="/login">Customer login</Link>
        <Link to="/management/login">Management</Link>
      </nav>
    </div>
    <div className="footer-bottom">© {currentYear} Piyush Aquatic · Availability and prices require confirmation; no online payment is collected.</div>
  </footer>
);
