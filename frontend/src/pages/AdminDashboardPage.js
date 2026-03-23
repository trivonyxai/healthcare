import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';
import { Users, Calendar, CheckCircle, Clock } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const AdminDashboardPage = () => {
  const { token } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [services, setServices] = useState({});
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [bookingsRes, servicesRes, statsRes] = await Promise.all([
        axios.get(`${API}/bookings`, { headers: { Authorization: `Bearer ${token}` } }),
        axios.get(`${API}/services`),
        axios.get(`${API}/admin/stats`, { headers: { Authorization: `Bearer ${token}` } })
      ]);

      setBookings(bookingsRes.data);
      
      const servicesMap = {};
      servicesRes.data.forEach(service => {
        servicesMap[service.id] = service;
      });
      setServices(servicesMap);
      setStats(statsRes.data);
    } catch (error) {
      console.error('Failed to fetch data', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const updateBookingStatus = async (bookingId, status) => {
    try {
      await axios.patch(
        `${API}/bookings/${bookingId}`,
        { status },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('Booking status updated');
      fetchData();
    } catch (error) {
      console.error('Failed to update booking', error);
      toast.error('Failed to update booking status');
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

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <Header />

      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-[#0F172A] mb-2" style={{ fontFamily: 'Manrope, sans-serif' }} data-testid="admin-dashboard-title">
            Admin Dashboard
          </h1>
          <p className="text-slate-600" style={{ fontFamily: 'Inter, sans-serif' }}>Manage bookings and monitor platform activity</p>
        </div>

        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-medium text-slate-600">Total Bookings</h3>
                <Calendar className="w-5 h-5 text-[#1E3A8A]" />
              </div>
              <p className="text-3xl font-bold text-[#1E3A8A]" data-testid="admin-total-bookings">{stats.total_bookings}</p>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-medium text-slate-600">Pending</h3>
                <Clock className="w-5 h-5 text-yellow-600" />
              </div>
              <p className="text-3xl font-bold text-yellow-600" data-testid="admin-pending-bookings">{stats.pending_bookings}</p>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-medium text-slate-600">Confirmed</h3>
                <CheckCircle className="w-5 h-5 text-green-600" />
              </div>
              <p className="text-3xl font-bold text-green-600" data-testid="admin-confirmed-bookings">{stats.confirmed_bookings}</p>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-medium text-slate-600">Total Users</h3>
                <Users className="w-5 h-5 text-[#1E3A8A]" />
              </div>
              <p className="text-3xl font-bold text-[#1E3A8A]" data-testid="admin-total-users">{stats.total_users}</p>
            </div>
          </div>
        )}

        <div className="bg-white rounded-xl shadow-sm">
          <div className="p-6 border-b border-slate-100">
            <h2 className="text-2xl font-bold text-[#0F172A]" style={{ fontFamily: 'Manrope, sans-serif' }}>All Bookings</h2>
          </div>

          <div className="overflow-x-auto">
            {loading ? (
              <div className="text-center py-12">Loading bookings...</div>
            ) : bookings.length === 0 ? (
              <div className="text-center py-12" data-testid="no-bookings-admin-message">
                <p className="text-slate-600">No bookings yet.</p>
              </div>
            ) : (
              <table className="w-full">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="text-left p-4 text-sm font-semibold text-slate-700">Service</th>
                    <th className="text-left p-4 text-sm font-semibold text-slate-700">Customer</th>
                    <th className="text-left p-4 text-sm font-semibold text-slate-700">Contact</th>
                    <th className="text-left p-4 text-sm font-semibold text-slate-700">Date & Time</th>
                    <th className="text-left p-4 text-sm font-semibold text-slate-700">City</th>
                    <th className="text-left p-4 text-sm font-semibold text-slate-700">Amount</th>
                    <th className="text-left p-4 text-sm font-semibold text-slate-700">Status</th>
                    <th className="text-left p-4 text-sm font-semibold text-slate-700">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((booking) => {
                    const service = services[booking.service_id];
                    return (
                      <tr key={booking.id} className="border-t border-slate-100 hover:bg-slate-50" data-testid={`admin-booking-row-${booking.id}`}>
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            {service && (
                              <img src={service.image_url} alt={service.name} className="w-10 h-10 rounded object-cover" />
                            )}
                            <span className="font-medium text-sm">{service?.name || 'N/A'}</span>
                          </div>
                        </td>
                        <td className="p-4 text-sm">{booking.name}</td>
                        <td className="p-4 text-sm">
                          <div>{booking.phone}</div>
                          <div className="text-slate-500 text-xs">{booking.email}</div>
                        </td>
                        <td className="p-4 text-sm">
                          <div>{booking.preferred_date}</div>
                          <div className="text-slate-500 text-xs">{booking.preferred_time}</div>
                        </td>
                        <td className="p-4 text-sm">{booking.city}</td>
                        <td className="p-4 text-sm font-semibold">${booking.payment_amount.toFixed(2)}</td>
                        <td className="p-4">
                          <span className={`text-xs px-3 py-1 rounded-full font-semibold ${getStatusColor(booking.status)}`}>
                            {booking.status.toUpperCase()}
                          </span>
                        </td>
                        <td className="p-4">
                          <Select 
                            value={booking.status} 
                            onValueChange={(value) => updateBookingStatus(booking.id, value)}
                          >
                            <SelectTrigger className="w-32 h-8 text-xs" data-testid={`admin-status-select-${booking.id}`}>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="pending">Pending</SelectItem>
                              <SelectItem value="confirmed">Confirmed</SelectItem>
                              <SelectItem value="completed">Completed</SelectItem>
                              <SelectItem value="cancelled">Cancelled</SelectItem>
                            </SelectContent>
                          </Select>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default AdminDashboardPage;
