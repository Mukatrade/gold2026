import { useEffect, useState } from 'react';
import { 
  Users, 
  FileText, 
  Search, 
  Send, 
  TrendingUp, 
  TrendingDown,
  Clock,
  ArrowRight,
  Sparkles,
  Bot
} from 'lucide-react';
import { useAuthStore, useDataStore } from '@/store';
import { 
  getRelativeTime
} from '@/lib/utils';
import { toast } from 'sonner';
import type { DashboardStats, Offer } from '@/types';

// Mock data for demo
const mockStats: DashboardStats = {
  totalBuyers: 12,
  totalSellers: 8,
  totalOffers: 45,
  activeOffers: 32,
  matchesFound: 18,
  offersSent: 24,
  pendingFollowUps: 6,
};

const mockRecentOffers: Offer[] = [
  {
    id: '1',
    userId: 'user1',
    offerNumber: 'BO000126',
    clientId: 'client1',
    clientName: 'John Smith',
    clientType: 'buyer',
    type: 'buy',
    refineries: ['PAMP Suisse', 'Valcambi'],
    refineryNames: ['PAMP Suisse', 'Valcambi'],
    quantity: 50,
    pricePerKg: 65000,
    country: 'UAE',
    shipmentTerms: 'CIF',
    commission: 1.5,
    commissionType: 'percent',
    status: 'active',
    createdAt: new Date(Date.now() - 86400000 * 2),
    updatedAt: new Date(),
  },
  {
    id: '2',
    userId: 'user1',
    offerNumber: 'SO000326',
    clientId: 'client2',
    clientName: 'Ahmed Hassan',
    clientType: 'seller',
    type: 'sell',
    refineries: ['Emirates Gold'],
    refineryNames: ['Emirates Gold'],
    quantity: 100,
    pricePerKg: 64500,
    country: 'UAE',
    shipmentTerms: 'FOB',
    commission: 1,
    commissionType: 'percent',
    status: 'active',
    createdAt: new Date(Date.now() - 86400000 * 5),
    updatedAt: new Date(),
  },
  {
    id: '3',
    userId: 'user1',
    offerNumber: 'BO000226',
    clientId: 'client3',
    clientName: 'Maria Garcia',
    clientType: 'buyer',
    type: 'buy',
    refineries: ['Perth Mint'],
    refineryNames: ['Perth Mint'],
    quantity: 25,
    pricePerKg: 65500,
    country: 'Switzerland',
    shipmentTerms: 'Cash and Carry',
    commission: 2,
    commissionType: 'percent',
    status: 'sent',
    createdAt: new Date(Date.now() - 86400000 * 7),
    updatedAt: new Date(),
  },
];

const mockRecentMatches = [
  {
    id: '1',
    buyerOffer: mockRecentOffers[0],
    sellerOffer: mockRecentOffers[1],
    matchScore: 85,
    matchedOn: ['Refinery', 'Country', 'Price Range'],
    createdAt: new Date(Date.now() - 86400000),
  },
];

export default function Dashboard() {
  const { user } = useAuthStore();
  const { setDashboardStats, setOffers } = useDataStore();
  const [stats, setStats] = useState<DashboardStats>(mockStats);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate loading data
    const loadData = async () => {
      await new Promise(resolve => setTimeout(resolve, 1000));
      setStats(mockStats);
      setDashboardStats(mockStats);
      setOffers(mockRecentOffers);
      setIsLoading(false);
    };
    
    loadData();
  }, [setDashboardStats, setOffers]);

  const quickActions = [
    {
      id: 'add-client',
      label: 'Add Client',
      description: 'Register a new buyer or seller',
      icon: Users,
      color: 'from-blue-500 to-cyan-500',
      onClick: () => toast.info('Navigate to Clients page to add a new client'),
    },
    {
      id: 'add-offer',
      label: 'Create Offer',
      description: 'Add a new buy or sell offer',
      icon: FileText,
      color: 'from-gold-primary to-orange-500',
      onClick: () => toast.info('Navigate to Offers page to create a new offer'),
    },
    {
      id: 'find-matches',
      label: 'Find Matches',
      description: 'Match buyers with sellers',
      icon: Search,
      color: 'from-purple-500 to-pink-500',
      onClick: () => toast.info('Navigate to Match page to find matches'),
    },
    {
      id: 'ai-extract',
      label: 'AI Extract',
      description: 'Extract offers from WhatsApp',
      icon: Bot,
      color: 'from-green-500 to-emerald-500',
      onClick: () => toast.info('Navigate to AI Extract page'),
    },
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin w-12 h-12 border-4 border-gold-primary border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="glass-card relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-gold-primary/20 to-transparent rounded-full blur-3xl"></div>
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <Sparkles className="w-6 h-6 text-gold-primary" />
            <span className="text-gold-primary font-medium">Welcome to MukaTrade</span>
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">
            Hello, {user?.firstName} {user?.lastName}
          </h1>
          <p className="text-gray-400 max-w-xl">
            Manage your gold sourcing business efficiently. You have {stats.pendingFollowUps} pending follow-ups 
            and {stats.activeOffers} active offers.
          </p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center">
              <Users className="w-6 h-6 text-blue-400" />
            </div>
            <span className="text-xs text-green-400 flex items-center gap-1">
              <TrendingUp className="w-3 h-3" />
              +12%
            </span>
          </div>
          <p className="text-3xl font-bold text-white">{stats.totalBuyers + stats.totalSellers}</p>
          <p className="text-sm text-gray-400">Total Clients</p>
          <div className="mt-3 flex gap-4 text-xs">
            <span className="text-gray-500">{stats.totalBuyers} Buyers</span>
            <span className="text-gray-500">{stats.totalSellers} Sellers</span>
          </div>
        </div>

        <div className="glass-card">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 rounded-xl bg-gold-primary/20 flex items-center justify-center">
              <FileText className="w-6 h-6 text-gold-primary" />
            </div>
            <span className="text-xs text-green-400 flex items-center gap-1">
              <TrendingUp className="w-3 h-3" />
              +8%
            </span>
          </div>
          <p className="text-3xl font-bold text-white">{stats.totalOffers}</p>
          <p className="text-sm text-gray-400">Total Offers</p>
          <div className="mt-3 flex gap-4 text-xs">
            <span className="text-gray-500">{stats.activeOffers} Active</span>
            <span className="text-gray-500">{stats.totalOffers - stats.activeOffers} Closed</span>
          </div>
        </div>

        <div className="glass-card">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center">
              <Search className="w-6 h-6 text-purple-400" />
            </div>
            <span className="text-xs text-green-400 flex items-center gap-1">
              <TrendingUp className="w-3 h-3" />
              +24%
            </span>
          </div>
          <p className="text-3xl font-bold text-white">{stats.matchesFound}</p>
          <p className="text-sm text-gray-400">Matches Found</p>
          <div className="mt-3 text-xs text-gray-500">
            This month
          </div>
        </div>

        <div className="glass-card">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 rounded-xl bg-green-500/20 flex items-center justify-center">
              <Send className="w-6 h-6 text-green-400" />
            </div>
            <span className="text-xs text-red-400 flex items-center gap-1">
              <TrendingDown className="w-3 h-3" />
              -5%
            </span>
          </div>
          <p className="text-3xl font-bold text-white">{stats.offersSent}</p>
          <p className="text-sm text-gray-400">Offers Sent</p>
          <div className="mt-3 text-xs text-gray-500">
            Via WhatsApp
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-xl font-semibold text-white mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.id}
                onClick={action.onClick}
                className="glass-card text-left hover:border-gold-primary/30 transition-all duration-300 group"
              >
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${action.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="font-semibold text-white mb-1">{action.label}</h3>
                <p className="text-sm text-gray-400">{action.description}</p>
                <div className="mt-4 flex items-center text-gold-primary text-sm opacity-0 group-hover:opacity-100 transition-opacity">
                  <span>Get Started</span>
                  <ArrowRight className="w-4 h-4 ml-1" />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Offers */}
        <div className="glass-card">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-white">Recent Offers</h2>
            <button className="text-sm text-gold-primary hover:text-gold-light flex items-center gap-1">
              View All
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          
          <div className="space-y-4">
            {mockRecentOffers.map((offer) => (
              <div 
                key={offer.id}
                className="p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors cursor-pointer"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className={offer.type === 'buy' ? 'badge-tech' : 'badge-gold'}>
                        {offer.type === 'buy' ? 'BUY' : 'SELL'}
                      </span>
                      <span className="text-sm text-gray-400">{offer.offerNumber}</span>
                    </div>
                    <p className="font-medium text-white">{offer.clientName}</p>
                    <p className="text-sm text-gray-400">
                      {offer.quantity} kg @ ${offer.pricePerKg.toLocaleString()}/kg
                    </p>
                  </div>
                  <div className="text-right">
                    <span className={offer.status === 'active' ? 'status-active' : 'status-pending'}>
                      {offer.status}
                    </span>
                    <p className="text-xs text-gray-500 mt-2 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {getRelativeTime(offer.createdAt)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Matches */}
        <div className="glass-card">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-white">Recent Matches</h2>
            <button className="text-sm text-gold-primary hover:text-gold-light flex items-center gap-1">
              View All
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          
          <div className="space-y-4">
            {mockRecentMatches.map((match) => (
              <div 
                key={match.id}
                className="p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="match-score match-score-high">
                      {match.matchScore}%
                    </span>
                    <span className="text-sm text-gray-400">Match Score</span>
                  </div>
                  <span className="text-xs text-gray-500">
                    {getRelativeTime(match.createdAt)}
                  </span>
                </div>
                
                <div className="grid grid-cols-2 gap-4 mb-3">
                  <div className="p-3 rounded-lg bg-blue-500/10 border border-blue-500/20">
                    <p className="text-xs text-blue-400 mb-1">BUYER</p>
                    <p className="font-medium text-white text-sm">{match.buyerOffer.clientName}</p>
                    <p className="text-xs text-gray-400">{match.buyerOffer.quantity} kg</p>
                  </div>
                  <div className="p-3 rounded-lg bg-gold-primary/10 border border-gold-primary/20">
                    <p className="text-xs text-gold-primary mb-1">SELLER</p>
                    <p className="font-medium text-white text-sm">{match.sellerOffer.clientName}</p>
                    <p className="text-xs text-gray-400">{match.sellerOffer.quantity} kg</p>
                  </div>
                </div>
                
                <div className="flex flex-wrap gap-2">
                  {match.matchedOn.map((criteria) => (
                    <span key={criteria} className="text-xs px-2 py-1 rounded-full bg-white/10 text-gray-300">
                      {criteria}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
