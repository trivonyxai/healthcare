import React from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { XCircle } from 'lucide-react';

const PaymentCancelPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <Header />

      <div className="container mx-auto px-4 py-16">
        <div className="max-w-md mx-auto bg-white rounded-xl shadow-sm p-8 text-center">
          <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <XCircle className="w-12 h-12 text-red-600" />
          </div>
          <h1 className="text-2xl font-bold text-[#0F172A] mb-4" style={{ fontFamily: 'Manrope, sans-serif' }} data-testid="payment-cancel-title">
            Payment Cancelled
          </h1>
          <p className="text-slate-600 mb-8" style={{ fontFamily: 'Inter, sans-serif' }}>
            Your payment was cancelled. No charges were made to your account.
          </p>
          <div className="flex flex-col gap-3">
            <Button 
              onClick={() => navigate('/dashboard')} 
              className="bg-[#1E3A8A] hover:bg-[#1E3A8A]/90 w-full"
              data-testid="return-to-dashboard-btn"
            >
              Return to Dashboard
            </Button>
            <Button 
              onClick={() => navigate('/services')} 
              variant="outline" 
              className="w-full"
              data-testid="browse-services-btn"
            >
              Browse Services
            </Button>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default PaymentCancelPage;
