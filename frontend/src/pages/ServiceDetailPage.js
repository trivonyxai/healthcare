import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { ArrowRight, Clock, CheckCircle, Phone } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ServiceDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchService();
  }, [id]);

  const fetchService = async () => {
    try {
      const response = await axios.get(`${API}/services/${id}`);
      setService(response.data);
    } catch (error) {
      console.error('Failed to fetch service', error);
      toast.error('Service not found');
      navigate('/services');
    } finally {
      setLoading(false);
    }
  };

  const handleBookNow = () => {
    if (!user) {
      toast.error('Please login to book a service');
      navigate('/login');
      return;
    }
    navigate(`/booking/${id}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC]">
        <Header />
        <div className="container mx-auto px-4 py-12 text-center">Loading...</div>
      </div>
    );
  }

  if (!service) return null;

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <Header />

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            <div className="relative rounded-xl overflow-hidden shadow-lg mb-6" data-testid="service-detail-image">
              <img src={service.image_url} alt={service.name} className="w-full h-[400px] object-cover" />
              {service.available_247 && (
                <div className="absolute top-4 right-4 bg-[#10B981] text-white px-4 py-2 rounded-full font-semibold flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  24/7 Available
                </div>
              )}
            </div>
          </div>

          <div>
            <div className="bg-white rounded-xl p-8 shadow-sm" data-testid="service-detail-info">
              <div className="inline-block bg-[#eff6ff] text-[#1E3A8A] text-sm px-4 py-2 rounded-full font-semibold mb-4">
                {service.category}
              </div>
              <h1 className="text-3xl font-bold mb-4 text-[#0F172A]" style={{ fontFamily: 'Manrope, sans-serif' }} data-testid="service-detail-name">
                {service.name}
              </h1>
              <p className="text-lg text-slate-600 mb-6" style={{ fontFamily: 'Inter, sans-serif' }}>
                {service.description}
              </p>
              
              <div className="border-t border-b border-slate-200 py-6 mb-6">
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Price Range</span>
                  <span className="text-2xl font-bold text-[#1E3A8A]" data-testid="service-detail-price">{service.price_range}</span>
                </div>
              </div>

              <div className="mb-6">
                <h3 className="text-lg font-semibold mb-4 text-[#0F172A]" style={{ fontFamily: 'Manrope, sans-serif' }}>Key Features</h3>
                <ul className="space-y-3">
                  {service.features.map((feature, index) => (
                    <li key={index} className="flex items-start gap-3" data-testid={`service-feature-${index}`}>
                      <CheckCircle className="w-5 h-5 text-[#10B981] flex-shrink-0 mt-0.5" />
                      <span className="text-slate-600" style={{ fontFamily: 'Inter, sans-serif' }}>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <Button 
                  onClick={handleBookNow} 
                  size="lg" 
                  className="flex-1 bg-[#E31E24] hover:bg-[#c51a1f] text-white rounded-full py-6 text-base font-semibold"
                  data-testid="book-service-btn"
                >
                  Book This Service
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
                <Button 
                  onClick={() => window.location.href = 'tel:9502969469'} 
                  size="lg" 
                  variant="outline" 
                  className="flex-1 border-2 border-[#1E3A8A] text-[#1E3A8A] hover:bg-[#eff6ff] rounded-full py-6 text-base font-semibold"
                  data-testid="call-btn"
                >
                  <Phone className="mr-2 w-5 h-5" />
                  Call Now
                </Button>
              </div>

              <div className="mt-6 p-4 bg-[#eff6ff] rounded-lg">
                <p className="text-sm text-[#1E3A8A] font-semibold" style={{ fontFamily: 'Inter, sans-serif' }}>
                  Need help? Call us at <a href="tel:9502969469" className="underline">95029 69469</a> or <a href="tel:8897771926" className="underline">88977 71926</a>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default ServiceDetailPage;
