import { useEffect, useState } from 'react';
import { useAuthStore, useDataStore } from '@/store';
import { generateId } from '@/lib/utils';
import type { User } from '@/types';

// Pages
import LoginPage from '@/pages_backup/LoginPage';
import SignupPage from '@/pages_backup/SignupPage';
import Dashboard from '@/pages_backup/Dashboard';
import ClientsPage from '@/pages_backup/ClientsPage';
import OffersPage from '@/pages_backup/OffersPage';
import MatchPage from '@/pages_backup/MatchPage';
import AIExtractPage from '@/pages_backup/AIExtractPage';
import SentOffersPage from '@/pages_backup/SentOffersPage';
import SettingsPage from '@/pages_backup/SettingsPage';
import AdminPage from '@/pages_backup/AdminPage';

// Components
import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import { Toaster } from '@/components/ui/sonner';
import { toast } from 'sonner';

function App() {
  const { user, isAuthenticated, login, logout } = useAuthStore();
  const { clearAll } = useDataStore();
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [isLoading, setIsLoading] = useState(true);

  // Check for existing session on mount
  useEffect(() => {
    const checkSession = () => {
      const savedUser = localStorage.getItem('auth-storage');
      if (savedUser) {
        try {
          const parsed = JSON.parse(savedUser);
          if (parsed.state?.user) {
            login(parsed.state.user);
          }
        } catch (e) {
          console.error('Failed to parse session:', e);
        }
      }
      setIsLoading(false);
    };
    
    checkSession();
  }, [login]);

  // Handle login
  const handleLogin = (email: string, _password: string) => {
    // Demo login - in production, this would validate against the database
    const mockUser: User = {
      id: generateId(),
      email,
      firstName: 'Demo',
      lastName: 'User',
      phone: '+1234567890',
      isApproved: true,
      isAdmin: email === 'info@mukatrade.com',
      subscriptionTier: 'pro',
      freeTrialDays: 14,
      freeTrialStartDate: new Date(),
      features: ['offers', 'matching', 'ai', 'whatsapp'],
      createdAt: new Date(),
    };
    
    login(mockUser);
    toast.success('Welcome back!', {
      description: `Logged in as ${mockUser.firstName} ${mockUser.lastName}`,
    });
  };

  // Handle signup
  const handleSignup = (data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    companyName?: string;
    phone: string;
  }) => {
    // Demo signup - in production, this would create a user in the database
    // and send an email to admin for approval
    toast.success('Account created!', {
      description: 'Your account is pending admin approval. You will receive an email once approved.',
    });
    
    // Send email notification to admin (demo)
    console.log('Admin notification sent to: info@mukatrade.com');
    console.log('New user signup:', data);
  };

  // Handle logout
  const handleLogout = () => {
    logout();
    clearAll();
    toast.info('Logged out successfully');
  };

  // Render current page
  const renderPage = () => {
    if (!isAuthenticated) {
      if (currentPage === 'signup') {
        return <SignupPage onSignup={handleSignup} onLoginClick={() => setCurrentPage('login')} />;
      }
      return <LoginPage onLogin={handleLogin} onSignupClick={() => setCurrentPage('signup')} />;
    }

    // Check if user is approved
    if (!user?.isApproved && !user?.isAdmin) {
      return (
        <div className="flex items-center justify-center min-h-screen p-4">
          <div className="glass-card max-w-md w-full text-center">
            <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center">
              <svg className="w-10 h-10 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gradient-gold mb-4">Account Pending Approval</h2>
            <p className="text-gray-400 mb-6">
              Your account is currently under review. You will receive an email at <span className="text-gold-primary">{user?.email}</span> once your account is approved.
            </p>
            <button onClick={handleLogout} className="btn-tech w-full">
              Sign Out
            </button>
          </div>
        </div>
      );
    }

    switch (currentPage) {
      case 'dashboard':
        return <Dashboard />;
      case 'clients':
        return <ClientsPage />;
      case 'offers':
        return <OffersPage />;
      case 'match':
        return <MatchPage />;
      case 'ai-extract':
        return <AIExtractPage />;
      case 'sent-offers':
        return <SentOffersPage />;
      case 'settings':
        return <SettingsPage />;
      case 'admin':
        return user?.isAdmin ? <AdminPage /> : <Dashboard />;
      default:
        return <Dashboard />;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin w-12 h-12 border-4 border-gold-primary border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {isAuthenticated && user?.isApproved && (
        <>
          <Sidebar 
            currentPage={currentPage} 
            onPageChange={setCurrentPage} 
            onLogout={handleLogout}
            isAdmin={user?.isAdmin || false}
          />
          <Header user={user} onPageChange={setCurrentPage} />
        </>
      )}
      
      <main className={`transition-all duration-300 ${isAuthenticated && user?.isApproved ? 'lg:ml-64 pt-16' : ''}`}>
        <div className="p-4 lg:p-6">
          {renderPage()}
        </div>
      </main>
      
      <Toaster 
        position="top-right" 
        toastOptions={{
          style: {
            background: 'rgba(10, 10, 15, 0.95)',
            border: '1px solid rgba(255, 215, 0, 0.2)',
            color: '#fff',
          },
        }}
      />
    </div>
  );
}

export default App;
