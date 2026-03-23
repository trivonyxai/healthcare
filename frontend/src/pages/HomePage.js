import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { ArrowRight, Clock, Shield, Users, Star, Phone } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const HomePage = () => {
  const navigate = useNavigate();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      const response = await axios.get(`${API}/services`);
      setServices(response.data.slice(0, 6));
    } catch (error) {
      console.error('Failed to fetch services', error);
      toast.error('Failed to load services');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <Header />

      <section 
        className="relative h-[600px] bg-cover bg-center flex items-center" 
        style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1765896387387-0538bc9f997e?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2Njl8MHwxfHNlYXJjaHwxfHxudXJzZSUyMGNhcmluZyUyMGZvciUyMGVsZGVybHklMjBwYXRpZW50JTIwaG9tZXxlbnwwfHx8fDE3NzQyNDQxNDV8MA&ixlib=rb-4.1.0&q=85)' }}
        data-testid="hero-section"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-[#1E3A8A]/95 to-[#1E3A8A]/80"></div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-2xl text-white">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center">
                <span className="text-[#1E3A8A] font-bold text-2xl">S</span>
              </div>
              <span className="text-xl font-semibold" style={{ fontFamily: 'Manrope, sans-serif' }}>Sanjeevini Health Care</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-6 leading-tight" style={{ fontFamily: 'Manrope, sans-serif' }} data-testid="hero-title">
              Professional Healthcare Services At Your Home
            </h1>
            <p className="text-lg md:text-xl mb-8 text-slate-100" style={{ fontFamily: 'Inter, sans-serif' }}>
              24/7 expert care with experienced nurses, caretakers, and doctors. Your health, our priority.
            </p>
            <div className="flex flex-wrap gap-4">
              <Button 
                onClick={() => navigate('/services')} 
                size="lg" 
                className="bg-[#E31E24] hover:bg-[#c51a1f] text-white rounded-full px-8 py-6 text-base font-semibold shadow-lg transition-all active:scale-95"
                data-testid="hero-browse-services-btn"
              >
                Browse Services
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
              <Button 
                onClick={() => window.location.href = 'tel:9502969469'} 
                size="lg" 
                variant="outline" 
                className="bg-white text-[#1E3A8A] border-2 border-white hover:bg-slate-50 rounded-full px-8 py-6 text-base font-semibold transition-all active:scale-95"
                data-testid="hero-call-now-btn"
              >
                <Phone className="mr-2 w-5 h-5" />
                Call Now
              </Button>
            </div>
            <div className="mt-8 flex items-center gap-6 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-[#10B981] rounded-full animate-pulse"></div>
                <span>Available 24/7</span>
              </div>
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4" />
                <span>Verified Professionals</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-white" data-testid="features-section">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-[#0F172A] mb-4" style={{ fontFamily: 'Manrope, sans-serif' }}>Why Choose Sanjeevini?</h2>
            <p className="text-slate-600 max-w-2xl mx-auto" style={{ fontFamily: 'Inter, sans-serif' }}>
              We provide compassionate, professional healthcare services with a commitment to quality and trust.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-slate-50 rounded-xl p-6 border border-slate-200 hover:shadow-lg transition-shadow" data-testid="feature-247">
              <div className="w-14 h-14 bg-[#1E3A8A] rounded-full flex items-center justify-center mb-4">
                <Clock className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-xl font-semibold mb-3 text-[#0F172A]" style={{ fontFamily: 'Manrope, sans-serif' }}>24/7 Availability</h3>
              <p className="text-slate-600" style={{ fontFamily: 'Inter, sans-serif' }}>
                Round-the-clock services ensuring care whenever you need it, day or night.
              </p>
            </div>
            <div className="bg-slate-50 rounded-xl p-6 border border-slate-200 hover:shadow-lg transition-shadow" data-testid="feature-professionals">
              <div className="w-14 h-14 bg-[#1E3A8A] rounded-full flex items-center justify-center mb-4">
                <Users className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-xl font-semibold mb-3 text-[#0F172A]" style={{ fontFamily: 'Manrope, sans-serif' }}>Verified Professionals</h3>
              <p className="text-slate-600" style={{ fontFamily: 'Inter, sans-serif' }}>
                Experienced, background-checked nurses and caretakers you can trust.
              </p>
            </div>
            <div className="bg-slate-50 rounded-xl p-6 border border-slate-200 hover:shadow-lg transition-shadow" data-testid="feature-quality">
              <div className="w-14 h-14 bg-[#1E3A8A] rounded-full flex items-center justify-center mb-4">
                <Shield className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-xl font-semibold mb-3 text-[#0F172A]" style={{ fontFamily: 'Manrope, sans-serif' }}>Quality Care</h3>
              <p className="text-slate-600" style={{ fontFamily: 'Inter, sans-serif' }}>
                High-quality healthcare services with compassionate attention to every patient.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-[#F8FAFC]" data-testid="services-section">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-[#0F172A] mb-4" style={{ fontFamily: 'Manrope, sans-serif' }}>Our Healthcare Services</h2>
            <p className="text-slate-600 max-w-2xl mx-auto" style={{ fontFamily: 'Inter, sans-serif' }}>
              Comprehensive home healthcare solutions tailored to your needs
            </p>
          </div>
          {loading ? (
            <div className="text-center py-12">Loading services...</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {services.map((service) => (
                <div 
                  key={service.id} 
                  className="bg-white rounded-xl border border-slate-100 shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-1 overflow-hidden group cursor-pointer"
                  onClick={() => navigate(`/services/${service.id}`)}
                  data-testid={`service-card-${service.id}`}
                >
                  <div className="relative h-48 overflow-hidden">
                    <img src={service.image_url} alt={service.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    {service.available_247 && (
                      <div className="absolute top-3 right-3 bg-[#10B981] text-white text-xs px-3 py-1 rounded-full font-semibold">
                        24/7 Available
                      </div>
                    )}
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-semibold mb-2 text-[#0F172A]" style={{ fontFamily: 'Manrope, sans-serif' }}>{service.name}</h3>
                    <p className="text-sm text-slate-600 mb-4 line-clamp-2" style={{ fontFamily: 'Inter, sans-serif' }}>{service.short_desc}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-[#1E3A8A]">{service.price_range}</span>
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        className="text-[#1E3A8A] hover:text-[#1E3A8A] hover:bg-[#eff6ff]"
                        data-testid={`view-service-btn-${service.id}`}
                      >
                        View Details
                        <ArrowRight className="ml-1 w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
          <div className="text-center mt-10">
            <Button 
              onClick={() => navigate('/services')} 
              size="lg" 
              className="bg-[#1E3A8A] hover:bg-[#1E3A8A]/90 text-white rounded-full px-8"
              data-testid="view-all-services-btn"
            >
              View All Services
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </div>
        </div>
      </section>

      <section className="py-16 bg-[#1E3A8A] text-white" data-testid="cta-section">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4" style={{ fontFamily: 'Manrope, sans-serif' }}>Need Immediate Healthcare Assistance?</h2>
          <p className="text-lg text-slate-200 mb-8 max-w-2xl mx-auto" style={{ fontFamily: 'Inter, sans-serif' }}>
            Our team is available 24/7 to provide you with the best healthcare services at your home.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Button 
              onClick={() => window.location.href = 'tel:9502969469'} 
              size="lg" 
              className="bg-[#E31E24] hover:bg-[#c51a1f] text-white rounded-full px-8 py-6 text-base font-semibold"
              data-testid="cta-call-btn"
            >
              <Phone className="mr-2 w-5 h-5" />
              Call: 95029 69469
            </Button>
            <Button 
              onClick={() => navigate('/contact')} 
              size="lg" 
              variant="outline" 
              className="bg-white text-[#1E3A8A] border-2 border-white hover:bg-slate-50 rounded-full px-8 py-6 text-base font-semibold"
              data-testid="cta-contact-btn"
            >
              Contact Us
            </Button>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default HomePage;
