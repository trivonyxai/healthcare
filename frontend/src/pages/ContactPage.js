import React from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Phone, Mail, MapPin, Clock } from 'lucide-react';
import { GoogleMap, LoadScript, Marker } from '@react-google-maps/api';

const ContactPage = () => {
  const branches = [
    { name: 'Hyderabad', lat: 17.385044, lng: 78.486671 },
    { name: 'Shadnagar', lat: 17.045833, lng: 78.105833 },
    { name: 'Mahbubnagar', lat: 16.754167, lng: 77.988056 }
  ];

  const mapContainerStyle = {
    width: '100%',
    height: '400px'
  };

  const center = {
    lat: 17.385044,
    lng: 78.486671
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <Header />

      <section className="bg-[#1E3A8A] text-white py-16" data-testid="contact-hero">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl font-bold mb-4" style={{ fontFamily: 'Manrope, sans-serif' }}>Contact Us</h1>
          <p className="text-lg text-slate-200 max-w-2xl mx-auto" style={{ fontFamily: 'Inter, sans-serif' }}>
            Get in touch with us for any inquiries or immediate assistance
          </p>
        </div>
      </section>

      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-12">
            <div>
              <h2 className="text-2xl font-bold text-[#0F172A] mb-6" style={{ fontFamily: 'Manrope, sans-serif' }}>Get In Touch</h2>
              
              <div className="space-y-6">
                <div className="flex items-start gap-4 p-6 bg-white rounded-xl shadow-sm border border-slate-100">
                  <div className="w-12 h-12 bg-[#1E3A8A] rounded-full flex items-center justify-center flex-shrink-0">
                    <Phone className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg mb-2 text-[#0F172A]" style={{ fontFamily: 'Manrope, sans-serif' }}>Phone</h3>
                    <p className="text-slate-600" style={{ fontFamily: 'Inter, sans-serif' }}>
                      <a href="tel:9502969469" className="hover:text-[#1E3A8A]" data-testid="contact-phone-1">95029 69469</a><br />
                      <a href="tel:8897771926" className="hover:text-[#1E3A8A]" data-testid="contact-phone-2">88977 71926</a><br />
                      <a href="tel:9505389469" className="hover:text-[#1E3A8A]" data-testid="contact-phone-3">95053 89469</a>
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4 p-6 bg-white rounded-xl shadow-sm border border-slate-100">
                  <div className="w-12 h-12 bg-[#1E3A8A] rounded-full flex items-center justify-center flex-shrink-0">
                    <Mail className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg mb-2 text-[#0F172A]" style={{ fontFamily: 'Manrope, sans-serif' }}>Email</h3>
                    <p className="text-slate-600" style={{ fontFamily: 'Inter, sans-serif' }}>
                      <a href="mailto:sanjeevinihealthhomecare@gmail.com" className="hover:text-[#1E3A8A] break-all" data-testid="contact-email">
                        sanjeevinihealthhomecare@gmail.com
                      </a>
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4 p-6 bg-white rounded-xl shadow-sm border border-slate-100">
                  <div className="w-12 h-12 bg-[#1E3A8A] rounded-full flex items-center justify-center flex-shrink-0">
                    <MapPin className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg mb-2 text-[#0F172A]" style={{ fontFamily: 'Manrope, sans-serif' }}>Locations</h3>
                    <p className="text-slate-600" style={{ fontFamily: 'Inter, sans-serif' }}>
                      Hyderabad, Shadnagar, Mahbubnagar<br />
                      <span className="text-sm">#1-10-9/2, Prakash Nagar Metro Station, Begumpet, Hyderabad - 500016</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4 p-6 bg-white rounded-xl shadow-sm border border-slate-100">
                  <div className="w-12 h-12 bg-[#1E3A8A] rounded-full flex items-center justify-center flex-shrink-0">
                    <Clock className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg mb-2 text-[#0F172A]" style={{ fontFamily: 'Manrope, sans-serif' }}>Working Hours</h3>
                    <p className="text-slate-600" style={{ fontFamily: 'Inter, sans-serif' }}>
                      24/7 Available<br />
                      <span className="text-sm">Emergency services available round the clock</span>
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-8 p-6 bg-[#E31E24] rounded-xl text-white">
                <h3 className="font-bold text-xl mb-2" style={{ fontFamily: 'Manrope, sans-serif' }}>Need Immediate Help?</h3>
                <p className="mb-4" style={{ fontFamily: 'Inter, sans-serif' }}>Call us now for urgent healthcare assistance</p>
                <Button 
                  onClick={() => window.location.href = 'tel:9502969469'} 
                  className="bg-white text-[#E31E24] hover:bg-slate-100 font-semibold"
                  data-testid="emergency-call-btn"
                >
                  <Phone className="mr-2 w-5 h-5" />
                  Call Now: 95029 69469
                </Button>
              </div>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-[#0F172A] mb-6" style={{ fontFamily: 'Manrope, sans-serif' }}>Our Locations</h2>
              <div className="bg-white rounded-xl shadow-sm overflow-hidden" data-testid="map-container">
                <div className="w-full h-[400px] bg-slate-200 flex items-center justify-center">
                  <p className="text-slate-600" style={{ fontFamily: 'Inter, sans-serif' }}>Map will load with Google Maps API key</p>
                </div>
              </div>

              <div className="mt-6 space-y-4">
                <h3 className="font-semibold text-lg text-[#0F172A]" style={{ fontFamily: 'Manrope, sans-serif' }}>Branch Information</h3>
                {['Hyderabad', 'Shadnagar', 'Mahbubnagar'].map((branch, index) => (
                  <div key={index} className="p-4 bg-white rounded-lg border border-slate-200" data-testid={`branch-${index}`}>
                    <div className="flex items-center gap-2 mb-1">
                      <MapPin className="w-4 h-4 text-[#1E3A8A]" />
                      <span className="font-semibold text-[#0F172A]">{branch}</span>
                    </div>
                    <p className="text-sm text-slate-600">Registered No: 3406/2015</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default ContactPage;
