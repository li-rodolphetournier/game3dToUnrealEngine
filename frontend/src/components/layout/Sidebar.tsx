import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Archive, 
  Repeat, 
  Eye, 
  Settings,
  Gamepad2
} from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/archives', icon: Archive, label: 'Archives' },
  { to: '/conversion', icon: Repeat, label: 'Conversion' },
  { to: '/viewer', icon: Eye, label: 'Viewer 3D' },
  { to: '/settings', icon: Settings, label: 'Paramètres' },
];

export const Sidebar = () => {
  return (
    <aside className="flex w-64 flex-col border-r border-border bg-card">
      {/* Logo */}
      <div className="flex h-16 items-center gap-3 border-b border-border px-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-purple-600">
          <Gamepad2 className="h-6 w-6 text-white" />
        </div>
        <div>
          <h1 className="font-display text-lg font-bold text-foreground">
            Model Migrator
          </h1>
          <p className="text-xs text-muted-foreground">3D → UE5</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 p-4">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
              )
            }
          >
            <Icon className="h-5 w-5" />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="border-t border-border p-4">
        <div className="rounded-lg bg-secondary/50 p-3">
          <p className="text-xs text-muted-foreground">
            Version 1.0.0
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            © 2025 Model Migrator
          </p>
        </div>
      </div>
    </aside>
  );
};

