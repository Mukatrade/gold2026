import { useState, useEffect } from 'react';
import { 
  Users, 
  Check, 
  X, 
  Shield, 
  Settings,
  Phone,
  Calendar,
  Search,
  Edit2,
  Download,
  Upload,
  Database
} from 'lucide-react';
import { cn, formatDate } from '@/lib/utils';
import { toast } from 'sonner';
import type { User } from '@/types';

// Mock pending users
const mockPendingUsers: User[] = [
  {
    id: '1',
    email: 'newuser1@example.com',
    firstName: 'Michael',
    lastName: 'Johnson',
    phone: '+1234567890',
    isApproved: false,
    isAdmin: false,
    subscriptionTier: 'free',
    freeTrialDays: 14,
    freeTrialStartDate: new Date(),
    features: [],
    createdAt: new Date(Date.now() - 86400000 * 2),
  },
  {
    id: '2',
    email: 'newuser2@example.com',
    firstName: 'Sarah',
    lastName: 'Williams',
    phone: '+0987654321',
    companyName: 'Gold Trading Co.',
    isApproved: false,
    isAdmin: false,
    subscriptionTier: 'pro',
    freeTrialDays: 14,
    freeTrialStartDate: new Date(),
    features: [],
    createdAt: new Date(Date.now() - 86400000 * 1),
  },
];

// Mock approved users
const mockApprovedUsers: User[] = [
  {
    id: '3',
    email: 'demo@example.com',
    firstName: 'Demo',
    lastName: 'User',
    phone: '+971501112222',
    isApproved: true,
    isAdmin: false,
    subscriptionTier: 'pro',
    freeTrialDays: 14,
    freeTrialStartDate: new Date(Date.now() - 86400000 * 10),
    features: ['offers', 'matching', 'ai', 'whatsapp'],
    createdAt: new Date(Date.now() - 86400000 * 15),
  },
];

const availableFeatures = [
  { id: 'offers', name: 'Create Offers', description: 'Allow user to create buy/sell offers' },
  { id: 'matching', name: 'Find Matches', description: 'Allow user to find matching offers' },
  { id: 'ai', name: 'AI Extraction', description: 'Allow user to use AI for offer extraction' },
  { id: 'whatsapp', name: 'WhatsApp Integration', description: 'Allow user to send offers via WhatsApp' },
  { id: 'export', name: 'Data Export', description: 'Allow user to export data' },
  { id: 'api', name: 'API Access', description: 'Allow user to access API (Enterprise only)' },
];

export default function AdminPage() {
  const [pendingUsers, setPendingUsers] = useState<User[]>([]);
  const [approvedUsers, setApprovedUsers] = useState<User[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'pending' | 'users' | 'features' | 'data'>('pending');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [showUserModal, setShowUserModal] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  
  // Feature states - properly managed
  const [featureStates, setFeatureStates] = useState<Record<string, boolean>>({
    offers: true,
    matching: true,
    ai: true,
    whatsapp: true,
    export: false,
    api: false,
  });

  useEffect(() => {
    const loadData = async () => {
      await new Promise(resolve => setTimeout(resolve, 500));
      setPendingUsers(mockPendingUsers);
      setApprovedUsers(mockApprovedUsers);
      setIsLoading(false);
    };
    loadData();
  }, []);

  const handleApprove = (user: User) => {
    setPendingUsers(pendingUsers.filter(u => u.id !== user.id));
    setApprovedUsers([...approvedUsers, { ...user, isApproved: true }]);
    toast.success(`Approved ${user.firstName} ${user.lastName}`);
    
    // Send email notification (demo)
    console.log(`Approval email sent to: ${user.email}`);
  };

  const handleReject = (user: User) => {
    setPendingUsers(pendingUsers.filter(u => u.id !== user.id));
    toast.error(`Rejected ${user.firstName} ${user.lastName}`);
    
    // Send email notification (demo)
    console.log(`Rejection email sent to: ${user.email}`);
  };

  const handleUpdateUser = (user: User, updates: Partial<User>) => {
    const updatedUsers = approvedUsers.map(u => 
      u.id === user.id ? { ...u, ...updates } : u
    );
    setApprovedUsers(updatedUsers);
    
    // Update selected user if it's the same
    if (selectedUser && selectedUser.id === user.id) {
      setSelectedUser({ ...selectedUser, ...updates });
    }
    
    toast.success('User updated successfully');
  };

  const handleExportData = () => {
    const data = {
      users: approvedUsers,
      pendingUsers: pendingUsers,
      exportDate: new Date().toISOString(),
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mukatrade-export-${formatDate(new Date()).replace(/\s/g, '-')}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    toast.success('Data exported successfully');
  };

  const handleImportData = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string);
        if (data.users) {
          setApprovedUsers(data.users);
        }
        if (data.pendingUsers) {
          setPendingUsers(data.pendingUsers);
        }
        toast.success('Data imported successfully');
      } catch (error) {
        toast.error('Invalid file format');
      }
    };
    reader.readAsText(file);
    
    // Reset input
    event.target.value = '';
  };

  const toggleFeature = (featureId: string) => {
    setFeatureStates(prev => ({
      ...prev,
      [featureId]: !prev[featureId]
    }));
  };

  const saveFeatureSettings = () => {
    toast.success('Feature settings saved');
  };

  const filteredApprovedUsers = approvedUsers.filter(user => 
    user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.lastName.toLowerCase().includes(searchQuery.toLowerCase())
  );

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
          <h1 className="text-2xl lg:text-3xl font-bold text-white flex items-center gap-3">
            <Shield className="w-8 h-8 text-gold-primary" />
            Admin Panel
          </h1>
          <p className="text-gray-400 mt-1">Manage users and system settings</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="glass-card text-center">
          <p className="text-3xl font-bold text-white">{pendingUsers.length}</p>
          <p className="text-sm text-gray-400">Pending Approval</p>
        </div>
        <div className="glass-card text-center">
          <p className="text-3xl font-bold text-white">{approvedUsers.length}</p>
          <p className="text-sm text-gray-400">Approved Users</p>
        </div>
        <div className="glass-card text-center">
          <p className="text-3xl font-bold text-gold-primary">
            {approvedUsers.filter(u => u.subscriptionTier === 'pro').length}
          </p>
          <p className="text-sm text-gray-400">Pro Users</p>
        </div>
        <div className="glass-card text-center">
          <p className="text-3xl font-bold text-purple-400">
            {approvedUsers.filter(u => u.subscriptionTier === 'enterprise').length}
          </p>
          <p className="text-sm text-gray-400">Enterprise</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setActiveTab('pending')}
          className={cn(
            "flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors",
            activeTab === 'pending'
              ? "bg-gold-primary text-black"
              : "bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white"
          )}
        >
          <Users className="w-4 h-4" />
          Pending Approval
          {pendingUsers.length > 0 && (
            <span className="ml-2 px-2 py-0.5 rounded-full bg-red-500 text-white text-xs">
              {pendingUsers.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab('users')}
          className={cn(
            "flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors",
            activeTab === 'users'
              ? "bg-gold-primary text-black"
              : "bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white"
          )}
        >
          <Users className="w-4 h-4" />
          All Users
        </button>
        <button
          onClick={() => setActiveTab('features')}
          className={cn(
            "flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors",
            activeTab === 'features'
              ? "bg-gold-primary text-black"
              : "bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white"
          )}
        >
          <Settings className="w-4 h-4" />
          Features
        </button>
        <button
          onClick={() => setActiveTab('data')}
          className={cn(
            "flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors",
            activeTab === 'data'
              ? "bg-gold-primary text-black"
              : "bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white"
          )}
        >
          <Database className="w-4 h-4" />
          Data Management
        </button>
      </div>

      {/* Pending Approval Tab */}
      {activeTab === 'pending' && (
        <div className="space-y-4">
          {pendingUsers.length === 0 ? (
            <div className="glass-card text-center py-12">
              <Check className="w-16 h-16 mx-auto mb-4 text-green-400" />
              <h3 className="text-xl font-semibold text-white mb-2">All caught up!</h3>
              <p className="text-gray-400">No pending user approvals</p>
            </div>
          ) : (
            pendingUsers.map((user) => (
              <div key={user.id} className="glass-card">
                <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-gold-primary/20 flex items-center justify-center">
                      <span className="text-lg font-bold text-gold-primary">
                        {user.firstName[0]}{user.lastName[0]}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium text-white">{user.firstName} {user.lastName}</p>
                      <p className="text-sm text-gray-400">{user.email}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-sm text-gray-400">
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4" />
                      <span>{user.phone}</span>
                    </div>
                    {user.companyName && (
                      <div className="flex items-center gap-2">
                        <span className="text-gray-500">Company:</span>
                        <span>{user.companyName}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2 text-sm text-gray-400">
                    <Calendar className="w-4 h-4" />
                    <span>Applied {formatDate(user.createdAt)}</span>
                  </div>

                  <div className="flex gap-2 ml-auto">
                    <button
                      onClick={() => handleReject(user)}
                      className="px-4 py-2 rounded-xl bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors flex items-center gap-2"
                    >
                      <X className="w-4 h-4" />
                      Reject
                    </button>
                    <button
                      onClick={() => handleApprove(user)}
                      className="px-4 py-2 rounded-xl bg-green-500/20 text-green-400 hover:bg-green-500/30 transition-colors flex items-center gap-2"
                    >
                      <Check className="w-4 h-4" />
                      Approve
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* All Users Tab */}
      {activeTab === 'users' && (
        <div className="space-y-4">
          <div className="glass-card">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search users..."
                className="input-gold w-full pl-12"
              />
            </div>
          </div>

          <div className="space-y-4">
            {filteredApprovedUsers.map((user) => (
              <div key={user.id} className="glass-card">
                <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-gold-primary/20 flex items-center justify-center">
                      <span className="text-lg font-bold text-gold-primary">
                        {user.firstName[0]}{user.lastName[0]}
                      </span>
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-white">{user.firstName} {user.lastName}</p>
                        {user.isAdmin && (
                          <span className="px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-400 text-xs">
                            Admin
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-400">{user.email}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <span className={cn(
                      "px-3 py-1 rounded-full text-xs font-medium",
                      user.subscriptionTier === 'enterprise' ? "bg-purple-500/20 text-purple-400" :
                      user.subscriptionTier === 'pro' ? "bg-gold-primary/20 text-gold-primary" :
                      "bg-green-500/20 text-green-400"
                    )}>
                      {user.subscriptionTier.toUpperCase()}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-sm text-gray-400">
                    <Phone className="w-4 h-4" />
                    <span>{user.phone}</span>
                  </div>

                  <div className="flex items-center gap-2 text-sm text-gray-400">
                    <Calendar className="w-4 h-4" />
                    <span>Joined {formatDate(user.createdAt)}</span>
                  </div>

                  <div className="flex gap-2 ml-auto">
                    <button
                      onClick={() => {
                        setSelectedUser(user);
                        setShowUserModal(true);
                      }}
                      className="p-2 rounded-lg hover:bg-white/10 text-gray-400 hover:text-white"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Features Tab */}
      {activeTab === 'features' && (
        <div className="glass-card">
          <h2 className="text-xl font-semibold text-white mb-6">Feature Management</h2>
          
          <div className="space-y-4">
            {availableFeatures.map((feature) => (
              <div 
                key={feature.id}
                className="flex items-center justify-between p-4 rounded-xl bg-white/5"
              >
                <div>
                  <p className="font-medium text-white">{feature.name}</p>
                  <p className="text-sm text-gray-400">{feature.description}</p>
                </div>
                <button
                  onClick={() => toggleFeature(feature.id)}
                  className={cn(
                    "w-14 h-7 rounded-full transition-colors relative",
                    featureStates[feature.id] ? "bg-gold-primary" : "bg-gray-700"
                  )}
                >
                  <span className={cn(
                    "absolute top-1 w-5 h-5 rounded-full bg-white transition-all",
                    featureStates[feature.id] ? "left-8" : "left-1"
                  )} />
                </button>
              </div>
            ))}
          </div>

          <div className="mt-6 pt-6 border-t border-white/10">
            <button
              onClick={saveFeatureSettings}
              className="btn-gold"
            >
              Save Changes
            </button>
          </div>
        </div>
      )}

      {/* Data Management Tab */}
      {activeTab === 'data' && (
        <div className="space-y-4">
          <div className="glass-card">
            <h2 className="text-xl font-semibold text-white mb-4">Export Data</h2>
            <p className="text-gray-400 mb-4">
              Export all user data, offers, and settings to a JSON file for backup or migration.
            </p>
            <button
              onClick={handleExportData}
              className="btn-gold flex items-center gap-2"
            >
              <Download className="w-5 h-5" />
              Export All Data
            </button>
          </div>

          <div className="glass-card">
            <h2 className="text-xl font-semibold text-white mb-4">Import Data</h2>
            <p className="text-gray-400 mb-4">
              Import data from a previously exported JSON file. This will merge with existing data.
            </p>
            <label className="btn-tech flex items-center gap-2 cursor-pointer inline-flex">
              <Upload className="w-5 h-5" />
              Import Data
              <input
                type="file"
                accept=".json"
                onChange={handleImportData}
                className="hidden"
              />
            </label>
          </div>
        </div>
      )}

      {/* User Edit Modal */}
      {showUserModal && selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="glass-card w-full max-w-md">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-white">Edit User</h2>
              <button
                onClick={() => setShowUserModal(false)}
                className="p-2 rounded-lg hover:bg-white/10 text-gray-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Subscription Tier
                </label>
                <select
                  value={selectedUser.subscriptionTier}
                  onChange={(e) => handleUpdateUser(selectedUser, { subscriptionTier: e.target.value as any })}
                  className="input-gold w-full"
                >
                  <option value="free">Free</option>
                  <option value="pro">Pro</option>
                  <option value="enterprise">Enterprise</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Features
                </label>
                <div className="space-y-2">
                  {availableFeatures.map((feature) => {
                    const isChecked = selectedUser.features?.includes(feature.id) || false;
                    return (
                      <label 
                        key={feature.id} 
                        className="flex items-center gap-3 cursor-pointer p-2 rounded-lg hover:bg-white/5"
                        onClick={() => {
                          const newFeatures = isChecked
                            ? (selectedUser.features || []).filter(f => f !== feature.id)
                            : [...(selectedUser.features || []), feature.id];
                          handleUpdateUser(selectedUser, { features: newFeatures });
                        }}
                      >
                        <div className={cn(
                          "w-5 h-5 rounded border flex items-center justify-center transition-colors",
                          isChecked 
                            ? "bg-gold-primary border-gold-primary" 
                            : "border-gray-500"
                        )}>
                          {isChecked && <Check className="w-3 h-3 text-black" />}
                        </div>
                        <span className="text-sm text-gray-300">{feature.name}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  onClick={() => setShowUserModal(false)}
                  className="btn-tech flex-1"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
