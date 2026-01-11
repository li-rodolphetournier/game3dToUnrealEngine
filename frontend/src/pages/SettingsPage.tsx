import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useTheme } from '@/components/theme-provider';
import { Sun, Moon, Monitor } from 'lucide-react';

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="space-y-8 max-w-2xl">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Paramètres</h1>
        <p className="text-muted-foreground">
          Configurez l'application selon vos besoins
        </p>
      </div>

      {/* Theme Settings */}
      <div className="rounded-lg border bg-card p-6 space-y-6">
        <h2 className="text-lg font-semibold">Apparence</h2>
        
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium">Thème</label>
            <div className="flex gap-2 mt-2">
              <Button
                variant={theme === 'light' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setTheme('light')}
                className="flex items-center gap-2"
              >
                <Sun className="h-4 w-4" />
                Clair
              </Button>
              <Button
                variant={theme === 'dark' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setTheme('dark')}
                className="flex items-center gap-2"
              >
                <Moon className="h-4 w-4" />
                Sombre
              </Button>
              <Button
                variant={theme === 'system' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setTheme('system')}
                className="flex items-center gap-2"
              >
                <Monitor className="h-4 w-4" />
                Système
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* General Settings */}
      <div className="rounded-lg border bg-card p-6 space-y-6">
        <h2 className="text-lg font-semibold">Général</h2>
        
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium">
              Dossier de sortie par défaut
            </label>
            <div className="flex gap-2 mt-1">
              <Input placeholder="C:\Output" className="flex-1" />
              <Button variant="outline">Parcourir</Button>
            </div>
          </div>
          
          <div>
            <label className="text-sm font-medium">
              Projet UE5 (optionnel)
            </label>
            <div className="flex gap-2 mt-1">
              <Input placeholder="C:\UE5Projects\MyProject" className="flex-1" />
              <Button variant="outline">Parcourir</Button>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Pour l'export direct via Datasmith
            </p>
          </div>
        </div>
      </div>

      {/* Processing Settings */}
      <div className="rounded-lg border bg-card p-6 space-y-6">
        <h2 className="text-lg font-semibold">Traitement</h2>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Optimisation Nanite</p>
              <p className="text-sm text-muted-foreground">
                Optimiser les meshes pour UE5 Nanite
              </p>
            </div>
            <Button variant="outline" size="sm">Activé</Button>
          </div>
          
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Upscaling IA</p>
              <p className="text-sm text-muted-foreground">
                Améliorer les textures avec Real-ESRGAN
              </p>
            </div>
            <Button variant="outline" size="sm">4x</Button>
          </div>
          
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Génération LODs</p>
              <p className="text-sm text-muted-foreground">
                Créer automatiquement les niveaux de détail
              </p>
            </div>
            <Button variant="outline" size="sm">4 LODs</Button>
          </div>
        </div>
      </div>

      {/* AI Settings */}
      <div className="rounded-lg border bg-card p-6 space-y-6">
        <h2 className="text-lg font-semibold">IA / GPU</h2>
        
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium">Modèle IA</label>
            <Input value="realesrgan-x4plus" className="mt-1" readOnly />
          </div>
          
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Utiliser GPU</p>
              <p className="text-sm text-muted-foreground">
                Accélérer le traitement avec CUDA
              </p>
            </div>
            <Button variant="outline" size="sm">Activé</Button>
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button>Sauvegarder les paramètres</Button>
      </div>
    </div>
  );
}

