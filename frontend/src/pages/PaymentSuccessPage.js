import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { CheckCircle } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const PaymentSuccessPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { token } = useAuth();
  const [status, setStatus] = useState('checking');
  const [attempts, setAttempts] = useState(0);
  const maxAttempts = 5;

  const sessionId = searchParams.get('session_id');

  useEffect(() => {
    if (sessionId) {
      pollPaymentStatus();
    }
  }, [sessionId]);

  const pollPaymentStatus = async () => {
    if (attempts >= maxAttempts) {
      setStatus('timeout');
      return;
    }

    try {
      const response = await axios.get(`${API}/payments/status/${sessionId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.payment_status === 'paid') {
        setStatus('success');
      } else if (response.data.status === 'expired') {
        setStatus('expired');
      } else {
        setAttempts(prev => prev + 1);
        setTimeout(() => pollPaymentStatus(), 2000);
      }
    } catch (error) {
      console.error('Error checking payment status:', error);
      setStatus('error');
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <Header />

      <div className="container mx-auto px-4 py-16">
        <div className="max-w-md mx-auto bg-white rounded-xl shadow-sm p-8 text-center">
          {status === 'checking' && (
            <>
              <div className="w-16 h-16 border-4 border-[#1E3A8A] border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
              <h1 className="text-2xl font-bold text-[#0F172A] mb-4" style={{ fontFamily: 'Manrope, sans-serif' }}>
                Verifying Payment...
              </h1>
              <p className="text-slate-600" style={{ fontFamily: 'Inter, sans-serif' }}>
                Please wait while we confirm your payment.
              </p>
            </>
          )}

          {status === 'success' && (
            <>
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="w-12 h-12 text-green-600" />
              </div>
              <h1 className="text-2xl font-bold text-[#0F172A] mb-4" style={{ fontFamily: 'Manrope, sans-serif' }} data-testid="payment-success-title">
                Payment Successful!
              </h1>
              <p className="text-slate-600 mb-8" style={{ fontFamily: 'Inter, sans-serif' }}>
                Thank you for your payment. Your booking has been confirmed. Our team will contact you shortly.
              </p>
              <div className="flex flex-col gap-3">
                <Button 
                  onClick={() => navigate('/dashboard')} 
                  className="bg-[#1E3A8A] hover:bg-[#1E3A8A]/90 w-full"
                  data-testid="go-to-dashboard-btn"
                >
                  View My Bookings
                </Button>
                <Button 
                  onClick={() => navigate('/')} 
                  variant="outline" 
                  className="w-full"
                  data-testid="go-to-home-btn"
                >
                  Back to Home
                </Button>
              </div>
            </>
          )}

          {(status === 'timeout' || status === 'error' || status === 'expired') && (
            <>
              <div className="w-20 h-20 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-4xl">⚠️</span>
              </div>
              <h1 className="text-2xl font-bold text-[#0F172A] mb-4" style={{ fontFamily: 'Manrope, sans-serif' }}>
                Payment Status Pending
              </h1>
              <p className="text-slate-600 mb-8" style={{ fontFamily: 'Inter, sans-serif' }}>
                We're still processing your payment. Please check your dashboard or contact us if you need assistance.
              </p>
              <div className="flex flex-col gap-3">
                <Button 
                  onClick={() => navigate('/dashboard')} 
                  className="bg-[#1E3A8A] hover:bg-[#1E3A8A]/90 w-full"
                >
                  Go to Dashboard
                </Button>
                <Button 
                  onClick={() => navigate('/contact')} 
                  variant="outline" 
                  className="w-full"
                >
                  Contact Support
                </Button>
              </div>
            </>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default PaymentSuccessPage;
