import { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  Phone, 
  Mail, 
  MapPin, 
  User,
  Edit2,
  Trash2,
  X,
  Eye,
  Archive,
  Send,
  MessageCircle
} from 'lucide-react';
import { useDataStore } from '@/store';
import { 
  cn, 
  generateId, 
  formatDate,
  isValidEmail,
  isValidPhone,
  generateWhatsAppLink,
  fillMessageTemplate
} from '@/lib/utils';
import { toast } from 'sonner';
import type { Client, Introducer, Offer } from '@/types';

// Mock introducers
const mockIntroducers: Introducer[] = [
  { id: '1', userId: 'user1', name: 'Direct Contact', createdAt: new Date() },
  { id: '2', userId: 'user1', name: 'Ahmed Broker', email: 'ahmed@broker.com', phone: '+971501234567', createdAt: new Date() },
  { id: '3', userId: 'user1', name: 'Sarah Network', email: 'sarah@network.com', phone: '+971502345678', createdAt: new Date() },
  { id: '4', userId: 'user1', name: 'Gold Connect', email: 'info@goldconnect.com', phone: '+971503456789', createdAt: new Date() },
];

// Mock clients
const mockClients: Client[] = [
  {
    id: '1',
    userId: 'user1',
    type: 'buyer',
    firstName: 'John',
    lastName: 'Smith',
    introducerId: '2',
    introducerName: 'Ahmed Broker',
    email: 'john.smith@company.com',
    phone: '+971501112222',
    country: 'UAE',
    notes: 'Looking for regular supply',
    whatsappConnected: true,
    profilePicture: null,
    createdAt: new Date(Date.now() - 86400000 * 30),
    updatedAt: new Date(),
  },
  {
    id: '2',
    userId: 'user1',
    type: 'seller',
    firstName: 'Ahmed',
    lastName: 'Hassan',
    introducerId: '1',
    introducerName: 'Direct Contact',
    email: 'ahmed.hassan@gold.ae',
    phone: '+971502223333',
    country: 'UAE',
    notes: 'Has refinery connections',
    whatsappConnected: false,
    profilePicture: null,
    createdAt: new Date(Date.now() - 86400000 * 45),
    updatedAt: new Date(),
  },
  {
    id: '3',
    userId: 'user1',
    type: 'buyer',
    firstName: 'Maria',
    lastName: 'Garcia',
    introducerId: '3',
    introducerName: 'Sarah Network',
    email: 'maria.garcia@trading.es',
    phone: '+34911222333',
    country: 'Spain',
    notes: 'European buyer',
    whatsappConnected: true,
    profilePicture: null,
    createdAt: new Date(Date.now() - 86400000 * 15),
    updatedAt: new Date(),
  },
];

// Mock offers for clients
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
    commission: 500,
    commissionType: 'fixed',
    status: 'active',
    createdAt: new Date(Date.now() - 86400000 * 2),
    updatedAt: new Date(),
  },
  {
    id: '2',
    userId: 'user1',
    offerNumber: 'BO000226',
    clientId: '1',
    clientName: 'John Smith',
    clientType: 'buyer',
    type: 'buy',
    refineries: ['R003'],
    refineryNames: ['Emirates Gold'],
    quantity: 100,
    pricePerKg: 64500,
    country: 'UAE',
    shipmentTerms: 'FOB',
    commission: 800,
    commissionType: 'fixed',
    status: 'archived',
    createdAt: new Date(Date.now() - 86400000 * 30),
    updatedAt: new Date(),
  },
  {
    id: '3',
    userId: 'user1',
    offerNumber: 'SO000126',
    clientId: '2',
    clientName: 'Ahmed Hassan',
    clientType: 'seller',
    type: 'sell',
    refineries: ['R003'],
    refineryNames: ['Emirates Gold'],
    quantity: 200,
    pricePerKg: 64200,
    country: 'UAE',
    shipmentTerms: 'Cash and Carry',
    commission: 1000,
    commissionType: 'fixed',
    status: 'active',
    createdAt: new Date(Date.now() - 86400000 * 5),
    updatedAt: new Date(),
  },
];

const countries = [
  'Afghanistan', 'Albania', 'Algeria', 'Andorra', 'Angola', 'Antigua and Barbuda', 
  'Argentina', 'Armenia', 'Australia', 'Austria', 'Azerbaijan', 'Bahamas', 
  'Bahrain', 'Bangladesh', 'Barbados', 'Belarus', 'Belgium', 'Belize', 
  'Benin', 'Bhutan', 'Bolivia', 'Bosnia and Herzegovina', 'Botswana', 
  'Brazil', 'Brunei', 'Bulgaria', 'Burkina Faso', 'Burundi', 'Cambodia', 
  'Cameroon', 'Canada', 'Cape Verde', 'Central African Republic', 'Chad', 
  'Chile', 'China', 'Colombia', 'Comoros', 'Congo', 'Costa Rica', 
  'Croatia', 'Cuba', 'Cyprus', 'Czech Republic', 'Denmark', 'Djibouti', 
  'Dominica', 'Dominican Republic', 'Ecuador', 'Egypt', 'El Salvador', 
  'Equatorial Guinea', 'Eritrea', 'Estonia', 'Ethiopia', 'Fiji', 'Finland', 
  'France', 'Gabon', 'Gambia', 'Georgia', 'Germany', 'Ghana', 'Greece', 
  'Grenada', 'Guatemala', 'Guinea', 'Guinea-Bissau', 'Guyana', 'Haiti', 
  'Honduras', 'Hong Kong', 'Hungary', 'Iceland', 'India', 'Indonesia', 
  'Iran', 'Iraq', 'Ireland', 'Israel', 'Italy', 'Jamaica', 'Japan', 
  'Jordan', 'Kazakhstan', 'Kenya', 'Kiribati', 'Korea, North', 'Korea, South', 
  'Kosovo', 'Kuwait', 'Kyrgyzstan', 'Laos', 'Latvia', 'Lebanon', 'Lesotho', 
  'Liberia', 'Libya', 'Liechtenstein', 'Lithuania', 'Luxembourg', 'Macedonia', 
  'Madagascar', 'Malawi', 'Malaysia', 'Maldives', 'Mali', 'Malta', 
  'Marshall Islands', 'Mauritania', 'Mauritius', 'Mexico', 'Micronesia', 
  'Moldova', 'Monaco', 'Mongolia', 'Montenegro', 'Morocco', 'Mozambique', 
  'Myanmar', 'Namibia', 'Nauru', 'Nepal', 'Netherlands', 'New Zealand', 
  'Nicaragua', 'Niger', 'Nigeria', 'Norway', 'Oman', 'Pakistan', 'Palau', 
  'Palestine', 'Panama', 'Papua New Guinea', 'Paraguay', 'Peru', 
  'Philippines', 'Poland', 'Portugal', 'Qatar', 'Romania', 'Russia', 
  'Rwanda', 'Saint Kitts and Nevis', 'Saint Lucia', 'Saint Vincent', 
  'Samoa', 'San Marino', 'Sao Tome and Principe', 'Saudi Arabia', 
  'Senegal', 'Serbia', 'Seychelles', 'Sierra Leone', 'Singapore', 
  'Slovakia', 'Slovenia', 'Solomon Islands', 'Somalia', 'South Africa', 
  'South Sudan', 'Spain', 'Sri Lanka', 'Sudan', 'Suriname', 'Swaziland', 
  'Sweden', 'Switzerland', 'Syria', 'Taiwan', 'Tajikistan', 'Tanzania', 
  'Thailand', 'Timor-Leste', 'Togo', 'Tonga', 'Trinidad and Tobago', 
  'Tunisia', 'Turkey', 'Turkmenistan', 'Tuvalu', 'UAE', 'Uganda', 
  'Ukraine', 'United Kingdom', 'United States', 'Uruguay', 'Uzbekistan', 
  'Vanuatu', 'Vatican City', 'Venezuela', 'Vietnam', 'Yemen', 'Zambia', 
  'Zimbabwe'
];

// Default message template
const defaultMessageTemplate = `Hi {{clientName}},

I have an offer for you:

🔸 Type: {{offerType}}
🔸 Quantity: {{quantity}} kg
🔸 Price: $[pricePerKg]/kg
🔸 Refinery: {{refinery}}
🔸 Location: {{country}}
🔸 Terms: {{shipmentTerms}}
🔸 Commission: $[commission]

Offer ID: {{offerNumber}}

Please let me know if you're interested.

Best regards`;

export default function ClientsPage() {
  const { clients, setClients, introducers, setIntroducers, addClient } = useDataStore();
  const [offers, setOffers] = useState<Offer[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'buyer' | 'seller'>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showIntroducerModal, setShowIntroducerModal] = useState(false);
  const [showIntroducersList, setShowIntroducersList] = useState(false);
  const [showClientOffers, setShowClientOffers] = useState(false);
  const [showSendOfferModal, setShowSendOfferModal] = useState(false);
  const [showArchivedOffers, setShowArchivedOffers] = useState(false);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [selectedOffers, setSelectedOffers] = useState<string[]>([]);
  const [messageText, setMessageText] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Form state
  const [formData, setFormData] = useState({
    type: 'buyer' as 'buyer' | 'seller',
    firstName: '',
    lastName: '',
    introducerId: '',
    email: '',
    phone: '',
    country: 'UAE',
    notes: '',
    whatsappConnected: false,
  });

  const [introducerForm, setIntroducerForm] = useState({
    name: '',
    email: '',
    phone: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const loadData = async () => {
      await new Promise(resolve => setTimeout(resolve, 500));
      setIntroducers(mockIntroducers);
      setClients(mockClients);
      setOffers(mockOffers);
      setIsLoading(false);
    };
    loadData();
  }, [setIntroducers, setClients]);

  const filteredClients = clients.filter(client => {
    const matchesSearch = 
      client.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      client.lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      client.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      client.phone.includes(searchQuery);
    
    const matchesType = filterType === 'all' || client.type === filterType;
    
    return matchesSearch && matchesType;
  });

  const getClientOffers = (clientId: string, includeArchived = false) => {
    return offers.filter(o => 
      o.clientId === clientId && 
      (includeArchived || o.status !== 'archived')
    );
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.firstName.trim()) {
      newErrors.firstName = 'First name is required';
    }
    
    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Last name is required';
    }
    
    if (formData.email && !isValidEmail(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }
    
    if (!formData.phone) {
      newErrors.phone = 'Phone number is required';
    } else if (!isValidPhone(formData.phone)) {
      newErrors.phone = 'Please enter a valid phone number';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    const introducer = introducers.find(i => i.id === formData.introducerId);
    
    if (editingClient) {
      const updatedClient: Client = {
        ...editingClient,
        ...formData,
        introducerName: introducer?.name,
        updatedAt: new Date(),
      };
      setClients(clients.map(c => c.id === updatedClient.id ? updatedClient : c));
      toast.success('Client updated successfully');
    } else {
      const newClient: Client = {
        id: generateId(),
        userId: 'user1',
        ...formData,
        introducerName: introducer?.name,
        profilePicture: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      addClient(newClient);
      toast.success('Client added successfully');
    }
    
    setShowAddModal(false);
    setEditingClient(null);
    resetForm();
  };

  const handleAddIntroducer = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!introducerForm.name.trim()) {
      toast.error('Introducer name is required');
      return;
    }

    const newIntroducer: Introducer = {
      id: generateId(),
      userId: 'user1',
      ...introducerForm,
      createdAt: new Date(),
    };
    
    setIntroducers([...introducers, newIntroducer]);
    toast.success('Introducer added successfully');
    setShowIntroducerModal(false);
    setIntroducerForm({ name: '', email: '', phone: '' });
  };

  const handleEdit = (client: Client) => {
    setEditingClient(client);
    setFormData({
      type: client.type,
      firstName: client.firstName,
      lastName: client.lastName,
      introducerId: client.introducerId || '',
      email: client.email || '',
      phone: client.phone,
      country: client.country,
      notes: client.notes || '',
      whatsappConnected: client.whatsappConnected || false,
    });
    setShowAddModal(true);
  };

  const handleDelete = (client: Client) => {
    if (confirm(`Are you sure you want to delete ${client.firstName} ${client.lastName}?`)) {
      setClients(clients.filter(c => c.id !== client.id));
      toast.success('Client deleted successfully');
    }
  };

  const handleViewOffers = (client: Client) => {
    setSelectedClient(client);
    setShowClientOffers(true);
    setSelectedOffers([]);
  };

  const handleArchiveOffer = (offerId: string) => {
    setOffers(offers.map(o => 
      o.id === offerId ? { ...o, status: o.status === 'archived' ? 'active' : 'archived' } : o
    ));
    toast.success('Offer status updated');
  };

  const handleConnectWhatsApp = (client: Client) => {
    const link = generateWhatsAppLink(client.phone, `Hi ${client.firstName}, I'd like to connect with you on WhatsApp for gold trading opportunities.`);
    window.open(link, '_blank');
    
    // Update client as WhatsApp connected
    setClients(clients.map(c => 
      c.id === client.id ? { ...c, whatsappConnected: true } : c
    ));
    toast.success('WhatsApp opened. Connection will be confirmed when they reply.');
  };

  const handleSendOffer = () => {
    if (!selectedClient || selectedOffers.length === 0) return;
    
    const offer = offers.find(o => o.id === selectedOffers[0]);
    if (!offer) return;

    const filledMessage = fillMessageTemplate(messageText, {
      clientName: selectedClient.firstName,
      offerType: offer.type === 'buy' ? 'Buy' : 'Sell',
      quantity: offer.quantity,
      pricePerKg: offer.pricePerKg.toLocaleString(),
      refinery: offer.refineryNames?.[0] || 'N/A',
      country: offer.country,
      shipmentTerms: offer.shipmentTerms,
      commission: offer.commission,
      offerNumber: offer.offerNumber,
    });

    const link = generateWhatsAppLink(selectedClient.phone, filledMessage);
    window.open(link, '_blank');
    toast.success('Opening WhatsApp with offer details...');
    setShowSendOfferModal(false);
    setSelectedOffers([]);
  };

  const toggleOfferSelection = (offerId: string) => {
    setSelectedOffers(prev => 
      prev.includes(offerId) 
        ? prev.filter(id => id !== offerId)
        : [...prev, offerId]
    );
  };

  const resetForm = () => {
    setFormData({
      type: 'buyer',
      firstName: '',
      lastName: '',
      introducerId: '',
      email: '',
      phone: '',
      country: 'UAE',
      notes: '',
      whatsappConnected: false,
    });
    setErrors({});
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
          <h1 className="text-2xl lg:text-3xl font-bold text-white">Buyers & Sellers</h1>
          <p className="text-gray-400 mt-1">Manage your clients and their introducers</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setShowIntroducersList(true)}
            className="btn-tech flex items-center gap-2 text-sm"
          >
            <Eye className="w-4 h-4" />
            View Introducers
          </button>
          <button
            onClick={() => setShowIntroducerModal(true)}
            className="btn-tech flex items-center gap-2 text-sm"
          >
            <Plus className="w-4 h-4" />
            Add Introducer
          </button>
          <button
            onClick={() => {
              setEditingClient(null);
              resetForm();
              setShowAddModal(true);
            }}
            className="btn-gold flex items-center gap-2 text-sm"
          >
            <Plus className="w-4 h-4" />
            Add Client
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="glass-card">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search clients..."
              className="input-gold w-full pl-12"
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => setFilterType('all')}
              className={cn(
                "px-4 py-2 rounded-xl text-sm font-medium transition-colors",
                filterType === 'all' 
                  ? "bg-gold-primary text-black" 
                  : "bg-white/5 text-gray-400 hover:bg-white/10"
              )}
            >
              All
            </button>
            <button
              onClick={() => setFilterType('buyer')}
              className={cn(
                "px-4 py-2 rounded-xl text-sm font-medium transition-colors",
                filterType === 'buyer' 
                  ? "bg-tech-blue text-black" 
                  : "bg-white/5 text-gray-400 hover:bg-white/10"
              )}
            >
              Buyers
            </button>
            <button
              onClick={() => setFilterType('seller')}
              className={cn(
                "px-4 py-2 rounded-xl text-sm font-medium transition-colors",
                filterType === 'seller' 
                  ? "bg-gold-primary text-black" 
                  : "bg-white/5 text-gray-400 hover:bg-white/10"
              )}
            >
              Sellers
            </button>
          </div>
        </div>
      </div>

      {/* Clients Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredClients.map((client) => (
          <div key={client.id} className="glass-card group">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className={cn(
                    "w-14 h-14 rounded-xl flex items-center justify-center",
                    client.type === 'buyer' 
                      ? "bg-tech-blue/20" 
                      : "bg-gold-primary/20"
                  )}>
                    {client.profilePicture ? (
                      <img 
                        src={client.profilePicture} 
                        alt={`${client.firstName} ${client.lastName}`}
                        className="w-full h-full rounded-xl object-cover"
                      />
                    ) : (
                      <User className={cn(
                        "w-7 h-7",
                        client.type === 'buyer' 
                          ? "text-tech-blue" 
                          : "text-gold-primary"
                      )} />
                    )}
                  </div>
                  {client.whatsappConnected && (
                    <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                      <MessageCircle className="w-3 h-3 text-white" />
                    </div>
                  )}
                </div>
                <div>
                  <span className={cn(
                    "text-xs px-2 py-0.5 rounded-full",
                    client.type === 'buyer' 
                      ? "bg-tech-blue/20 text-tech-blue" 
                      : "bg-gold-primary/20 text-gold-primary"
                  )}>
                    {client.type.toUpperCase()}
                  </span>
                  <h3 className="font-semibold text-white mt-1">
                    {client.firstName} {client.lastName}
                  </h3>
                </div>
              </div>
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => handleEdit(client)}
                  className="p-2 rounded-lg hover:bg-white/10 text-gray-400 hover:text-white"
                  title="Edit"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(client)}
                  className="p-2 rounded-lg hover:bg-red-500/20 text-gray-400 hover:text-red-400"
                  title="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2 text-gray-400">
                <Phone className="w-4 h-4" />
                <span>{client.phone}</span>
              </div>
              {client.email && (
                <div className="flex items-center gap-2 text-gray-400">
                  <Mail className="w-4 h-4" />
                  <span className="truncate">{client.email}</span>
                </div>
              )}
              <div className="flex items-center gap-2 text-gray-400">
                <MapPin className="w-4 h-4" />
                <span>{client.country}</span>
              </div>
            </div>

            {client.introducerName && (
              <div className="mt-3 pt-3 border-t border-white/10">
                <p className="text-xs text-gray-500">
                  Introduced by: <span className="text-gold-primary">{client.introducerName}</span>
                </p>
              </div>
            )}

            <div className="mt-3 pt-3 border-t border-white/10 flex items-center justify-between flex-wrap gap-2">
              <span className="text-xs text-gray-500">
                Added {formatDate(client.createdAt)}
              </span>
              <div className="flex gap-2">
                {!client.whatsappConnected && (
                  <button 
                    onClick={() => handleConnectWhatsApp(client)}
                    className="text-xs px-2 py-1 rounded-lg bg-green-500/20 text-green-400 hover:bg-green-500/30"
                  >
                    Connect WhatsApp
                  </button>
                )}
                <button 
                  onClick={() => handleViewOffers(client)}
                  className="text-sm text-gold-primary hover:text-gold-light"
                >
                  View Offers ({getClientOffers(client.id).length})
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Introducers List Modal */}
      {showIntroducersList && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="glass-card w-full max-w-2xl max-h-[80vh] overflow-hidden">
            <div className="flex items-center justify-between mb-6 p-6 pb-0">
              <h2 className="text-xl font-bold text-white">Introducers</h2>
              <button
                onClick={() => setShowIntroducersList(false)}
                className="p-2 rounded-lg hover:bg-white/10 text-gray-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="overflow-y-auto max-h-[60vh] p-6 pt-0">
              <div className="space-y-3">
                {introducers.map((introducer) => (
                  <div key={introducer.id} className="p-4 rounded-xl bg-white/5 flex items-center justify-between">
                    <div>
                      <p className="font-medium text-white">{introducer.name}</p>
                      <div className="flex gap-4 mt-1 text-sm text-gray-400">
                        {introducer.email && <span>{introducer.email}</span>}
                        {introducer.phone && <span>{introducer.phone}</span>}
                      </div>
                    </div>
                    <div className="text-sm text-gray-500">
                      Used by {clients.filter(c => c.introducerId === introducer.id).length} clients
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Client Offers Modal */}
      {showClientOffers && selectedClient && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="glass-card w-full max-w-3xl max-h-[90vh] overflow-hidden">
            <div className="flex items-center justify-between mb-6 p-6 pb-0">
              <div>
                <h2 className="text-xl font-bold text-white">
                  {selectedClient.firstName} {selectedClient.lastName}'s Offers
                </h2>
                <p className="text-sm text-gray-400 mt-1">
                  {getClientOffers(selectedClient.id).length} active offers
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setShowArchivedOffers(!showArchivedOffers)}
                  className={cn(
                    "px-3 py-2 rounded-lg text-sm transition-colors",
                    showArchivedOffers 
                      ? "bg-gold-primary text-black" 
                      : "bg-white/10 text-gray-400 hover:bg-white/20"
                  )}
                >
                  <Archive className="w-4 h-4 inline mr-1" />
                  {showArchivedOffers ? 'Hide Archived' : 'Show Archived'}
                </button>
                <button
                  onClick={() => setShowClientOffers(false)}
                  className="p-2 rounded-lg hover:bg-white/10 text-gray-400"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="overflow-y-auto max-h-[60vh] p-6 pt-0">
              {/* Send Offer Button */}
              {selectedOffers.length > 0 && (
                <div className="mb-4 p-4 rounded-xl bg-gold-primary/10 border border-gold-primary/30">
                  <div className="flex items-center justify-between">
                    <span className="text-gold-primary">
                      {selectedOffers.length} offer(s) selected
                    </span>
                    <button
                      onClick={() => {
                        setMessageText(defaultMessageTemplate);
                        setShowSendOfferModal(true);
                      }}
                      className="btn-gold flex items-center gap-2"
                    >
                      <Send className="w-4 h-4" />
                      Send via WhatsApp
                    </button>
                  </div>
                </div>
              )}

              <div className="space-y-3">
                {getClientOffers(selectedClient.id, showArchivedOffers).length === 0 ? (
                  <div className="text-center py-8 text-gray-400">
                    No offers found
                  </div>
                ) : (
                  getClientOffers(selectedClient.id, showArchivedOffers).map((offer) => (
                    <div 
                      key={offer.id} 
                      className={cn(
                        "p-4 rounded-xl border transition-all",
                        selectedOffers.includes(offer.id)
                          ? "bg-gold-primary/10 border-gold-primary/50"
                          : "bg-white/5 border-white/10 hover:border-white/20",
                        offer.status === 'archived' && "opacity-60"
                      )}
                    >
                      <div className="flex items-start gap-4">
                        <input
                          type="checkbox"
                          checked={selectedOffers.includes(offer.id)}
                          onChange={() => toggleOfferSelection(offer.id)}
                          className="mt-1 w-4 h-4 accent-gold-primary"
                        />
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <span className={cn(
                              "text-xs px-2 py-0.5 rounded-full",
                              offer.type === 'buy' 
                                ? "bg-tech-blue/20 text-tech-blue" 
                                : "bg-gold-primary/20 text-gold-primary"
                            )}>
                              {offer.type.toUpperCase()}
                            </span>
                            <span className="text-sm text-gray-400">{offer.offerNumber}</span>
                            {offer.status === 'archived' && (
                              <span className="text-xs px-2 py-0.5 rounded-full bg-gray-500/20 text-gray-400">
                                ARCHIVED
                              </span>
                            )}
                          </div>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                            <div>
                              <p className="text-gray-500">Quantity</p>
                              <p className="text-white">{offer.quantity} kg</p>
                            </div>
                            <div>
                              <p className="text-gray-500">Price/kg</p>
                              <p className="text-white">${offer.pricePerKg.toLocaleString()}</p>
                            </div>
                            <div>
                              <p className="text-gray-500">Refinery</p>
                              <p className="text-white">{offer.refineryNames?.[0]}</p>
                            </div>
                            <div>
                              <p className="text-gray-500">Terms</p>
                              <p className="text-white">{offer.shipmentTerms}</p>
                            </div>
                          </div>
                        </div>
                        <button
                          onClick={() => handleArchiveOffer(offer.id)}
                          className={cn(
                            "p-2 rounded-lg transition-colors",
                            offer.status === 'archived'
                              ? "bg-green-500/20 text-green-400 hover:bg-green-500/30"
                              : "bg-gray-500/20 text-gray-400 hover:bg-gray-500/30"
                          )}
                          title={offer.status === 'archived' ? 'Unarchive' : 'Archive'}
                        >
                          <Archive className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Send Offer Modal */}
      {showSendOfferModal && selectedClient && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="glass-card w-full max-w-lg">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-white">Send Offer</h2>
              <button
                onClick={() => setShowSendOfferModal(false)}
                className="p-2 rounded-lg hover:bg-white/10 text-gray-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Message Template
                </label>
                <textarea
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  rows={12}
                  className="input-gold w-full resize-none font-mono text-sm"
                />
                <p className="mt-2 text-xs text-gray-500">
                  Use {'{{'}variableName{'}}'} for placeholders. Available: clientName, offerType, quantity, pricePerKg, refinery, country, shipmentTerms, commission, offerNumber
                </p>
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  onClick={() => setShowSendOfferModal(false)}
                  className="btn-tech flex-1"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSendOffer}
                  className="btn-gold flex-1 flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  Send via WhatsApp
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Client Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="glass-card w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-white">
                {editingClient ? 'Edit Client' : 'Add New Client'}
              </h2>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-2 rounded-lg hover:bg-white/10 text-gray-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Type */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Client Type
                </label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      value="buyer"
                      checked={formData.type === 'buyer'}
                      onChange={(e) => setFormData({ ...formData, type: e.target.value as 'buyer' | 'seller' })}
                      className="w-4 h-4 accent-gold-primary"
                    />
                    <span className="text-white">Buyer</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      value="seller"
                      checked={formData.type === 'seller'}
                      onChange={(e) => setFormData({ ...formData, type: e.target.value as 'buyer' | 'seller' })}
                      className="w-4 h-4 accent-gold-primary"
                    />
                    <span className="text-white">Seller</span>
                  </label>
                </div>
              </div>

              {/* Name */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    First Name *
                  </label>
                  <input
                    type="text"
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    className={cn("input-gold w-full", errors.firstName && "border-red-500")}
                  />
                  {errors.firstName && <p className="mt-1 text-sm text-red-400">{errors.firstName}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Last Name *
                  </label>
                  <input
                    type="text"
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    className={cn("input-gold w-full", errors.lastName && "border-red-500")}
                  />
                  {errors.lastName && <p className="mt-1 text-sm text-red-400">{errors.lastName}</p>}
                </div>
              </div>

              {/* Introducer */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Introducer
                </label>
                <select
                  value={formData.introducerId}
                  onChange={(e) => setFormData({ ...formData, introducerId: e.target.value })}
                  className="input-gold w-full"
                >
                  <option value="">Select introducer</option>
                  {introducers.map((introducer) => (
                    <option key={introducer.id} value={introducer.id}>
                      {introducer.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Contact */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className={cn("input-gold w-full", errors.email && "border-red-500")}
                />
                {errors.email && <p className="mt-1 text-sm text-red-400">{errors.email}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Phone *
                </label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className={cn("input-gold w-full", errors.phone && "border-red-500")}
                />
                {errors.phone && <p className="mt-1 text-sm text-red-400">{errors.phone}</p>}
              </div>

              {/* Country */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Country
                </label>
                <select
                  value={formData.country}
                  onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                  className="input-gold w-full"
                >
                  {countries.map((country) => (
                    <option key={country} value={country}>
                      {country}
                    </option>
                  ))}
                </select>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Notes
                </label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  rows={3}
                  className="input-gold w-full resize-none"
                />
              </div>

              {/* Buttons */}
              <div className="flex gap-4 pt-4">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="btn-tech flex-1"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-gold flex-1"
                >
                  {editingClient ? 'Update' : 'Add'} Client
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Introducer Modal */}
      {showIntroducerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="glass-card w-full max-w-md">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-white">Add Introducer</h2>
              <button
                onClick={() => setShowIntroducerModal(false)}
                className="p-2 rounded-lg hover:bg-white/10 text-gray-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddIntroducer} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Name *
                </label>
                <input
                  type="text"
                  value={introducerForm.name}
                  onChange={(e) => setIntroducerForm({ ...introducerForm, name: e.target.value })}
                  className="input-gold w-full"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  value={introducerForm.email}
                  onChange={(e) => setIntroducerForm({ ...introducerForm, email: e.target.value })}
                  className="input-gold w-full"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Phone
                </label>
                <input
                  type="tel"
                  value={introducerForm.phone}
                  onChange={(e) => setIntroducerForm({ ...introducerForm, phone: e.target.value })}
                  className="input-gold w-full"
                />
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  type="button"
                  onClick={() => setShowIntroducerModal(false)}
                  className="btn-tech flex-1"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-gold flex-1"
                >
                  Add Introducer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
