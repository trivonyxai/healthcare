import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import { ArrowRight } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const BookingPage = () => {
  const { serviceId } = useParams();
  const navigate = useNavigate();
  const { user, token } = useAuth();
  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    city: '',
    preferred_date: '',
    preferred_time: '',
    special_requirements: ''
  });

  useEffect(() => {
    fetchService();
    if (user) {
      setFormData(prev => ({
        ...prev,
        name: user.name,
        phone: user.phone,
        email: user.email
      }));
    }
  }, [serviceId, user]);

  const fetchService = async () => {
    try {
      const response = await axios.get(`${API}/services/${serviceId}`);
      setService(response.data);
    } catch (error) {
      console.error('Failed to fetch service', error);
      toast.error('Service not found');
      navigate('/services');
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await axios.post(
        `${API}/bookings`,
        { ...formData, service_id: serviceId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      toast.success('Booking created successfully!');
      navigate('/dashboard');
    } catch (error) {
      console.error('Booking error:', error);
      toast.error(error.response?.data?.detail || 'Failed to create booking');
    } finally {
      setLoading(false);
    }
  };

  if (!service) {
    return (
      <div className="min-h-screen bg-[#F8FAFC]">
        <Header />
        <div className="container mx-auto px-4 py-12 text-center">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <Header />

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
            <div className="flex items-center gap-4">
              <img src={service.image_url} alt={service.name} className="w-20 h-20 rounded-lg object-cover" />
              <div>
                <h2 className="text-2xl font-bold text-[#0F172A]" style={{ fontFamily: 'Manrope, sans-serif' }} data-testid="booking-service-name">
                  {service.name}
                </h2>
                <p className="text-slate-600 text-sm">{service.category}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-8">
            <h1 className="text-3xl font-bold text-[#0F172A] mb-6" style={{ fontFamily: 'Manrope, sans-serif' }} data-testid="booking-form-title">
              Book This Service
            </h1>

            <form onSubmit={handleSubmit} className="space-y-6" data-testid="booking-form">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="name" className="text-sm font-medium text-slate-700">Full Name *</Label>
                  <Input
                    id="name"
                    name="name"
                    type="text"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className="mt-1"
                    data-testid="booking-name-input"
                  />
                </div>

                <div>
                  <Label htmlFor="phone" className="text-sm font-medium text-slate-700">Phone Number *</Label>
                  <Input
                    id="phone"
                    name="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                    className="mt-1"
                    data-testid="booking-phone-input"
                  />
                </div>

                <div>
                  <Label htmlFor="email" className="text-sm font-medium text-slate-700">Email Address *</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="mt-1"
                    data-testid="booking-email-input"
                  />
                </div>

                <div>
                  <Label htmlFor="city" className="text-sm font-medium text-slate-700">City *</Label>
                  <Select value={formData.city} onValueChange={(value) => setFormData({ ...formData, city: value })} required>
                    <SelectTrigger className="mt-1" data-testid="booking-city-select">
                      <SelectValue placeholder="Select city" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Hyderabad">Hyderabad</SelectItem>
                      <SelectItem value="Shadnagar">Shadnagar</SelectItem>
                      <SelectItem value="Mahbubnagar">Mahbubnagar</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="address" className="text-sm font-medium text-slate-700">Full Address *</Label>
                <Textarea
                  id="address"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  required
                  className="mt-1"
                  rows={3}
                  placeholder="Enter your complete address"
                  data-testid="booking-address-input"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="preferred_date" className="text-sm font-medium text-slate-700">Preferred Date *</Label>
                  <Input
                    id="preferred_date"
                    name="preferred_date"
                    type="date"
                    value={formData.preferred_date}
                    onChange={handleChange}
                    required
                    min={new Date().toISOString().split('T')[0]}
                    className="mt-1"
                    data-testid="booking-date-input"
                  />
                </div>

                <div>
                  <Label htmlFor="preferred_time" className="text-sm font-medium text-slate-700">Preferred Time *</Label>
                  <Select value={formData.preferred_time} onValueChange={(value) => setFormData({ ...formData, preferred_time: value })} required>
                    <SelectTrigger className="mt-1" data-testid="booking-time-select">
                      <SelectValue placeholder="Select time" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Morning (8 AM - 12 PM)">Morning (8 AM - 12 PM)</SelectItem>
                      <SelectItem value="Afternoon (12 PM - 4 PM)">Afternoon (12 PM - 4 PM)</SelectItem>
                      <SelectItem value="Evening (4 PM - 8 PM)">Evening (4 PM - 8 PM)</SelectItem>
                      <SelectItem value="Night (8 PM - 12 AM)">Night (8 PM - 12 AM)</SelectItem>
                      <SelectItem value="Anytime">Anytime</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="special_requirements" className="text-sm font-medium text-slate-700">Special Requirements (Optional)</Label>
                <Textarea
                  id="special_requirements"
                  name="special_requirements"
                  value={formData.special_requirements}
                  onChange={handleChange}
                  className="mt-1"
                  rows={4}
                  placeholder="Any special instructions or requirements..."
                  data-testid="booking-requirements-input"
                />
              </div>

              <div className="bg-[#eff6ff] p-4 rounded-lg">
                <p className="text-sm text-slate-600" style={{ fontFamily: 'Inter, sans-serif' }}>
                  <strong>Note:</strong> This is a booking request. Our team will contact you within 24 hours to confirm availability and provide payment details.
                </p>
              </div>

              <Button 
                type="submit" 
                className="w-full bg-[#E31E24] hover:bg-[#c51a1f] text-white rounded-full py-6 text-base font-semibold"
                disabled={loading}
                data-testid="booking-submit-btn"
              >
                {loading ? 'Submitting...' : 'Submit Booking Request'}
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </form>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default BookingPage;
