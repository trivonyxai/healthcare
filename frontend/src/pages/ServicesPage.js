import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ArrowRight, Search } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ServicesPage = () => {
  const navigate = useNavigate();
  const [services, setServices] = useState([]);
  const [filteredServices, setFilteredServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchServices();
  }, []);

  useEffect(() => {
    if (searchTerm) {
      const filtered = services.filter(service => 
        service.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        service.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        service.category.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredServices(filtered);
    } else {
      setFilteredServices(services);
    }
  }, [searchTerm, services]);

  const fetchServices = async () => {
    try {
      const response = await axios.get(`${API}/services`);
      setServices(response.data);
      setFilteredServices(response.data);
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

      <section className="bg-[#1E3A8A] text-white py-16" data-testid="services-hero">
        <div className="container mx-auto px-4">
          <h1 className="text-4xl font-bold mb-4 text-center" style={{ fontFamily: 'Manrope, sans-serif' }}>Our Healthcare Services</h1>
          <p className="text-lg text-center text-slate-200 mb-8 max-w-2xl mx-auto" style={{ fontFamily: 'Inter, sans-serif' }}>
            Comprehensive home healthcare solutions tailored to your needs
          </p>
          <div className="max-w-xl mx-auto relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
            <Input 
              type="text" 
              placeholder="Search for services..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-12 h-12 bg-white border-none text-slate-900"
              data-testid="services-search-input"
            />
          </div>
        </div>
      </section>

      <section className="py-12">
        <div className="container mx-auto px-4">
          {loading ? (
            <div className="text-center py-12">Loading services...</div>
          ) : (
            <>
              <div className="mb-6 text-sm text-slate-600">
                Showing {filteredServices.length} of {services.length} services
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredServices.map((service) => (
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
                          24/7
                        </div>
                      )}
                      <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-sm text-[#1E3A8A] text-xs px-3 py-1 rounded-full font-semibold">
                        {service.category}
                      </div>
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
                          data-testid={`view-details-btn-${service.id}`}
                        >
                          View Details
                          <ArrowRight className="ml-1 w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              {filteredServices.length === 0 && (
                <div className="text-center py-12" data-testid="no-services-message">
                  <p className="text-slate-600">No services found matching your search.</p>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default ServicesPage;
