import { useState } from 'react';
import { 
  User, 
  Bell, 
  CreditCard, 
  Shield, 
  Save,
  Check,
  Crown,
  Sparkles,
  Zap
} from 'lucide-react';
import { useAuthStore } from '@/store';
import { cn, getTrialDaysRemaining } from '@/lib/utils';
import { toast } from 'sonner';

const subscriptionPlans = [
  {
    id: 'free',
    name: 'Free Trial',
    price: 0,
    period: 'month',
    features: [
      '14 days free trial',
      'Up to 10 offers',
      'Up to 20 clients',
      'Basic matching',
      'Email support',
    ],
    notIncluded: [
      'AI extraction',
      'WhatsApp integration',
      'Priority support',
    ],
  },
  {
    id: 'pro',
    name: 'Pro',
    price: 25,
    period: 'month',
    yearlyPrice: 240,
    yearlyPeriod: 'year',
    features: [
      'Unlimited offers',
      'Unlimited clients',
      'Advanced matching algorithm',
      'AI offer extraction',
      'WhatsApp integration',
      'Priority support',
    ],
    notIncluded: [],
    popular: true,
  },
];

export default function SettingsPage() {
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = useState('profile');
  const [isSaving, setIsSaving] = useState(false);

  // Profile form
  const [profileForm, setProfileForm] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.email || '',
    phone: user?.phone || '',
    companyName: user?.companyName || '',
  });

  // Notification settings
  const [notifications, setNotifications] = useState({
    emailMatches: true,
    emailOffers: true,
    emailUpdates: false,
    pushMatches: true,
    pushMessages: true,
  });

  const handleSaveProfile = async () => {
    setIsSaving(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    toast.success('Profile updated successfully');
    setIsSaving(false);
  };

  const handleSaveNotifications = async () => {
    setIsSaving(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    toast.success('Notification preferences saved');
    setIsSaving(false);
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'subscription', label: 'Subscription', icon: CreditCard },
    { id: 'security', label: 'Security', icon: Shield },
  ];

  const trialDays = user?.freeTrialStartDate 
    ? getTrialDaysRemaining(new Date(user.freeTrialStartDate), user.freeTrialDays)
    : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white">Settings</h1>
        <p className="text-gray-400 mt-1">Manage your account and preferences</p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors",
                activeTab === tab.id
                  ? "bg-gold-primary text-black"
                  : "bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white"
              )}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Profile Tab */}
      {activeTab === 'profile' && (
        <div className="glass-card max-w-2xl">
          <h2 className="text-xl font-semibold text-white mb-6">Profile Information</h2>
          
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  First Name
                </label>
                <input
                  type="text"
                  value={profileForm.firstName}
                  onChange={(e) => setProfileForm({ ...profileForm, firstName: e.target.value })}
                  className="input-gold w-full"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Last Name
                </label>
                <input
                  type="text"
                  value={profileForm.lastName}
                  onChange={(e) => setProfileForm({ ...profileForm, lastName: e.target.value })}
                  className="input-gold w-full"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Email Address
              </label>
              <input
                type="email"
                value={profileForm.email}
                onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                className="input-gold w-full"
                disabled
              />
              <p className="mt-1 text-xs text-gray-500">Email cannot be changed</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Phone Number
              </label>
              <input
                type="tel"
                value={profileForm.phone}
                onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                className="input-gold w-full"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Company Name
              </label>
              <input
                type="text"
                value={profileForm.companyName}
                onChange={(e) => setProfileForm({ ...profileForm, companyName: e.target.value })}
                className="input-gold w-full"
              />
            </div>

            <div className="pt-4">
              <button
                onClick={handleSaveProfile}
                disabled={isSaving}
                className="btn-gold flex items-center gap-2 disabled:opacity-50"
              >
                {isSaving ? (
                  <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <Save className="w-5 h-5" />
                )}
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Notifications Tab */}
      {activeTab === 'notifications' && (
        <div className="glass-card max-w-2xl">
          <h2 className="text-xl font-semibold text-white mb-6">Notification Preferences</h2>
          
          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-medium text-gray-300 mb-4">Email Notifications</h3>
              <div className="space-y-3">
                <label className="flex items-center justify-between p-4 rounded-xl bg-white/5 cursor-pointer hover:bg-white/10 transition-colors">
                  <div>
                    <p className="text-white">New Matches</p>
                    <p className="text-sm text-gray-400">Get notified when new matches are found</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={notifications.emailMatches}
                    onChange={(e) => setNotifications({ ...notifications, emailMatches: e.target.checked })}
                    className="w-5 h-5 accent-gold-primary"
                  />
                </label>
                
                <label className="flex items-center justify-between p-4 rounded-xl bg-white/5 cursor-pointer hover:bg-white/10 transition-colors">
                  <div>
                    <p className="text-white">Offer Updates</p>
                    <p className="text-sm text-gray-400">Get notified when offers are updated</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={notifications.emailOffers}
                    onChange={(e) => setNotifications({ ...notifications, emailOffers: e.target.checked })}
                    className="w-5 h-5 accent-gold-primary"
                  />
                </label>
                
                <label className="flex items-center justify-between p-4 rounded-xl bg-white/5 cursor-pointer hover:bg-white/10 transition-colors">
                  <div>
                    <p className="text-white">Product Updates</p>
                    <p className="text-sm text-gray-400">Get notified about new features and updates</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={notifications.emailUpdates}
                    onChange={(e) => setNotifications({ ...notifications, emailUpdates: e.target.checked })}
                    className="w-5 h-5 accent-gold-primary"
                  />
                </label>
              </div>
            </div>

            <div className="pt-4">
              <button
                onClick={handleSaveNotifications}
                disabled={isSaving}
                className="btn-gold flex items-center gap-2 disabled:opacity-50"
              >
                {isSaving ? (
                  <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <Save className="w-5 h-5" />
                )}
                Save Preferences
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Subscription Tab */}
      {activeTab === 'subscription' && (
        <div className="space-y-6">
          {/* Current Plan */}
          <div className="glass-card">
            <h2 className="text-xl font-semibold text-white mb-4">Current Plan</h2>
            <div className="flex items-center gap-4">
              <div className={cn(
                "w-16 h-16 rounded-2xl flex items-center justify-center",
                user?.subscriptionTier === 'enterprise' ? "bg-purple-500/20" :
                user?.subscriptionTier === 'pro' ? "bg-gold-primary/20" : "bg-green-500/20"
              )}>
                {user?.subscriptionTier === 'enterprise' ? (
                  <Sparkles className="w-8 h-8 text-purple-400" />
                ) : user?.subscriptionTier === 'pro' ? (
                  <Crown className="w-8 h-8 text-gold-primary" />
                ) : (
                  <Zap className="w-8 h-8 text-green-400" />
                )}
              </div>
              <div>
                <p className="text-2xl font-bold text-white capitalize">
                  {user?.subscriptionTier} Plan
                </p>
                {trialDays > 0 && user?.subscriptionTier === 'free' && (
                  <p className="text-gold-primary">
                    {trialDays} days of free trial remaining
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Plans */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {subscriptionPlans.map((plan) => (
              <div 
                key={plan.id}
                className={cn(
                  "glass-card relative",
                  plan.popular && "border-gold-primary/50"
                )}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="px-4 py-1 rounded-full bg-gold-primary text-black text-xs font-medium">
                      Most Popular
                    </span>
                  </div>
                )}
                
                <div className="text-center mb-6">
                  <h3 className="text-xl font-semibold text-white">{plan.name}</h3>
                  <div className="mt-4">
                    <span className="text-4xl font-bold text-white">${plan.price}</span>
                    <span className="text-gray-400">/month</span>
                  </div>
                  {plan.yearlyPrice && (
                    <div className="mt-2 p-2 rounded-lg bg-gold-primary/10 border border-gold-primary/30">
                      <p className="text-sm text-gold-primary">
                        <span className="font-semibold">${plan.yearlyPrice}/year</span>
                        <span className="text-gray-400 ml-1">(save 20%)</span>
                      </p>
                      <p className="text-xs text-gray-500">Equivalent to $20/month</p>
                    </div>
                  )}
                </div>

                <ul className="space-y-3 mb-6">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-center gap-3 text-sm text-gray-300">
                      <Check className="w-4 h-4 text-green-400 flex-shrink-0" />
                      {feature}
                    </li>
                  ))}
                  {plan.notIncluded.map((feature) => (
                    <li key={feature} className="flex items-center gap-3 text-sm text-gray-500">
                      <span className="w-4 h-4 rounded-full border border-gray-600 flex-shrink-0"></span>
                      {feature}
                    </li>
                  ))}
                </ul>

                <button
                  onClick={() => toast.info('Subscription upgrade coming soon!')}
                  className={cn(
                    "w-full py-3 rounded-xl font-medium transition-colors",
                    user?.subscriptionTier === plan.id
                      ? "bg-green-500/20 text-green-400 cursor-default"
                      : plan.popular
                      ? "bg-gold-primary text-black hover:bg-gold-light"
                      : "bg-white/10 text-white hover:bg-white/20"
                  )}
                  disabled={user?.subscriptionTier === plan.id}
                >
                  {user?.subscriptionTier === plan.id ? 'Current Plan' : 'Upgrade'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Security Tab */}
      {activeTab === 'security' && (
        <div className="glass-card max-w-2xl">
          <h2 className="text-xl font-semibold text-white mb-6">Security Settings</h2>
          
          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-medium text-gray-300 mb-4">Change Password</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Current Password
                  </label>
                  <input
                    type="password"
                    placeholder="Enter current password"
                    className="input-gold w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    New Password
                  </label>
                  <input
                    type="password"
                    placeholder="Enter new password"
                    className="input-gold w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    placeholder="Confirm new password"
                    className="input-gold w-full"
                  />
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-white/10">
              <button
                onClick={() => toast.info('Password change coming soon!')}
                className="btn-gold"
              >
                Update Password
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
