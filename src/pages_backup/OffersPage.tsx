import { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  X, 
  Calendar,
  MapPin,
  Package,
  DollarSign,
  Percent
} from 'lucide-react';
import { useDataStore } from '@/store';
import { 
  cn, 
  generateId, 
  formatDate,
  getDisplayPrice,
  formatPriceInput
} from '@/lib/utils';
import { toast } from 'sonner';
import type { Offer, Client, Refinery } from '@/types';

// Mock data
const mockClients: Client[] = [
  { id: '1', userId: 'user1', type: 'buyer', firstName: 'John', lastName: 'Smith', phone: '+971501112222', country: 'UAE', createdAt: new Date(), updatedAt: new Date() },
  { id: '2', userId: 'user1', type: 'seller', firstName: 'Ahmed', lastName: 'Hassan', phone: '+971502223333', country: 'UAE', createdAt: new Date(), updatedAt: new Date() },
  { id: '3', userId: 'user1', type: 'buyer', firstName: 'Maria', lastName: 'Garcia', phone: '+34911222333', country: 'Spain', createdAt: new Date(), updatedAt: new Date() },
];

const mockRefineries: Refinery[] = [
  { id: '1', userId: 'user1', code: 'R001', name: 'PAMP Suisse', location: 'Switzerland', isActive: true, createdAt: new Date() },
  { id: '2', userId: 'user1', code: 'R002', name: 'Valcambi', location: 'Switzerland', isActive: true, createdAt: new Date() },
  { id: '3', userId: 'user1', code: 'R003', name: 'Emirates Gold', location: 'UAE', isActive: true, createdAt: new Date() },
  { id: '4', userId: 'user1', code: 'R004', name: 'Perth Mint', location: 'Australia', isActive: true, createdAt: new Date() },
];

const shipmentTerms = ['Cash and Carry', 'CIF', 'FOB'] as const;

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

export default function OffersPage() {
  const { offers, setOffers, clients, setClients, refineries, setRefineries, addOffer } = useDataStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'buy' | 'sell'>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'sent' | 'closed'>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showRefineryModal, setShowRefineryModal] = useState(false);
  const [editingOffer, setEditingOffer] = useState<Offer | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Form state
  const [formData, setFormData] = useState({
    clientId: '',
    type: 'buy' as 'buy' | 'sell',
    refineries: [] as string[],
    quantity: '',
    pricePerKg: '',
    country: 'UAE',
    shipmentTerms: 'CIF' as 'Cash and Carry' | 'CIF' | 'FOB',
    commission: '',
    commissionType: 'fixed' as 'percent' | 'fixed',
    comments: '',
  });

  const [refineryForm, setRefineryForm] = useState({
    name: '',
    location: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const loadData = async () => {
      await new Promise(resolve => setTimeout(resolve, 500));
      setClients(mockClients);
      setRefineries(mockRefineries);
      
      // Generate some mock offers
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
          offerNumber: 'SO000126',
          clientId: '2',
          clientName: 'Ahmed Hassan',
          clientType: 'seller',
          type: 'sell',
          refineries: ['R003'],
          refineryNames: ['Emirates Gold'],
          quantity: 100,
          pricePerKg: 64500,
          country: 'UAE',
          shipmentTerms: 'FOB',
          commission: 800,
          commissionType: 'fixed',
          status: 'active',
          createdAt: new Date(Date.now() - 86400000 * 5),
          updatedAt: new Date(),
        },
      ];
      
      setOffers(mockOffers);
      setIsLoading(false);
    };
    loadData();
  }, [setClients, setRefineries, setOffers]);

  const filteredOffers = offers.filter(offer => {
    const matchesSearch = 
      offer.offerNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      offer.clientName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      offer.refineryNames?.some(r => r.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesType = filterType === 'all' || offer.type === filterType;
    const matchesStatus = filterStatus === 'all' || offer.status === filterStatus;
    
    return matchesSearch && matchesType && matchesStatus;
  });

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.clientId) {
      newErrors.clientId = 'Please select a client';
    }
    
    if (formData.refineries.length === 0) {
      newErrors.refineries = 'Please select at least one refinery';
    }
    
    if (!formData.quantity || parseFloat(formData.quantity) <= 0) {
      newErrors.quantity = 'Please enter a valid quantity';
    }
    
    if (!formData.pricePerKg || parseFloat(formData.pricePerKg) <= 0) {
      newErrors.pricePerKg = 'Please enter a valid price';
    }
    
    if (!formData.commission || parseFloat(formData.commission) < 0) {
      newErrors.commission = 'Please enter a valid commission';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    const client = clients.find(c => c.id === formData.clientId);
    const selectedRefineries = refineries.filter(r => formData.refineries.includes(r.id));
    
    const priceValue = parseFloat(formData.pricePerKg);
    const displayPrice = priceValue < 1000 ? priceValue * 1000 : priceValue;

    if (editingOffer) {
      const _updatedOffer: Offer = {
        ...editingOffer,
        ...formData,
        quantity: parseFloat(formData.quantity),
        pricePerKg: displayPrice,
        commission: parseFloat(formData.commission),
        clientName: client ? `${client.firstName} ${client.lastName}` : '',
        clientType: client?.type || 'buyer',
        refineryNames: selectedRefineries.map(r => r.name),
        updatedAt: new Date(),
      };
      console.log('Updated offer:', _updatedOffer);
      toast.success('Offer updated successfully');
    } else {
      // Generate offer number: BO/SO + 4 digits + last 2 digits of year
      const year = new Date().getFullYear().toString().slice(-2);
      const count = (offers.length + 1).toString().padStart(4, '0');
      const offerNumber = `${formData.type === 'buy' ? 'BO' : 'SO'}${count}${year}`;
      
      const newOffer: Offer = {
        id: generateId(),
        userId: 'user1',
        offerNumber,
        clientId: formData.clientId,
        clientName: client ? `${client.firstName} ${client.lastName}` : '',
        clientType: client?.type || 'buyer',
        type: formData.type,
        refineries: formData.refineries,
        refineryNames: selectedRefineries.map(r => r.name),
        quantity: parseFloat(formData.quantity),
        pricePerKg: displayPrice,
        country: formData.country,
        shipmentTerms: formData.shipmentTerms,
        commission: parseFloat(formData.commission),
        commissionType: formData.commissionType,
        comments: formData.comments,
        status: 'active',
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      
      addOffer(newOffer);
      toast.success('Offer created successfully');
    }
    
    setShowAddModal(false);
    setEditingOffer(null);
    resetForm();
  };

  const handleAddRefinery = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!refineryForm.name.trim()) {
      toast.error('Refinery name is required');
      return;
    }

    const newRefinery: Refinery = {
      id: generateId(),
      userId: 'user1',
      code: `R${String(refineries.length + 1).padStart(3, '0')}`,
      name: refineryForm.name,
      location: refineryForm.location,
      isActive: true,
      createdAt: new Date(),
    };
    
    setRefineries([...refineries, newRefinery]);
    toast.success('Refinery added successfully');
    setShowRefineryModal(false);
    setRefineryForm({ name: '', location: '' });
  };

  const handleEdit = (offer: Offer) => {
    setEditingOffer(offer);
    setFormData({
      clientId: offer.clientId,
      type: offer.type,
      refineries: offer.refineries,
      quantity: offer.quantity.toString(),
      pricePerKg: offer.pricePerKg.toString(),
      country: offer.country,
      shipmentTerms: offer.shipmentTerms,
      commission: offer.commission.toString(),
      commissionType: offer.commissionType,
      comments: offer.comments || '',
    });
    setShowAddModal(true);
  };

  const handleDelete = (offer: Offer) => {
    if (confirm(`Are you sure you want to delete offer ${offer.offerNumber}?`)) {
      toast.success('Offer deleted successfully');
    }
  };

  const resetForm = () => {
    setFormData({
      clientId: '',
      type: 'buy',
      refineries: [],
      quantity: '',
      pricePerKg: '',
      country: 'UAE',
      shipmentTerms: 'CIF',
      commission: '',
      commissionType: 'fixed',
      comments: '',
    });
    setErrors({});
  };

  const toggleRefinery = (refineryId: string) => {
    setFormData(prev => ({
      ...prev,
      refineries: prev.refineries.includes(refineryId)
        ? prev.refineries.filter(id => id !== refineryId)
        : [...prev.refineries, refineryId]
    }));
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
          <h1 className="text-3xl font-bold text-white">Offers</h1>
          <p className="text-gray-400 mt-1">Manage buy and sell offers</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setShowRefineryModal(true)}
            className="btn-tech flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Add Refinery
          </button>
          <button
            onClick={() => {
              setEditingOffer(null);
              resetForm();
              setShowAddModal(true);
            }}
            className="btn-gold flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Create Offer
          </button>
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
              placeholder="Search offers..."
              className="input-gold w-full pl-12"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as any)}
              className="input-gold"
            >
              <option value="all">All Types</option>
              <option value="buy">Buy Offers</option>
              <option value="sell">Sell Offers</option>
            </select>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as any)}
              className="input-gold"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="sent">Sent</option>
              <option value="closed">Closed</option>
            </select>
          </div>
        </div>
      </div>

      {/* Offers Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filteredOffers.map((offer) => (
          <div key={offer.id} className="glass-card group">
            {/* Header */}
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className={cn(
                  "w-12 h-12 rounded-xl flex items-center justify-center",
                  offer.type === 'buy' 
                    ? "bg-tech-blue/20" 
                    : "bg-gold-primary/20"
                )}>
                  <span className={cn(
                    "text-lg font-bold",
                    offer.type === 'buy' 
                      ? "text-tech-blue" 
                      : "text-gold-primary"
                  )}>
                    {offer.type === 'buy' ? 'B' : 'S'}
                  </span>
                </div>
                <div>
                  <span className={cn(
                    "text-xs px-2 py-0.5 rounded-full",
                    offer.type === 'buy' 
                      ? "bg-tech-blue/20 text-tech-blue" 
                      : "bg-gold-primary/20 text-gold-primary"
                  )}>
                    {offer.type.toUpperCase()} OFFER
                  </span>
                  <p className="font-semibold text-white mt-1">{offer.offerNumber}</p>
                </div>
              </div>
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => handleEdit(offer)}
                  className="p-2 rounded-lg hover:bg-white/10 text-gray-400 hover:text-white"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(offer)}
                  className="p-2 rounded-lg hover:bg-red-500/20 text-gray-400 hover:text-red-400"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Client Info */}
            <div className="mb-4">
              <p className="text-sm text-gray-500 mb-1">Client</p>
              <p className="font-medium text-white">{offer.clientName}</p>
              <p className="text-xs text-gray-400">{offer.country}</p>
            </div>

            {/* Details Grid */}
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="p-3 rounded-lg bg-white/5">
                <div className="flex items-center gap-2 text-gray-500 mb-1">
                  <Package className="w-4 h-4" />
                  <span className="text-xs">Quantity</span>
                </div>
                <p className="font-semibold text-white">{offer.quantity} kg</p>
              </div>
              <div className="p-3 rounded-lg bg-white/5">
                <div className="flex items-center gap-2 text-gray-500 mb-1">
                  <DollarSign className="w-4 h-4" />
                  <span className="text-xs">Price/kg</span>
                </div>
                <p className="font-semibold text-white">${offer.pricePerKg.toLocaleString()}</p>
              </div>
            </div>

            {/* Refineries */}
            <div className="mb-4">
              <p className="text-sm text-gray-500 mb-2">Refineries</p>
              <div className="flex flex-wrap gap-2">
                {offer.refineryNames?.map((refinery) => (
                  <span key={refinery} className="badge-gold text-xs">
                    {refinery}
                  </span>
                ))}
              </div>
            </div>

            {/* Terms */}
            <div className="flex items-center gap-4 mb-4 text-sm">
              <div className="flex items-center gap-2 text-gray-400">
                <MapPin className="w-4 h-4" />
                <span>{offer.shipmentTerms}</span>
              </div>
              <div className="flex items-center gap-2 text-gray-400">
                <Percent className="w-4 h-4" />
                <span>{offer.commission}{offer.commissionType === 'percent' ? '%' : '$'}</span>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between pt-4 border-t border-white/10">
              <span className={cn(
                "text-xs px-2 py-1 rounded-full",
                offer.status === 'active' ? 'status-active' :
                offer.status === 'sent' ? 'status-pending' :
                'status-closed'
              )}>
                {offer.status}
              </span>
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <Calendar className="w-3 h-3" />
                <span>{formatDate(offer.createdAt)}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add/Edit Offer Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm overflow-y-auto">
          <div className="glass-card w-full max-w-2xl my-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-white">
                {editingOffer ? 'Edit Offer' : 'Create New Offer'}
              </h2>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-2 rounded-lg hover:bg-white/10 text-gray-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Type & Client */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Offer Type *
                  </label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value as 'buy' | 'sell' })}
                    className="input-gold w-full"
                  >
                    <option value="buy">Buy Offer</option>
                    <option value="sell">Sell Offer</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Client *
                  </label>
                  <select
                    value={formData.clientId}
                    onChange={(e) => setFormData({ ...formData, clientId: e.target.value })}
                    className={cn("input-gold w-full", errors.clientId && "border-red-500")}
                  >
                    <option value="">Select client</option>
                    {clients
                      .filter(c => c.type === (formData.type === 'buy' ? 'buyer' : 'seller'))
                      .map((client) => (
                        <option key={client.id} value={client.id}>
                          {client.firstName} {client.lastName}
                        </option>
                      ))}
                  </select>
                  {errors.clientId && <p className="mt-1 text-sm text-red-400">{errors.clientId}</p>}
                </div>
              </div>

              {/* Refineries */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Refineries *
                </label>
                <div className={cn(
                  "flex flex-wrap gap-2 p-3 rounded-xl bg-white/5 border border-white/10",
                  errors.refineries && "border-red-500"
                )}>
                  {refineries.map((refinery) => (
                    <button
                      key={refinery.id}
                      type="button"
                      onClick={() => toggleRefinery(refinery.id)}
                      className={cn(
                        "px-3 py-1.5 rounded-lg text-sm transition-colors",
                        formData.refineries.includes(refinery.id)
                          ? "bg-gold-primary text-black"
                          : "bg-white/10 text-gray-300 hover:bg-white/20"
                      )}
                    >
                      {refinery.name}
                    </button>
                  ))}
                </div>
                {errors.refineries && <p className="mt-1 text-sm text-red-400">{errors.refineries}</p>}
              </div>

              {/* Quantity & Price */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Quantity (kg) *
                  </label>
                  <input
                    type="number"
                    value={formData.quantity}
                    onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                    placeholder="e.g., 50"
                    className={cn("input-gold w-full", errors.quantity && "border-red-500")}
                  />
                  {errors.quantity && <p className="mt-1 text-sm text-red-400">{errors.quantity}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Price per kg (USD) *
                  </label>
                  <input
                    type="text"
                    value={formData.pricePerKg}
                    onChange={(e) => {
                      const formatted = formatPriceInput(e.target.value);
                      setFormData({ ...formData, pricePerKg: formatted });
                    }}
                    placeholder="e.g., 65 (becomes 65,000)"
                    className={cn("input-gold w-full", errors.pricePerKg && "border-red-500")}
                  />
                  {formData.pricePerKg && (
                    <p className="mt-1 text-xs text-gold-primary">
                      Display: ${getDisplayPrice(formData.pricePerKg).toLocaleString()}/kg
                    </p>
                  )}
                  {errors.pricePerKg && <p className="mt-1 text-sm text-red-400">{errors.pricePerKg}</p>}
                </div>
              </div>

              {/* Country & Shipment Terms */}
              <div className="grid grid-cols-2 gap-4">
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
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Shipment Terms
                  </label>
                  <select
                    value={formData.shipmentTerms}
                    onChange={(e) => setFormData({ ...formData, shipmentTerms: e.target.value as any })}
                    className="input-gold w-full"
                  >
                    {shipmentTerms.map((term) => (
                      <option key={term} value={term}>
                        {term}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Commission */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Commission *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.commission}
                    onChange={(e) => setFormData({ ...formData, commission: e.target.value })}
                    placeholder="e.g., 1.5"
                    className={cn("input-gold w-full", errors.commission && "border-red-500")}
                  />
                  {errors.commission && <p className="mt-1 text-sm text-red-400">{errors.commission}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Commission Type
                  </label>
                  <select
                    value={formData.commissionType}
                    onChange={(e) => setFormData({ ...formData, commissionType: e.target.value as 'percent' | 'fixed' })}
                    className="input-gold w-full"
                  >
                    <option value="percent">Percentage (%)</option>
                    <option value="fixed">Fixed Amount ($)</option>
                  </select>
                </div>
              </div>

              {/* Comments */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Comments
                </label>
                <textarea
                  value={formData.comments}
                  onChange={(e) => setFormData({ ...formData, comments: e.target.value })}
                  rows={3}
                  placeholder="Additional notes about this offer..."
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
                  {editingOffer ? 'Update' : 'Create'} Offer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Refinery Modal */}
      {showRefineryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="glass-card w-full max-w-md">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-white">Add Refinery</h2>
              <button
                onClick={() => setShowRefineryModal(false)}
                className="p-2 rounded-lg hover:bg-white/10 text-gray-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddRefinery} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Refinery Name *
                </label>
                <input
                  type="text"
                  value={refineryForm.name}
                  onChange={(e) => setRefineryForm({ ...refineryForm, name: e.target.value })}
                  className="input-gold w-full"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Location
                </label>
                <input
                  type="text"
                  value={refineryForm.location}
                  onChange={(e) => setRefineryForm({ ...refineryForm, location: e.target.value })}
                  className="input-gold w-full"
                  placeholder="e.g., Switzerland"
                />
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  type="button"
                  onClick={() => setShowRefineryModal(false)}
                  className="btn-tech flex-1"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-gold flex-1"
                >
                  Add Refinery
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
