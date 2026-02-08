import { useState, useEffect } from 'react';
import { 
  Send, 
  MessageSquare, 
  Clock, 
  Check, 
  CheckCheck,
  Calendar,
  Phone,
  ArrowRight,
  Search
} from 'lucide-react';
import { cn, formatDate, getRelativeTime } from '@/lib/utils';
import type { SentOffer, Offer } from '@/types';

// Mock data
const mockSentOffers: SentOffer[] = [
  {
    id: '1',
    userId: 'user1',
    offerId: '1',
    clientId: '1',
    clientType: 'buyer',
    sentAt: new Date(Date.now() - 86400000 * 2),
    messageTemplate: 'Default Buy Match',
    customMessage: 'Hi John, I found a matching offer...',
    whatsappNumber: '+971501112222',
    status: 'read',
  },
  {
    id: '2',
    userId: 'user1',
    offerId: '2',
    clientId: '2',
    clientType: 'seller',
    sentAt: new Date(Date.now() - 86400000 * 5),
    messageTemplate: 'Default Sell Match',
    customMessage: 'Hi Ahmed, I have a buyer interested...',
    whatsappNumber: '+971502223333',
    status: 'replied',
    followUpDate: new Date(Date.now() + 86400000),
  },
  {
    id: '3',
    userId: 'user1',
    offerId: '3',
    clientId: '3',
    clientType: 'buyer',
    sentAt: new Date(Date.now() - 86400000 * 1),
    messageTemplate: 'Default Buy Match',
    customMessage: 'Hi Maria, here is the offer you requested...',
    whatsappNumber: '+34911222333',
    status: 'sent',
  },
];

const mockOffers: Record<string, Offer> = {
  '1': {
    id: '1',
    userId: 'user1',
    offerNumber: 'SO000126',
    clientId: '2',
    clientName: 'Ahmed Hassan',
    clientType: 'seller',
    type: 'sell',
    refineries: ['R001'],
    refineryNames: ['PAMP Suisse'],
    quantity: 100,
    pricePerKg: 64500,
    country: 'UAE',
    shipmentTerms: 'CIF',
    commission: 1,
    commissionType: 'percent',
    status: 'active',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  '2': {
    id: '2',
    userId: 'user1',
    offerNumber: 'BO000126',
    clientId: '1',
    clientName: 'John Smith',
    clientType: 'buyer',
    type: 'buy',
    refineries: ['R001', 'R002'],
    refineryNames: ['PAMP Suisse', 'Valcambi'],
    quantity: 50,
    pricePerKg: 65000,
    country: 'UAE',
    shipmentTerms: 'CIF',
    commission: 1.5,
    commissionType: 'percent',
    status: 'active',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
};

export default function SentOffersPage() {
  const [sentOffers, setSentOffers] = useState<SentOffer[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'sent' | 'read' | 'replied' | 'followed_up'>('all');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      await new Promise(resolve => setTimeout(resolve, 500));
      setSentOffers(mockSentOffers);
      setIsLoading(false);
    };
    loadData();
  }, []);

  const filteredOffers = sentOffers.filter(offer => {
    const matchesSearch = 
      offer.whatsappNumber.includes(searchQuery) ||
      mockOffers[offer.offerId]?.offerNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      mockOffers[offer.offerId]?.clientName?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = filterStatus === 'all' || offer.status === filterStatus;
    
    return matchesSearch && matchesStatus;
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'sent':
        return <Send className="w-4 h-4 text-blue-400" />;
      case 'read':
        return <Check className="w-4 h-4 text-green-400" />;
      case 'replied':
        return <MessageSquare className="w-4 h-4 text-gold-primary" />;
      case 'followed_up':
        return <CheckCheck className="w-4 h-4 text-purple-400" />;
      default:
        return <Send className="w-4 h-4 text-gray-400" />;
    }
  };

  const getStatusClass = (status: string) => {
    switch (status) {
      case 'sent':
        return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'read':
        return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'replied':
        return 'bg-gold-primary/20 text-gold-primary border-gold-primary/30';
      case 'followed_up':
        return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
      default:
        return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin w-12 h-12 border-4 border-gold-primary border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Sent Offers</h1>
          <p className="text-gray-400 mt-1">Track offers sent to your clients</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="glass-card text-center">
          <p className="text-3xl font-bold text-white">{sentOffers.length}</p>
          <p className="text-sm text-gray-400">Total Sent</p>
        </div>
        <div className="glass-card text-center">
          <p className="text-3xl font-bold text-blue-400">
            {sentOffers.filter(o => o.status === 'sent').length}
          </p>
          <p className="text-sm text-gray-400">Pending</p>
        </div>
        <div className="glass-card text-center">
          <p className="text-3xl font-bold text-green-400">
            {sentOffers.filter(o => o.status === 'read').length}
          </p>
          <p className="text-sm text-gray-400">Read</p>
        </div>
        <div className="glass-card text-center">
          <p className="text-3xl font-bold text-gold-primary">
            {sentOffers.filter(o => o.status === 'replied').length}
          </p>
          <p className="text-sm text-gray-400">Replied</p>
        </div>
      </div>

      {/* Filters */}
      <div className="glass-card">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search sent offers..."
              className="input-gold w-full pl-12"
            />
          </div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as any)}
            className="input-gold"
          >
            <option value="all">All Status</option>
            <option value="sent">Sent</option>
            <option value="read">Read</option>
            <option value="replied">Replied</option>
            <option value="followed_up">Followed Up</option>
          </select>
        </div>
      </div>

      {/* Sent Offers List */}
      <div className="space-y-4">
        {filteredOffers.map((sentOffer) => {
          const offer = mockOffers[sentOffer.offerId];
          return (
            <div key={sentOffer.id} className="glass-card">
              <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                {/* Status */}
                <div className={cn(
                  "px-4 py-2 rounded-xl border flex items-center gap-2",
                  getStatusClass(sentOffer.status)
                )}>
                  {getStatusIcon(sentOffer.status)}
                  <span className="text-sm font-medium capitalize">{sentOffer.status.replace('_', ' ')}</span>
                </div>

                {/* Offer Info */}
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="badge-gold">{offer?.offerNumber}</span>
                    <span className={cn(
                      "text-xs px-2 py-0.5 rounded-full",
                      offer?.type === 'buy' 
                        ? "bg-tech-blue/20 text-tech-blue" 
                        : "bg-gold-primary/20 text-gold-primary"
                    )}>
                      {offer?.type?.toUpperCase()}
                    </span>
                  </div>
                  <p className="font-medium text-white">{offer?.clientName}</p>
                  <p className="text-sm text-gray-400">
                    {offer?.quantity} kg @ ${offer?.pricePerKg?.toLocaleString()}/kg
                  </p>
                </div>

                {/* Contact */}
                <div className="flex items-center gap-2 text-gray-400">
                  <Phone className="w-4 h-4" />
                  <span className="text-sm">{sentOffer.whatsappNumber}</span>
                </div>

                {/* Date */}
                <div className="flex items-center gap-2 text-gray-400">
                  <Calendar className="w-4 h-4" />
                  <span className="text-sm">{getRelativeTime(sentOffer.sentAt)}</span>
                </div>

                {/* Follow Up */}
                {sentOffer.followUpDate && (
                  <div className="flex items-center gap-2 text-gold-primary">
                    <Clock className="w-4 h-4" />
                    <span className="text-sm">Follow up: {formatDate(sentOffer.followUpDate)}</span>
                  </div>
                )}

                {/* Actions */}
                <button
                  onClick={() => {}}
                  className="btn-tech flex items-center gap-2"
                >
                  View
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {filteredOffers.length === 0 && (
        <div className="glass-card text-center py-12">
          <Send className="w-16 h-16 mx-auto mb-4 text-gray-600" />
          <h3 className="text-xl font-semibold text-white mb-2">No sent offers yet</h3>
          <p className="text-gray-400">
            When you send offers to clients via WhatsApp, they will appear here.
          </p>
        </div>
      )}
    </div>
  );
}
