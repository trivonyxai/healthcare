import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';
import { Calendar, Clock, MapPin, Phone, Mail, ArrowRight, CreditCard } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const DashboardPage = () => {
  const navigate = useNavigate();
  const { user, token } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [services, setServices] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchBookings();
      fetchServices();
    }
  }, [user]);

  const fetchBookings = async () => {
    try {
      const response = await axios.get(`${API}/bookings`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setBookings(response.data);
    } catch (error) {
      console.error('Failed to fetch bookings', error);
      toast.error('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  const fetchServices = async () => {
    try {
      const response = await axios.get(`${API}/services`);
      const servicesMap = {};
      response.data.forEach(service => {
        servicesMap[service.id] = service;
      });
      setServices(servicesMap);
    } catch (error) {
      console.error('Failed to fetch services', error);
    }
  };

  const handlePayment = async (booking) => {
    try {
      const originUrl = window.location.origin;
      const response = await axios.post(
        `${API}/payments/checkout`,
        { booking_id: booking.id, origin_url: originUrl },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      window.location.href = response.data.url;
    } catch (error) {
      console.error('Payment error:', error);
      toast.error('Failed to initiate payment');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'confirmed': return 'bg-green-100 text-green-800';
      case 'completed': return 'bg-blue-100 text-blue-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPaymentStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'paid': return 'bg-green-100 text-green-800';
      case 'failed': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <Header />

      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-[#0F172A] mb-2" style={{ fontFamily: 'Manrope, sans-serif' }} data-testid="dashboard-title">
            My Dashboard
          </h1>
          <p className="text-slate-600" style={{ fontFamily: 'Inter, sans-serif' }}>Welcome back, {user?.name}!</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100">
            <h3 className="text-sm font-medium text-slate-600 mb-1">Total Bookings</h3>
            <p className="text-3xl font-bold text-[#1E3A8A]" data-testid="total-bookings-count">{bookings.length}</p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100">
            <h3 className="text-sm font-medium text-slate-600 mb-1">Pending</h3>
            <p className="text-3xl font-bold text-yellow-600" data-testid="pending-bookings-count">
              {bookings.filter(b => b.status === 'pending').length}
            </p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100">
            <h3 className="text-sm font-medium text-slate-600 mb-1">Confirmed</h3>
            <p className="text-3xl font-bold text-green-600" data-testid="confirmed-bookings-count">
              {bookings.filter(b => b.status === 'confirmed').length}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm">
          <div className="p-6 border-b border-slate-100">
            <h2 className="text-2xl font-bold text-[#0F172A]" style={{ fontFamily: 'Manrope, sans-serif' }}>My Bookings</h2>
          </div>

          <div className="p-6">
            {loading ? (
              <div className="text-center py-12">Loading bookings...</div>
            ) : bookings.length === 0 ? (
              <div className="text-center py-12" data-testid="no-bookings-message">
                <p className="text-slate-600 mb-4">You haven't made any bookings yet.</p>
                <Button 
                  onClick={() => navigate('/services')} 
                  className="bg-[#1E3A8A] hover:bg-[#1E3A8A]/90"
                  data-testid="browse-services-btn"
                >
                  Browse Services
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {bookings.map((booking) => {
                  const service = services[booking.service_id];
                  return (
                    <div key={booking.id} className="border border-slate-200 rounded-lg p-6 hover:shadow-md transition-shadow" data-testid={`booking-card-${booking.id}`}>
                      <div className="flex flex-col md:flex-row gap-6">
                        {service && (
                          <div className="w-full md:w-32 h-32 rounded-lg overflow-hidden flex-shrink-0">
                            <img src={service.image_url} alt={service.name} className="w-full h-full object-cover" />
                          </div>
                        )}
                        <div className="flex-1">
                          <div className="flex items-start justify-between mb-3">
                            <div>
                              <h3 className="text-xl font-semibold text-[#0F172A] mb-1" style={{ fontFamily: 'Manrope, sans-serif' }}>
                                {service?.name || 'Service'}
                              </h3>
                              <div className="flex flex-wrap gap-2">
                                <span className={`text-xs px-3 py-1 rounded-full font-semibold ${getStatusColor(booking.status)}`}>
                                  {booking.status.toUpperCase()}
                                </span>
                                <span className={`text-xs px-3 py-1 rounded-full font-semibold ${getPaymentStatusColor(booking.payment_status)}`}>
                                  Payment: {booking.payment_status.toUpperCase()}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-slate-600 mb-4">
                            <div className="flex items-center gap-2">
                              <Calendar className="w-4 h-4" />
                              <span>{booking.preferred_date}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Clock className="w-4 h-4" />
                              <span>{booking.preferred_time}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <MapPin className="w-4 h-4" />
                              <span>{booking.city}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <CreditCard className="w-4 h-4" />
                              <span className="font-semibold">${booking.payment_amount.toFixed(2)}</span>
                            </div>
                          </div>

                          {booking.payment_status === 'pending' && booking.status !== 'cancelled' && (
                            <Button 
                              onClick={() => handlePayment(booking)} 
                              size="sm" 
                              className="bg-[#E31E24] hover:bg-[#c51a1f]"
                              data-testid={`pay-now-btn-${booking.id}`}
                            >
                              <CreditCard className="mr-2 w-4 h-4" />
                              Pay Now
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default DashboardPage;
