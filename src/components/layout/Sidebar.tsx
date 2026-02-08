import { 
  LayoutDashboard, 
  Users, 
  FileText, 
  Search, 
  Bot, 
  Send, 
  Settings, 
  Shield, 
  LogOut,
  ChevronLeft,
  ChevronRight,
  Menu,
  X
} from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';

interface SidebarProps {
  currentPage: string;
  onPageChange: (page: string) => void;
  onLogout: () => void;
  isAdmin: boolean;
}

const menuItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'clients', label: 'Buyers & Sellers', icon: Users },
  { id: 'offers', label: 'Offers', icon: FileText },
  { id: 'match', label: 'Find Matches', icon: Search },
  { id: 'ai-extract', label: 'AI Extract', icon: Bot },
  { id: 'sent-offers', label: 'Sent Offers', icon: Send },
  { id: 'settings', label: 'Settings', icon: Settings },
];

const adminItem = { id: 'admin', label: 'Admin Panel', icon: Shield };

export default function Sidebar({ currentPage, onPageChange, onLogout, isAdmin }: SidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const handlePageChange = (pageId: string) => {
    onPageChange(pageId);
    setIsMobileOpen(false);
  };

  return (
    <>
      {/* Mobile Menu Button - Fixed at top left */}
      <button
        onClick={() => setIsMobileOpen(!isMobileOpen)}
        className="fixed top-4 left-4 z-[60] lg:hidden bg-gold-primary text-black p-3 rounded-xl shadow-lg hover:bg-gold-light transition-colors"
      >
        {isMobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
      </button>

      {/* Overlay for mobile */}
      {isMobileOpen && (
        <div 
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[55] lg:hidden"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside 
        className={cn(
          "fixed left-0 top-0 h-full z-[56] transition-all duration-300 bg-[#0a0a0f]",
          isCollapsed ? "w-20" : "w-72",
          isMobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
          "border-r border-gold-primary/20"
        )}
      >
        {/* Logo */}
        <div className="p-4 lg:p-6 border-b border-gold-primary/10">
          <div className={cn(
            "flex items-center gap-3",
            isCollapsed && "justify-center"
          )}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center flex-shrink-0">
              <span className="text-black font-bold text-lg">M</span>
            </div>
            {!isCollapsed && (
              <div>
                <h1 className="font-bold text-lg text-gradient-gold">MukaTrade</h1>
                <p className="text-xs text-gray-500">Gold Sourcing</p>
              </div>
            )}
          </div>
        </div>

        {/* Navigation */}
        <nav className="p-3 lg:p-4 space-y-1 flex-1 overflow-y-auto h-[calc(100%-140px)]">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            
            return (
              <button
                key={item.id}
                onClick={() => handlePageChange(item.id)}
                className={cn(
                  "flex items-center gap-3 px-3 lg:px-4 py-3 rounded-xl transition-all duration-300 w-full text-left",
                  isActive 
                    ? "bg-gradient-to-r from-gold-primary/20 to-transparent border border-gold-primary/30 text-gold-primary" 
                    : "text-gray-400 hover:bg-white/5 hover:text-white",
                  isCollapsed && "justify-center px-2"
                )}
                title={isCollapsed ? item.label : undefined}
              >
                <Icon className={cn("w-5 h-5 flex-shrink-0", isActive && "text-gold-primary")} />
                {!isCollapsed && <span className="text-sm font-medium">{item.label}</span>}
              </button>
            );
          })}

          {/* Admin Panel */}
          {isAdmin && (
            <button
              onClick={() => handlePageChange(adminItem.id)}
              className={cn(
                "flex items-center gap-3 px-3 lg:px-4 py-3 rounded-xl transition-all duration-300 w-full text-left mt-4 border-t border-gold-primary/10 pt-4",
                currentPage === adminItem.id 
                  ? "bg-gradient-to-r from-purple-500/20 to-transparent border border-purple-500/30 text-purple-400" 
                  : "text-gray-400 hover:bg-white/5 hover:text-white",
                isCollapsed && "justify-center px-2"
              )}
              title={isCollapsed ? adminItem.label : undefined}
            >
              <Shield className={cn("w-5 h-5 flex-shrink-0", currentPage === adminItem.id && "text-purple-400")} />
              {!isCollapsed && <span className="text-sm font-medium">{adminItem.label}</span>}
            </button>
          )}
        </nav>

        {/* Collapse Button (Desktop) */}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="hidden lg:flex absolute -right-3 top-1/2 w-6 h-6 bg-gold-primary rounded-full items-center justify-center text-black hover:bg-gold-light transition-colors"
        >
          {isCollapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <ChevronLeft className="w-4 h-4" />
          )}
        </button>

        {/* Logout */}
        <div className="absolute bottom-0 left-0 right-0 p-3 lg:p-4 border-t border-gold-primary/10 bg-[#0a0a0f]">
          <button
            onClick={onLogout}
            className={cn(
              "flex items-center gap-3 px-3 lg:px-4 py-3 rounded-xl transition-colors w-full text-left text-red-400 hover:text-red-300 hover:bg-red-500/10",
              isCollapsed && "justify-center px-2"
            )}
            title={isCollapsed ? "Logout" : undefined}
          >
            <LogOut className="w-5 h-5 flex-shrink-0" />
            {!isCollapsed && <span className="text-sm font-medium">Logout</span>}
          </button>
        </div>
      </aside>
    </>
  );
}
