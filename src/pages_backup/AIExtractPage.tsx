import { useState } from 'react';
import { 
  Bot, 
  MessageSquare, 
  Sparkles, 
  Check, 
  AlertCircle,
  ArrowRight,
  RefreshCw,
  X
} from 'lucide-react';
import { 
  cn, 
  extractOfferFromMessage
} from '@/lib/utils';
import { toast } from 'sonner';
import type { AIExtractedOffer, Client } from '@/types';

// Sample WhatsApp messages for demo
const sampleMessages = [
  `Hi, this is John from Dubai. I'm looking to buy 50kg of gold from PAMP Suisse or Valcambi refinery. My budget is $65,000 per kg. Need CIF delivery to UAE. Commission 1.5%. Please let me know if you have any offers.`,
  
  `Hello, Ahmed here. I have 100kg Emirates Gold available for sale at $64,500/kg. FOB Dubai. Commission 1%. Looking for serious buyers. Contact me ASAP.`,
  
  `Maria from Spain. Want to purchase 25kg Perth Mint gold. Price around $65,500/kg. Cash and Carry in Switzerland. 2% commission.`,
];

export default function AIExtractPage() {
  const [inputMessage, setInputMessage] = useState('');
  const [extractedOffer, setExtractedOffer] = useState<AIExtractedOffer | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedClient, setSelectedClient] = useState('');

  // Mock clients for selection
  const mockClients: Client[] = [
    { id: '1', userId: 'user1', type: 'buyer', firstName: 'John', lastName: 'Smith', phone: '+971501112222', country: 'UAE', createdAt: new Date(), updatedAt: new Date() },
    { id: '2', userId: 'user1', type: 'seller', firstName: 'Ahmed', lastName: 'Hassan', phone: '+971502223333', country: 'UAE', createdAt: new Date(), updatedAt: new Date() },
    { id: '3', userId: 'user1', type: 'buyer', firstName: 'Maria', lastName: 'Garcia', phone: '+34911222333', country: 'Spain', createdAt: new Date(), updatedAt: new Date() },
  ];

  const handleExtract = async () => {
    if (!inputMessage.trim()) {
      toast.error('Please enter a WhatsApp message');
      return;
    }

    setIsProcessing(true);
    
    // Simulate AI processing
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const extracted = extractOfferFromMessage(inputMessage);
    setExtractedOffer(extracted);
    
    if (extracted.confidence >= 70) {
      toast.success(`Extracted with ${extracted.confidence}% confidence!`);
    } else if (extracted.confidence >= 40) {
      toast.warning(`Partial extraction (${extracted.confidence}%). Please review and fill missing fields.`);
    } else {
      toast.error('Could not extract offer details. Please try again or enter manually.');
    }
    
    setIsProcessing(false);
  };

  const handleUseSample = (index: number) => {
    setInputMessage(sampleMessages[index]);
    setExtractedOffer(null);
  };

  const handleCreateOffer = () => {
    if (!extractedOffer) return;
    
    if (extractedOffer.missingFields.length > 0) {
      toast.warning('Please fill in all required fields before creating the offer');
      return;
    }
    
    setShowCreateModal(true);
  };

  const handleConfirmCreate = () => {
    // Create offer logic here
    toast.success('Offer created successfully from WhatsApp message!');
    setShowCreateModal(false);
    setInputMessage('');
    setExtractedOffer(null);
    setSelectedClient('');
  };

  const getFieldStatus = (value: any): 'success' | 'warning' | 'error' => {
    if (value) return 'success';
    return 'error';
  };

  const FieldBadge = ({ label, value }: { label: string; value: any }) => {
    const status = getFieldStatus(value);
    
    return (
      <div className={cn(
        "flex items-center gap-3 p-3 rounded-xl border",
        status === 'success' 
          ? "bg-green-500/10 border-green-500/30" 
          : "bg-red-500/10 border-red-500/30"
      )}>
        <div className={cn(
          "w-10 h-10 rounded-lg flex items-center justify-center",
          status === 'success' ? "bg-green-500/20" : "bg-red-500/20"
        )}>
          {status === 'success' ? (
            <Check className="w-5 h-5 text-green-400" />
          ) : (
            <AlertCircle className="w-5 h-5 text-red-400" />
          )}
        </div>
        <div className="flex-1">
          <p className="text-xs text-gray-500">{label}</p>
          <p className={cn(
            "font-medium",
            status === 'success' ? "text-white" : "text-red-400"
          )}>
            {value || 'Not detected'}
          </p>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center gap-3">
            <Bot className="w-8 h-8 text-gold-primary" />
            AI Offer Extract
          </h1>
          <p className="text-gray-400 mt-1">
            Extract offer details from WhatsApp messages automatically
          </p>
        </div>
      </div>

      {/* Sample Messages */}
      <div className="glass-card">
        <h3 className="text-sm font-medium text-gray-300 mb-3">Try with a sample message:</h3>
        <div className="flex flex-wrap gap-2">
          {sampleMessages.map((_, index) => (
            <button
              key={index}
              onClick={() => handleUseSample(index)}
              className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-sm text-gray-300 hover:text-white transition-colors border border-white/10"
            >
              Sample {index + 1}
            </button>
          ))}
        </div>
      </div>

      {/* Input Section */}
      <div className="glass-card">
        <div className="flex items-center gap-3 mb-4">
          <MessageSquare className="w-5 h-5 text-gold-primary" />
          <h2 className="text-lg font-semibold text-white">Paste WhatsApp Message</h2>
        </div>
        
        <textarea
          value={inputMessage}
          onChange={(e) => {
            setInputMessage(e.target.value);
            if (extractedOffer) setExtractedOffer(null);
          }}
          placeholder="Paste your WhatsApp message here... The AI will automatically extract offer details like quantity, price, refinery, and terms."
          rows={6}
          className="input-gold w-full resize-none mb-4"
        />
        
        <div className="flex gap-3">
          <button
            onClick={handleExtract}
            disabled={isProcessing || !inputMessage.trim()}
            className="btn-gold flex items-center gap-2 disabled:opacity-50"
          >
            {isProcessing ? (
              <>
                <RefreshCw className="w-5 h-5 animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                Extract Offer
              </>
            )}
          </button>
          
          {inputMessage && (
            <button
              onClick={() => {
                setInputMessage('');
                setExtractedOffer(null);
              }}
              className="btn-tech"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Extraction Results */}
      {extractedOffer && (
        <div className="glass-card">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className={cn(
                "w-12 h-12 rounded-xl flex items-center justify-center",
                extractedOffer.confidence >= 70 ? "bg-green-500/20" :
                extractedOffer.confidence >= 40 ? "bg-yellow-500/20" : "bg-red-500/20"
              )}>
                <Sparkles className={cn(
                  "w-6 h-6",
                  extractedOffer.confidence >= 70 ? "text-green-400" :
                  extractedOffer.confidence >= 40 ? "text-yellow-400" : "text-red-400"
                )} />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-white">Extraction Results</h2>
                <p className={cn(
                  "text-sm",
                  extractedOffer.confidence >= 70 ? "text-green-400" :
                  extractedOffer.confidence >= 40 ? "text-yellow-400" : "text-red-400"
                )}>
                  Confidence: {extractedOffer.confidence}%
                </p>
              </div>
            </div>
            
            {extractedOffer.missingFields.length === 0 && (
              <button
                onClick={handleCreateOffer}
                className="btn-gold flex items-center gap-2"
              >
                Create Offer
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Extracted Fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
            <FieldBadge 
              label="Client Type" 
              value={extractedOffer.clientType?.toUpperCase()} 
            />
            <FieldBadge 
              label="Client Name" 
              value={extractedOffer.clientName} 
            />
            <FieldBadge 
              label="Quantity" 
              value={extractedOffer.quantity ? `${extractedOffer.quantity} kg` : null} 
            />
            <FieldBadge 
              label="Price per kg (USD)" 
              value={extractedOffer.pricePerKg ? `$${extractedOffer.pricePerKg.toLocaleString()}` : null} 
            />
            <FieldBadge 
              label="Country" 
              value={extractedOffer.country} 
            />
            <FieldBadge 
              label="Shipment Terms" 
              value={extractedOffer.shipmentTerms} 
            />
            <FieldBadge 
              label="Commission" 
              value={extractedOffer.commission ? `${extractedOffer.commission}${extractedOffer.commissionType === 'percent' ? '%' : '$'}` : null} 
            />
            <FieldBadge 
              label="Refineries" 
              value={extractedOffer.refineries?.join(', ')} 
            />
          </div>

          {/* Missing Fields */}
          {extractedOffer.missingFields.length > 0 && (
            <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30">
              <div className="flex items-center gap-2 mb-3">
                <AlertCircle className="w-5 h-5 text-red-400" />
                <h3 className="font-medium text-red-400">Missing Fields</h3>
              </div>
              <p className="text-sm text-gray-400 mb-3">
                The following fields could not be detected. Please review the message and try again, or create the offer manually.
              </p>
              <div className="flex flex-wrap gap-2">
                {extractedOffer.missingFields.map((field) => (
                  <span 
                    key={field} 
                    className="px-3 py-1 rounded-full bg-red-500/20 text-red-400 text-sm"
                  >
                    {field}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Comments */}
          {extractedOffer.comments && (
            <div className="mt-4 p-4 rounded-xl bg-white/5">
              <p className="text-xs text-gray-500 mb-1">Extracted Comments</p>
              <p className="text-sm text-gray-300">{extractedOffer.comments}</p>
            </div>
          )}
        </div>
      )}

      {/* How it Works */}
      <div className="glass-card">
        <h2 className="text-lg font-semibold text-white mb-4">How It Works</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gold-primary/20 flex items-center justify-center">
              <span className="text-2xl font-bold text-gold-primary">1</span>
            </div>
            <h3 className="font-medium text-white mb-2">Paste Message</h3>
            <p className="text-sm text-gray-400">
              Copy and paste your WhatsApp conversation containing the offer details
            </p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gold-primary/20 flex items-center justify-center">
              <span className="text-2xl font-bold text-gold-primary">2</span>
            </div>
            <h3 className="font-medium text-white mb-2">AI Extraction</h3>
            <p className="text-sm text-gray-400">
              Our AI analyzes the message and extracts key information like quantity, price, and terms
            </p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gold-primary/20 flex items-center justify-center">
              <span className="text-2xl font-bold text-gold-primary">3</span>
            </div>
            <h3 className="font-medium text-white mb-2">Create Offer</h3>
            <p className="text-sm text-gray-400">
              Review the extracted data and create the offer with one click
            </p>
          </div>
        </div>
      </div>

      {/* Create Offer Modal */}
      {showCreateModal && extractedOffer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="glass-card w-full max-w-md">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-white">Create Offer</h2>
              <button
                onClick={() => setShowCreateModal(false)}
                className="p-2 rounded-lg hover:bg-white/10 text-gray-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-white/5">
                <p className="text-sm text-gray-400 mb-1">Offer Summary</p>
                <div className="space-y-2 text-sm">
                  <p className="text-white">
                    <span className="text-gray-500">Type:</span>{' '}
                    {extractedOffer.clientType?.toUpperCase() || 'Unknown'}
                  </p>
                  <p className="text-white">
                    <span className="text-gray-500">Quantity:</span>{' '}
                    {extractedOffer.quantity} kg
                  </p>
                  <p className="text-white">
                    <span className="text-gray-500">Price:</span>{' '}
                    ${extractedOffer.pricePerKg?.toLocaleString()}/kg
                  </p>
                  <p className="text-white">
                    <span className="text-gray-500">Terms:</span>{' '}
                    {extractedOffer.shipmentTerms}
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Select Client *
                </label>
                <select
                  value={selectedClient}
                  onChange={(e) => setSelectedClient(e.target.value)}
                  className="input-gold w-full"
                >
                  <option value="">Select a client</option>
                  {mockClients
                    .filter(c => c.type === (extractedOffer.clientType === 'buyer' ? 'buyer' : 'seller'))
                    .map((client) => (
                      <option key={client.id} value={client.id}>
                        {client.firstName} {client.lastName}
                      </option>
                    ))}
                </select>
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="btn-tech flex-1"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirmCreate}
                  disabled={!selectedClient}
                  className="btn-gold flex-1 disabled:opacity-50"
                >
                  Create Offer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
