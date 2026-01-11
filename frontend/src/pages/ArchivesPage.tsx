import { Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function ArchivesPage() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Archives</h1>
          <p className="text-muted-foreground">
            Gérez vos archives sources (.vpk, .pfs, ...)
          </p>
        </div>
        <Button>
          <Upload className="mr-2 h-4 w-4" />
          Importer Archive
        </Button>
      </div>

      {/* Drop Zone */}
      <div className="border-2 border-dashed border-border rounded-lg p-12 text-center hover:border-primary/50 transition-colors cursor-pointer">
        <div className="flex flex-col items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
            <Upload className="h-8 w-8 text-primary" />
          </div>
          <div>
            <p className="text-lg font-medium">
              Glissez-déposez vos fichiers ici
            </p>
            <p className="text-sm text-muted-foreground">
              ou cliquez pour sélectionner
            </p>
          </div>
          <p className="text-xs text-muted-foreground">
            Formats supportés: .vpk, .pfs (max 500MB)
          </p>
        </div>
      </div>

      {/* Archives List */}
      <div className="rounded-lg border bg-card">
        <div className="p-4 border-b border-border">
          <h2 className="font-semibold">Archives Récentes</h2>
        </div>
        <div className="p-8 text-center text-muted-foreground">
          <p>Aucune archive importée pour le moment.</p>
          <p className="text-sm mt-1">
            Importez votre première archive EQ2 pour commencer.
          </p>
        </div>
      </div>
    </div>
  );
}

