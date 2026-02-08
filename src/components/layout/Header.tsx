import { Bell, User, Crown, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { cn, getTrialDaysRemaining } from '@/lib/utils';
import type { User as UserType } from '@/types';

interface HeaderProps {
  user: UserType | null;
  onPageChange: (page: string) => void;
}

export default function Header({ user, onPageChange }: HeaderProps) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  const trialDays = user?.freeTrialStartDate 
    ? getTrialDaysRemaining(new Date(user.freeTrialStartDate), user.freeTrialDays)
    : 0;

  const isTrialActive = trialDays > 0;

  return (
    <header className="fixed top-0 right-0 left-64 h-16 z-40 bg-background/80 backdrop-blur-lg border-b border-gold-primary/10">
      <div className="h-full px-6 flex items-center justify-between">
        {/* Page Title */}
        <div>
          <h2 className="text-xl font-semibold text-white">
            Welcome back, <span className="text-gradient-gold">{user?.firstName}</span>
          </h2>
        </div>

        {/* Right Side */}
        <div className="flex items-center gap-4">
          {/* Subscription Badge */}
          <div className={cn(
            "flex items-center gap-2 px-3 py-1.5 rounded-full text-sm",
            user?.subscriptionTier === 'enterprise' ? "bg-purple-500/20 text-purple-400 border border-purple-500/30" :
            user?.subscriptionTier === 'pro' ? "bg-gold-primary/20 text-gold-primary border border-gold-primary/30" :
            isTrialActive ? "bg-green-500/20 text-green-400 border border-green-500/30" :
            "bg-gray-500/20 text-gray-400 border border-gray-500/30"
          )}>
            {user?.subscriptionTier === 'enterprise' ? (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Enterprise</span>
              </>
            ) : user?.subscriptionTier === 'pro' ? (
              <>
                <Crown className="w-4 h-4" />
                <span>Pro</span>
              </>
            ) : isTrialActive ? (
              <>
                <Sparkles className="w-4 h-4" />
                <span>{trialDays} days trial</span>
              </>
            ) : (
              <>
                <span>Free Plan</span>
              </>
            )}
          </div>

          {/* Notifications */}
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative p-2 rounded-xl hover:bg-white/5 transition-colors"
            >
              <Bell className="w-5 h-5 text-gray-400" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-gold-primary rounded-full animate-pulse"></span>
            </button>

            {showNotifications && (
              <div className="absolute right-0 top-full mt-2 w-80 glass-card z-50">
                <div className="p-4 border-b border-white/10">
                  <h3 className="font-semibold text-white">Notifications</h3>
                </div>
                <div className="p-4 space-y-3">
                  <div className="flex gap-3">
                    <div className="w-2 h-2 mt-2 bg-gold-primary rounded-full flex-shrink-0"></div>
                    <div>
                      <p className="text-sm text-white">New match found for your offer</p>
                      <p className="text-xs text-gray-500">2 minutes ago</p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <div className="w-2 h-2 mt-2 bg-blue-400 rounded-full flex-shrink-0"></div>
                    <div>
                      <p className="text-sm text-white">Welcome to MukaTrade!</p>
                      <p className="text-xs text-gray-500">1 hour ago</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Profile */}
          <div className="relative">
            <button
              onClick={() => setShowProfile(!showProfile)}
              className="flex items-center gap-3 p-2 rounded-xl hover:bg-white/5 transition-colors"
            >
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-gold-primary to-orange-500 flex items-center justify-center">
                <User className="w-4 h-4 text-black" />
              </div>
              <span className="text-sm text-white hidden sm:block">
                {user?.firstName} {user?.lastName}
              </span>
            </button>

            {showProfile && (
              <div className="absolute right-0 top-full mt-2 w-64 glass-card z-50">
                <div className="p-4 border-b border-white/10">
                  <p className="font-semibold text-white">{user?.firstName} {user?.lastName}</p>
                  <p className="text-sm text-gray-400">{user?.email}</p>
                </div>
                <div className="p-2">
                  <button
                    onClick={() => {
                      onPageChange('settings');
                      setShowProfile(false);
                    }}
                    className="w-full text-left px-4 py-2 rounded-lg hover:bg-white/5 text-sm text-gray-300 hover:text-white transition-colors"
                  >
                    Settings
                  </button>
                  <button
                    onClick={() => {
                      onPageChange('settings');
                      setShowProfile(false);
                    }}
                    className="w-full text-left px-4 py-2 rounded-lg hover:bg-white/5 text-sm text-gray-300 hover:text-white transition-colors"
                  >
                    Subscription
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
