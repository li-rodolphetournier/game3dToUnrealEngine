/**
 * Composant de liste de fichiers d'une archive.
 */

import React from 'react';
import type { ArchiveFileEntry } from '@/types/archive';
import { Download, FileText, Image, Box, File } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface FileListProps {
  files: ArchiveFileEntry[];
  onExtract: (file: ArchiveFileEntry) => void;
  isExtracting: boolean;
}

const getFileIcon = (extension: string) => {
  const ext = extension.toLowerCase();
  
  if (['.mdl', '.ter', '.vnb', '.fbx', '.gltf'].includes(ext)) {
    return <Box className="h-4 w-4 text-blue-500" />;
  }
  if (['.dds', '.png', '.jpg', '.jpeg', '.tga'].includes(ext)) {
    return <Image className="h-4 w-4 text-green-500" />;
  }
  if (['.txt', '.xml', '.json', '.ini'].includes(ext)) {
    return <FileText className="h-4 w-4 text-yellow-500" />;
  }
  
  return <File className="h-4 w-4 text-muted-foreground" />;
};

const formatBytes = (bytes: number): string => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`;
};

export const FileList: React.FC<FileListProps> = ({ files, onExtract, isExtracting }) => {
  if (files.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <FileText className="mx-auto h-12 w-12 mb-4 opacity-50" />
        <p className="text-lg font-medium">Aucun fichier trouvé</p>
        <p className="text-sm">Essayez un autre pattern de recherche</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between mb-2">
        <p className="text-sm text-muted-foreground">
          {files.length} fichier{files.length > 1 ? 's' : ''} trouvé{files.length > 1 ? 's' : ''}
        </p>
      </div>

      <div className="border rounded-lg divide-y max-h-[600px] overflow-y-auto">
        {files.map((file, index) => (
          <div
            key={`${file.path}-${index}`}
            className="p-3 hover:bg-muted/50 transition-colors flex items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3 flex-1 min-w-0">
              {getFileIcon(file.extension)}
              
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm truncate">{file.name}</p>
                <p className="text-xs text-muted-foreground truncate">
                  {file.path}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-mono">{formatBytes(file.uncompressed_size)}</p>
                {file.is_compressed && (
                  <p className="text-xs text-muted-foreground">
                    {formatBytes(file.compressed_size)} compressé
                  </p>
                )}
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={() => onExtract(file)}
                disabled={isExtracting}
              >
                <Download className="h-4 w-4" />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
