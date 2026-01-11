import { 
  Archive, 
  CheckCircle2, 
  Clock, 
  Cpu,
  FileBox,
  TrendingUp
} from 'lucide-react';

const stats = [
  {
    title: 'Archives Chargées',
    value: '12',
    change: '+2 cette semaine',
    icon: Archive,
    color: 'text-blue-500',
  },
  {
    title: 'Assets Traités',
    value: '1,847',
    change: '+156 aujourd\'hui',
    icon: FileBox,
    color: 'text-green-500',
  },
  {
    title: 'Jobs en Cours',
    value: '3',
    change: '~15 min restantes',
    icon: Clock,
    color: 'text-yellow-500',
  },
  {
    title: 'Conversions Réussies',
    value: '98.5%',
    change: '+0.5% vs mois dernier',
    icon: CheckCircle2,
    color: 'text-emerald-500',
  },
];

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Vue d'ensemble de vos conversions 3D
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.title}
            className="rounded-lg border bg-card p-6 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </p>
              <stat.icon className={`h-5 w-5 ${stat.color}`} />
            </div>
            <div className="mt-2">
              <p className="text-3xl font-bold">{stat.value}</p>
              <p className="text-xs text-muted-foreground mt-1">
                {stat.change}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {/* Recent Activity */}
        <div className="col-span-2 rounded-lg border bg-card p-6">
          <h2 className="text-lg font-semibold mb-4">Activité Récente</h2>
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="flex items-center gap-4 rounded-lg bg-secondary/30 p-3"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                  <Cpu className="h-5 w-5 text-primary" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium">
                    Conversion zone_antonica.ter
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Il y a {i * 5} minutes
                  </p>
                </div>
                <span className="text-xs text-green-500 font-medium">
                  Terminé
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* System Status */}
        <div className="rounded-lg border bg-card p-6">
          <h2 className="text-lg font-semibold mb-4">Statut Système</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">CPU</span>
              <div className="flex items-center gap-2">
                <div className="h-2 w-24 rounded-full bg-secondary">
                  <div className="h-full w-1/3 rounded-full bg-green-500" />
                </div>
                <span className="text-xs">32%</span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">RAM</span>
              <div className="flex items-center gap-2">
                <div className="h-2 w-24 rounded-full bg-secondary">
                  <div className="h-full w-2/3 rounded-full bg-yellow-500" />
                </div>
                <span className="text-xs">67%</span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">GPU</span>
              <div className="flex items-center gap-2">
                <div className="h-2 w-24 rounded-full bg-secondary">
                  <div className="h-full w-1/2 rounded-full bg-blue-500" />
                </div>
                <span className="text-xs">48%</span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Disk</span>
              <div className="flex items-center gap-2">
                <div className="h-2 w-24 rounded-full bg-secondary">
                  <div className="h-full w-1/4 rounded-full bg-emerald-500" />
                </div>
                <span className="text-xs">24%</span>
              </div>
            </div>
          </div>
          
          <div className="mt-6 pt-4 border-t border-border">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-green-500" />
              <span className="text-sm text-green-500">Système optimal</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

