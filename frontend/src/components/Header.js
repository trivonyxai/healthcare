import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Phone, Menu, X, User, LogOut, Home, Heart, Calendar, Contact } from 'lucide-react';
import { useState } from 'react';

const Header = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <header className="bg-white border-b border-slate-100 sticky top-0 z-50 shadow-sm">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-3" data-testid="header-logo">
            <div className="w-10 h-10 bg-[#1E3A8A] rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-xl">S</span>
            </div>
            <span className="font-bold text-xl text-[#1E3A8A] hidden sm:block" style={{ fontFamily: 'Manrope, sans-serif' }}>
              Sanjeevini Health
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-6">
            <Link 
              to="/" 
              className={`text-sm font-medium transition-colors hover:text-[#1E3A8A] ${
                isActive('/') ? 'text-[#1E3A8A]' : 'text-slate-600'
              }`}
              data-testid="nav-home"
            >
              Home
            </Link>
            <Link 
              to="/services" 
              className={`text-sm font-medium transition-colors hover:text-[#1E3A8A] ${
                isActive('/services') ? 'text-[#1E3A8A]' : 'text-slate-600'
              }`}
              data-testid="nav-services"
            >
              Services
            </Link>
            <Link 
              to="/contact" 
              className={`text-sm font-medium transition-colors hover:text-[#1E3A8A] ${
                isActive('/contact') ? 'text-[#1E3A8A]' : 'text-slate-600'
              }`}
              data-testid="nav-contact"
            >
              Contact
            </Link>
            {user && (
              <Link 
                to="/dashboard" 
                className={`text-sm font-medium transition-colors hover:text-[#1E3A8A] ${
                  isActive('/dashboard') ? 'text-[#1E3A8A]' : 'text-slate-600'
                }`}
                data-testid="nav-dashboard"
              >
                Dashboard
              </Link>
            )}
            {user && user.role === 'admin' && (
              <Link 
                to="/admin" 
                className={`text-sm font-medium transition-colors hover:text-[#1E3A8A] ${
                  isActive('/admin') ? 'text-[#1E3A8A]' : 'text-slate-600'
                }`}
                data-testid="nav-admin"
              >
                Admin
              </Link>
            )}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <a href="tel:9502969469" className="flex items-center gap-2 text-[#E31E24] hover:text-[#c51a1f] transition-colors" data-testid="header-phone">
              <Phone className="w-4 h-4" />
              <span className="text-sm font-semibold">95029 69469</span>
            </a>
            {user ? (
              <div className="flex items-center gap-2">
                <span className="text-sm text-slate-600">Hi, {user.name}</span>
                <Button 
                  onClick={handleLogout} 
                  variant="outline" 
                  size="sm" 
                  className="gap-2"
                  data-testid="header-logout-btn"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </Button>
              </div>
            ) : (
              <div className="flex gap-2">
                <Button 
                  onClick={() => navigate('/login')} 
                  variant="outline" 
                  size="sm"
                  data-testid="header-login-btn"
                >
                  Login
                </Button>
                <Button 
                  onClick={() => navigate('/register')} 
                  size="sm"
                  className="bg-[#1E3A8A] hover:bg-[#1E3A8A]/90"
                  data-testid="header-register-btn"
                >
                  Sign Up
                </Button>
              </div>
            )}
          </div>

          <button 
            className="md:hidden p-2" 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            data-testid="mobile-menu-toggle"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t" data-testid="mobile-menu">
            <nav className="flex flex-col gap-4">
              <Link to="/" className="text-sm font-medium text-slate-600 hover:text-[#1E3A8A]" onClick={() => setMobileMenuOpen(false)}>Home</Link>
              <Link to="/services" className="text-sm font-medium text-slate-600 hover:text-[#1E3A8A]" onClick={() => setMobileMenuOpen(false)}>Services</Link>
              <Link to="/contact" className="text-sm font-medium text-slate-600 hover:text-[#1E3A8A]" onClick={() => setMobileMenuOpen(false)}>Contact</Link>
              {user && (
                <Link to="/dashboard" className="text-sm font-medium text-slate-600 hover:text-[#1E3A8A]" onClick={() => setMobileMenuOpen(false)}>Dashboard</Link>
              )}
              {user && user.role === 'admin' && (
                <Link to="/admin" className="text-sm font-medium text-slate-600 hover:text-[#1E3A8A]" onClick={() => setMobileMenuOpen(false)}>Admin</Link>
              )}
              <div className="pt-4 border-t">
                <a href="tel:9502969469" className="flex items-center gap-2 text-[#E31E24] hover:text-[#c51a1f] transition-colors mb-4">
                  <Phone className="w-4 h-4" />
                  <span className="text-sm font-semibold">95029 69469</span>
                </a>
                {user ? (
                  <Button onClick={handleLogout} variant="outline" className="w-full" size="sm">
                    Logout
                  </Button>
                ) : (
                  <div className="flex flex-col gap-2">
                    <Button onClick={() => { navigate('/login'); setMobileMenuOpen(false); }} variant="outline" className="w-full" size="sm">
                      Login
                    </Button>
                    <Button onClick={() => { navigate('/register'); setMobileMenuOpen(false); }} className="w-full bg-[#1E3A8A] hover:bg-[#1E3A8A]/90" size="sm">
                      Sign Up
                    </Button>
                  </div>
                )}
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
