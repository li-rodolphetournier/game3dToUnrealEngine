import { Play, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function ConversionPage() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Conversion</h1>
          <p className="text-muted-foreground">
            Convertissez vos assets vers UE5
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Settings className="mr-2 h-4 w-4" />
            Options
          </Button>
          <Button>
            <Play className="mr-2 h-4 w-4" />
            Nouvelle Conversion
          </Button>
        </div>
      </div>

      {/* Wizard Steps */}
      <div className="flex items-center justify-between rounded-lg border bg-card p-4">
        {['Source', 'Assets', 'Options', 'Export', 'Résumé'].map((step, i) => (
          <div key={step} className="flex items-center gap-3">
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium ${
                i === 0
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-secondary text-muted-foreground'
              }`}
            >
              {i + 1}
            </div>
            <span className={i === 0 ? 'font-medium' : 'text-muted-foreground'}>
              {step}
            </span>
            {i < 4 && (
              <div className="h-px w-12 bg-border" />
            )}
          </div>
        ))}
      </div>

      {/* Content */}
      <div className="rounded-lg border bg-card p-8 text-center">
        <p className="text-muted-foreground">
          Sélectionnez une archive source pour commencer la conversion.
        </p>
      </div>

      {/* Jobs History */}
      <div className="rounded-lg border bg-card">
        <div className="p-4 border-b border-border">
          <h2 className="font-semibold">Jobs Récents</h2>
        </div>
        <div className="p-8 text-center text-muted-foreground">
          <p>Aucun job de conversion récent.</p>
        </div>
      </div>
    </div>
  );
}

