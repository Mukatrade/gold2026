import { useState, useEffect } from 'react';
import { 
  Search, 
  Check,
  X,
  Send,
  MessageSquare
} from 'lucide-react';
import { useDataStore, useMatchStore } from '@/store';
import { 
  cn, 
  findMatches, 
  getMatchScoreClass,
  generateWhatsAppLink,
  generateDefaultMessageTemplate,
  fillMessageTemplate
} from '@/lib/utils';
import { toast } from 'sonner';
import type { Offer, MatchResult, MessageTemplate } from '@/types';

// Mock data
const mockOffers: Offer[] = [
  {
    id: '1',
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
    createdAt: new Date(Date.now() - 86400000 * 2),
    updatedAt: new Date(),
  },
  {
    id: '2',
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
    createdAt: new Date(Date.now() - 86400000 * 5),
    updatedAt: new Date(),
  },
  {
    id: '3',
    userId: 'user1',
    offerNumber: 'SO000226',
    clientId: '3',
    clientName: 'Maria Garcia',
    clientType: 'seller',
    type: 'sell',
    refineries: ['R002'],
    refineryNames: ['Valcambi'],
    quantity: 30,
    pricePerKg: 64800,
    country: 'Switzerland',
    shipmentTerms: 'FOB',
    commission: 2,
    commissionType: 'percent',
    status: 'active',
    createdAt: new Date(Date.now() - 86400000 * 3),
    updatedAt: new Date(),
  },
  {
    id: '4',
    userId: 'user1',
    offerNumber: 'BO000226',
    clientId: '4',
    clientName: 'David Chen',
    clientType: 'buyer',
    type: 'buy',
    refineries: ['R003'],
    refineryNames: ['Emirates Gold'],
    quantity: 200,
    pricePerKg: 64200,
    country: 'UAE',
    shipmentTerms: 'Cash and Carry',
    commission: 0.5,
    commissionType: 'percent',
    status: 'active',
    createdAt: new Date(Date.now() - 86400000 * 1),
    updatedAt: new Date(),
  },
];

const mockTemplates: MessageTemplate[] = [
  {
    id: '1',
    userId: 'user1',
    name: 'Default Buy Match',
    template: generateDefaultMessageTemplate('buy'),
    isDefault: true,
    createdAt: new Date(),
  },
  {
    id: '2',
    userId: 'user1',
    name: 'Default Sell Match',
    template: generateDefaultMessageTemplate('sell'),
    isDefault: false,
    createdAt: new Date(),
  },
];

export default function MatchPage() {
  const { offers, setOffers, setMatchResults } = useDataStore();
  const { results, setResults } = useMatchStore();
  const [selectedOffer, setSelectedOffer] = useState<Offer | null>(null);
  const [showSendModal, setShowSendModal] = useState(false);
  const [selectedMatch, setSelectedMatch] = useState<MatchResult | null>(null);
  const [messageTemplate, setMessageTemplate] = useState('');
  const [customMessage, setCustomMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Filter states
  const [filterRefinery, setFilterRefinery] = useState('');
  const [filterShipment, setFilterShipment] = useState('');
  const [filterCountry, setFilterCountry] = useState('');

  useEffect(() => {
    const loadData = async () => {
      await new Promise(resolve => setTimeout(resolve, 500));
      setOffers(mockOffers);
      setIsLoading(false);
    };
    loadData();
  }, [setOffers]);

  const handleFindMatches = () => {
    if (!selectedOffer) {
      toast.error('Please select an offer to find matches');
      return;
    }

    const matchCriteria = {
      refinery: filterRefinery || undefined,
      shipmentTerms: filterShipment as any || undefined,
      country: filterCountry || undefined,
    };

    const targetOffers = offers.filter(o => 
      o.id !== selectedOffer.id && 
      o.type !== selectedOffer.type &&
      o.status === 'active'
    );

    const matches = findMatches(selectedOffer, targetOffers, matchCriteria);
    setResults(matches);
    setMatchResults(matches);

    if (matches.length === 0) {
      toast.info('No matches found with current criteria');
    } else {
      toast.success(`Found ${matches.length} potential matches!`);
    }
  };

  const handleSendOffer = (match: MatchResult) => {
    setSelectedMatch(match);
    const template = selectedOffer?.type === 'buy' 
      ? mockTemplates[0].template 
      : mockTemplates[1].template;
    setMessageTemplate(template);
    
    const filledMessage = fillMessageTemplate(template, {
      clientName: selectedOffer?.clientName || '',
      quantity: match.offer.quantity.toString(),
      pricePerKg: match.offer.pricePerKg.toLocaleString(),
      refinery: match.offer.refineryNames?.[0] || '',
      country: match.offer.country,
      shipmentTerms: match.offer.shipmentTerms,
      commission: match.offer.commission.toString(),
      offerNumber: match.offer.offerNumber,
      mediatorName: 'Demo User',
    });
    
    setCustomMessage(filledMessage);
    setShowSendModal(true);
  };

  const handleSendWhatsApp = () => {
    if (!selectedOffer || !selectedMatch) return;

    // For demo, use a placeholder phone
    const whatsappLink = generateWhatsAppLink('+971501112222', customMessage);
    window.open(whatsappLink, '_blank');
    
    toast.success('Opening WhatsApp...');
    setShowSendModal(false);
  };

  const getAllRefineries = () => {
    const refinerySet = new Set<string>();
    offers.forEach(offer => {
      offer.refineryNames?.forEach(r => refinerySet.add(r));
    });
    return Array.from(refinerySet);
  };

  const getAllCountries = () => {
    const countrySet = new Set<string>();
    offers.forEach(offer => countrySet.add(offer.country));
    return Array.from(countrySet);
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
      <div>
        <h1 className="text-3xl font-bold text-white">Find Matches</h1>
        <p className="text-gray-400 mt-1">Match buyers with sellers based on your criteria</p>
      </div>

      {/* Step 1: Select Source Offer */}
      <div className="glass-card">
        <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <span className="w-8 h-8 rounded-full bg-gold-primary text-black flex items-center justify-center text-sm font-bold">1</span>
          Select Your Offer
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {offers.filter(o => o.status === 'active').map((offer) => (
            <button
              key={offer.id}
              onClick={() => setSelectedOffer(offer)}
              className={cn(
                "p-4 rounded-xl border-2 text-left transition-all",
                selectedOffer?.id === offer.id
                  ? "border-gold-primary bg-gold-primary/10"
                  : "border-white/10 bg-white/5 hover:border-white/20"
              )}
            >
              <div className="flex items-center justify-between mb-2">
                <span className={cn(
                  "text-xs px-2 py-0.5 rounded-full",
                  offer.type === 'buy' 
                    ? "bg-tech-blue/20 text-tech-blue" 
                    : "bg-gold-primary/20 text-gold-primary"
                )}>
                  {offer.type.toUpperCase()}
                </span>
                <span className="text-xs text-gray-500">{offer.offerNumber}</span>
              </div>
              <p className="font-medium text-white">{offer.clientName}</p>
              <p className="text-sm text-gray-400 mt-1">
                {offer.quantity} kg @ ${offer.pricePerKg.toLocaleString()}/kg
              </p>
              <div className="flex flex-wrap gap-1 mt-2">
                {offer.refineryNames?.slice(0, 2).map(r => (
                  <span key={r} className="text-xs text-gray-500">{r}</span>
                ))}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Step 2: Set Criteria */}
      {selectedOffer && (
        <div className="glass-card">
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <span className="w-8 h-8 rounded-full bg-gold-primary text-black flex items-center justify-center text-sm font-bold">2</span>
            Set Matching Criteria
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Refinery
              </label>
              <select
                value={filterRefinery}
                onChange={(e) => setFilterRefinery(e.target.value)}
                className="input-gold w-full"
              >
                <option value="">Any Refinery</option>
                {getAllRefineries().map((refinery) => (
                  <option key={refinery} value={refinery}>
                    {refinery}
                  </option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Shipment Terms
              </label>
              <select
                value={filterShipment}
                onChange={(e) => setFilterShipment(e.target.value)}
                className="input-gold w-full"
              >
                <option value="">Any Terms</option>
                <option value="Cash and Carry">Cash and Carry</option>
                <option value="CIF">CIF</option>
                <option value="FOB">FOB</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Country
              </label>
              <select
                value={filterCountry}
                onChange={(e) => setFilterCountry(e.target.value)}
                className="input-gold w-full"
              >
                <option value="">Any Country</option>
                {getAllCountries().map((country) => (
                  <option key={country} value={country}>
                    {country}
                  </option>
                ))}
              </select>
            </div>
          </div>
          
          <button
            onClick={handleFindMatches}
            className="btn-gold flex items-center gap-2"
          >
            <Search className="w-5 h-5" />
            Find Matches
          </button>
        </div>
      )}

      {/* Step 3: View Matches */}
      {results.length > 0 && (
        <div className="glass-card">
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <span className="w-8 h-8 rounded-full bg-gold-primary text-black flex items-center justify-center text-sm font-bold">3</span>
            Matching Results ({results.length} found)
          </h2>
          
          <div className="space-y-4">
            {results.map((match, index) => (
              <div 
                key={match.offer.id}
                className="p-4 rounded-xl bg-white/5 border border-white/10 hover:border-gold-primary/30 transition-colors"
              >
                <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                  {/* Match Score */}
                  <div className="flex items-center gap-3">
                    <div className={cn("match-score", getMatchScoreClass(match.matchScore))}>
                      {match.matchScore}%
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Match Score</p>
                      <p className="text-xs text-gray-400">Rank #{index + 1}</p>
                    </div>
                  </div>
                  
                  {/* Offer Details */}
                  <div className="flex-1 grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <p className="text-xs text-gray-500">Client</p>
                      <p className="font-medium text-white">{match.offer.clientName}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Quantity</p>
                      <p className="font-medium text-white">{match.offer.quantity} kg</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Price</p>
                      <p className="font-medium text-white">${match.offer.pricePerKg.toLocaleString()}/kg</p>
                      {match.priceDifference !== undefined && match.priceDifference > 0 && (
                        <p className="text-xs text-gray-400">
                          Diff: ${match.priceDifference.toLocaleString()}
                        </p>
                      )}
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Terms</p>
                      <p className="font-medium text-white">{match.offer.shipmentTerms}</p>
                      <p className="text-xs text-gray-400">{match.offer.country}</p>
                    </div>
                  </div>
                  
                  {/* Matching Criteria */}
                  <div className="flex flex-wrap gap-2">
                    {match.matchingCriteria.map((criteria) => (
                      <span 
                        key={criteria} 
                        className="text-xs px-2 py-1 rounded-full bg-gold-primary/20 text-gold-primary"
                      >
                        <Check className="w-3 h-3 inline mr-1" />
                        {criteria}
                      </span>
                    ))}
                  </div>
                  
                  {/* Actions */}
                  <button
                    onClick={() => handleSendOffer(match)}
                    className="btn-gold flex items-center gap-2"
                  >
                    <Send className="w-4 h-4" />
                    Send
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Send Offer Modal */}
      {showSendModal && selectedMatch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="glass-card w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-white">Send Offer via WhatsApp</h2>
              <button
                onClick={() => setShowSendModal(false)}
                className="p-2 rounded-lg hover:bg-white/10 text-gray-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              {/* Match Info */}
              <div className="p-4 rounded-xl bg-white/5">
                <div className="flex items-center gap-3 mb-3">
                  <div className={cn("match-score", getMatchScoreClass(selectedMatch.matchScore))}>
                    {selectedMatch.matchScore}%
                  </div>
                  <div>
                    <p className="font-medium text-white">{selectedMatch.offer.clientName}</p>
                    <p className="text-sm text-gray-400">
                      {selectedMatch.offer.quantity} kg @ ${selectedMatch.offer.pricePerKg.toLocaleString()}/kg
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {selectedMatch.matchingCriteria.map((criteria) => (
                    <span key={criteria} className="text-xs px-2 py-1 rounded-full bg-gold-primary/20 text-gold-primary">
                      {criteria}
                    </span>
                  ))}
                </div>
              </div>

              {/* Message Template */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Message Template
                </label>
                <select
                  value={messageTemplate}
                  onChange={(e) => {
                    setMessageTemplate(e.target.value);
                    setCustomMessage(fillMessageTemplate(e.target.value, {
                      clientName: selectedOffer?.clientName || '',
                      quantity: selectedMatch.offer.quantity.toString(),
                      pricePerKg: selectedMatch.offer.pricePerKg.toLocaleString(),
                      refinery: selectedMatch.offer.refineryNames?.[0] || '',
                      country: selectedMatch.offer.country,
                      shipmentTerms: selectedMatch.offer.shipmentTerms,
                      commission: selectedMatch.offer.commission.toString(),
                      offerNumber: selectedMatch.offer.offerNumber,
                      mediatorName: 'Demo User',
                    }));
                  }}
                  className="input-gold w-full"
                >
                  {mockTemplates.map((t) => (
                    <option key={t.id} value={t.template}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Custom Message */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Message
                </label>
                <textarea
                  value={customMessage}
                  onChange={(e) => setCustomMessage(e.target.value)}
                  rows={8}
                  className="input-gold w-full resize-none font-mono text-sm"
                />
                <p className="mt-1 text-xs text-gray-500">
                  You can edit the message before sending
                </p>
              </div>

              {/* Buttons */}
              <div className="flex gap-4 pt-4">
                <button
                  onClick={() => setShowSendModal(false)}
                  className="btn-tech flex-1"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSendWhatsApp}
                  className="btn-gold flex-1 flex items-center justify-center gap-2"
                >
                  <MessageSquare className="w-5 h-5" />
                  Open WhatsApp
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
