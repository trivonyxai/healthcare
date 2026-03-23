import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Facebook, Twitter, Instagram, Linkedin } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-[#1E3A8A] text-white mt-16">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
                <span className="text-[#1E3A8A] font-bold text-xl">S</span>
              </div>
              <span className="font-bold text-lg" style={{ fontFamily: 'Manrope, sans-serif' }}>
                Sanjeevini Health
              </span>
            </div>
            <p className="text-sm text-slate-200" style={{ fontFamily: 'Inter, sans-serif' }}>
              Your Health, Our Priority! 24/7 professional healthcare services at your home.
            </p>
            <div className="flex gap-3 mt-4">
              <a href="#" className="w-8 h-8 bg-white/10 rounded-full flex items-center justify-center hover:bg-white/20 transition-colors" data-testid="footer-facebook">
                <Facebook className="w-4 h-4" />
              </a>
              <a href="#" className="w-8 h-8 bg-white/10 rounded-full flex items-center justify-center hover:bg-white/20 transition-colors" data-testid="footer-twitter">
                <Twitter className="w-4 h-4" />
              </a>
              <a href="#" className="w-8 h-8 bg-white/10 rounded-full flex items-center justify-center hover:bg-white/20 transition-colors" data-testid="footer-instagram">
                <Instagram className="w-4 h-4" />
              </a>
              <a href="#" className="w-8 h-8 bg-white/10 rounded-full flex items-center justify-center hover:bg-white/20 transition-colors" data-testid="footer-linkedin">
                <Linkedin className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-4 text-lg" style={{ fontFamily: 'Manrope, sans-serif' }}>Quick Links</h3>
            <ul className="space-y-2 text-sm" style={{ fontFamily: 'Inter, sans-serif' }}>
              <li><Link to="/" className="hover:text-slate-200 transition-colors">Home</Link></li>
              <li><Link to="/services" className="hover:text-slate-200 transition-colors">Services</Link></li>
              <li><Link to="/contact" className="hover:text-slate-200 transition-colors">Contact</Link></li>
              <li><Link to="/dashboard" className="hover:text-slate-200 transition-colors">My Bookings</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-4 text-lg" style={{ fontFamily: 'Manrope, sans-serif' }}>Our Services</h3>
            <ul className="space-y-2 text-sm" style={{ fontFamily: 'Inter, sans-serif' }}>
              <li>Patient Care</li>
              <li>Pregnancy Care</li>
              <li>Baby Care</li>
              <li>Senior Citizen Nursing</li>
              <li>Doctor at Home</li>
              <li>Physiotherapy</li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-4 text-lg" style={{ fontFamily: 'Manrope, sans-serif' }}>Contact Us</h3>
            <ul className="space-y-3 text-sm" style={{ fontFamily: 'Inter, sans-serif' }}>
              <li className="flex items-start gap-2">
                <Phone className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <div>
                  <a href="tel:9502969469" className="hover:text-slate-200">95029 69469</a><br />
                  <a href="tel:8897771926" className="hover:text-slate-200">88977 71926</a>
                </div>
              </li>
              <li className="flex items-start gap-2">
                <Mail className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <a href="mailto:sanjeevinihealthhomecare@gmail.com" className="hover:text-slate-200">
                  sanjeevinihealthhomecare@gmail.com
                </a>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <span>Hyderabad, Shadnagar, Mahbubnagar</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 mt-8 pt-6 text-center text-sm text-slate-200" style={{ fontFamily: 'Inter, sans-serif' }}>
          <p>© 2026 Sanjeevini Health Care Services. All rights reserved. | Regd.No.3406/2015</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
