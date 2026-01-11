/**
 * Composant d'affichage des statistiques d'une archive.
 */

import React from 'react';
import type { ArchiveStats } from '@/types/archive';
import { FileArchive, HardDrive, Layers } from 'lucide-react';

interface ArchiveStatsProps {
  stats: ArchiveStats;
  className?: string;
}

const formatBytes = (bytes: number): string => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${(bytes / Math.pow(k, i)).toFixed(2)} ${sizes[i]}`;
};

export const ArchiveStats: React.FC<ArchiveStatsProps> = ({ stats, className }) => {
  // Top 5 types de fichiers
  const topFileTypes = Object.entries(stats.file_types)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5);

  return (
    <div className={className}>
      <h3 className="text-lg font-semibold mb-4">📊 Statistiques</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {/* Total fichiers */}
        <div className="p-4 bg-card border rounded-lg">
          <div className="flex items-center gap-3">
            <FileArchive className="h-8 w-8 text-primary" />
            <div>
              <p className="text-2xl font-bold">{stats.total_files}</p>
              <p className="text-sm text-muted-foreground">Fichiers</p>
            </div>
          </div>
        </div>

        {/* Taille compressée */}
        <div className="p-4 bg-card border rounded-lg">
          <div className="flex items-center gap-3">
            <HardDrive className="h-8 w-8 text-blue-500" />
            <div>
              <p className="text-2xl font-bold">{formatBytes(stats.total_compressed_size)}</p>
              <p className="text-sm text-muted-foreground">Taille compressée</p>
            </div>
          </div>
        </div>

        {/* Ratio compression */}
        <div className="p-4 bg-card border rounded-lg">
          <div className="flex items-center gap-3">
            <Layers className="h-8 w-8 text-green-500" />
            <div>
              <p className="text-2xl font-bold">{stats.compression_ratio.toFixed(1)}x</p>
              <p className="text-sm text-muted-foreground">Ratio compression</p>
            </div>
          </div>
        </div>
      </div>

      {/* Types de fichiers */}
      <div className="p-4 bg-card border rounded-lg">
        <h4 className="font-medium mb-3">Types de fichiers principaux</h4>
        <div className="space-y-2">
          {topFileTypes.map(([ext, count]) => (
            <div key={ext} className="flex items-center justify-between">
              <span className="text-sm font-mono">{ext}</span>
              <div className="flex items-center gap-2">
                <div className="w-32 h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary"
                    style={{
                      width: `${(count / stats.total_files) * 100}%`,
                    }}
                  />
                </div>
                <span className="text-sm text-muted-foreground w-16 text-right">
                  {count}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
