import { Box, Eye, Grid3X3, Maximize2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function ViewerPage() {
  return (
    <div className="space-y-6 h-full">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Viewer 3D</h1>
          <p className="text-muted-foreground">
            Prévisualisez vos modèles avant export
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="icon">
            <Grid3X3 className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon">
            <Eye className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon">
            <Maximize2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* 3D Viewer */}
      <div className="canvas-container h-[600px] flex items-center justify-center">
        <div className="text-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 mx-auto mb-4">
            <Box className="h-10 w-10 text-primary animate-spin3d" />
          </div>
          <p className="text-lg font-medium text-foreground">
            Aucun modèle chargé
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            Sélectionnez un asset depuis les archives pour le prévisualiser
          </p>
        </div>
      </div>

      {/* Stats Panel */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'Vertices', value: '-' },
          { label: 'Triangles', value: '-' },
          { label: 'Materials', value: '-' },
          { label: 'Textures', value: '-' },
        ].map((stat) => (
          <div key={stat.label} className="rounded-lg border bg-card p-4 text-center">
            <p className="text-2xl font-bold">{stat.value}</p>
            <p className="text-sm text-muted-foreground">{stat.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

