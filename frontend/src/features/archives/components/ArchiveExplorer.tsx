/**
 * Composant principal d'exploration d'archives VPK/PFS.
 */

import React, { useState, useCallback } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Search, FolderOpen, Download, Filter, FileText } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/use-toast';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';

import { archiveApi } from '@/lib/api/archiveApi';
import type { ArchiveInfo, ArchiveFileEntry } from '@/types/archive';

import { ArchiveStats } from './ArchiveStats';
import { FileList } from './FileList';
import { SearchFilters } from './SearchFilters';

interface ArchiveExplorerProps {
  className?: string;
}

export const ArchiveExplorer: React.FC<ArchiveExplorerProps> = ({ className }) => {
  const { toast } = useToast();
  
  // État
  const [archivePath, setArchivePath] = useState<string>('');
  const [openedArchive, setOpenedArchive] = useState<ArchiveInfo | null>(null);
  const [searchPattern, setSearchPattern] = useState<string>('');
  const [caseSensitive, setCaseSensitive] = useState<boolean>(false);
  const [extensionFilter, setExtensionFilter] = useState<string>('');
  const [showFilters, setShowFilters] = useState<boolean>(false);

  // Mutation pour ouvrir une archive
  const openArchiveMutation = useMutation({
    mutationFn: archiveApi.openArchive,
    onSuccess: (data) => {
      setOpenedArchive(data);
      toast({
        title: '✅ Archive ouverte',
        description: `${data.file_count} fichiers trouvés`,
      });
    },
    onError: (error: any) => {
      toast({
        title: '❌ Erreur',
        description: error.response?.data?.detail || 'Impossible d\'ouvrir l\'archive',
        variant: 'destructive',
      });
    },
  });

  // Query pour rechercher des fichiers
  const { data: searchResults, isLoading: isSearching } = useQuery({
    queryKey: ['archive-search', openedArchive?.archive_path, searchPattern, caseSensitive, extensionFilter],
    queryFn: () =>
      archiveApi.searchFiles({
        archive_path: openedArchive!.archive_path,
        search_pattern: searchPattern || '*',
        case_sensitive: caseSensitive,
        extension_filter: extensionFilter || undefined,
      }),
    enabled: !!openedArchive,
    staleTime: 30000,
  });

  // Query pour les statistiques
  const { data: stats } = useQuery({
    queryKey: ['archive-stats', openedArchive?.archive_path],
    queryFn: () => archiveApi.getStats(openedArchive!.archive_path),
    enabled: !!openedArchive,
  });

  // Mutation pour extraire un fichier
  const extractFileMutation = useMutation({
    mutationFn: ({ archivePath, filePath }: { archivePath: string; filePath: string }) =>
      archiveApi.extractFile(archivePath, filePath),
    onSuccess: (blob, variables) => {
      // Télécharger le fichier
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = variables.filePath.split('/').pop() || 'file';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast({
        title: '✅ Fichier extrait',
        description: 'Le téléchargement a commencé',
      });
    },
    onError: () => {
      toast({
        title: '❌ Erreur',
        description: 'Impossible d\'extraire le fichier',
        variant: 'destructive',
      });
    },
  });

  // Handlers
  const handleOpenArchive = useCallback(() => {
    if (!archivePath.trim()) {
      toast({
        title: '⚠️ Attention',
        description: 'Veuillez entrer un chemin d\'archive',
        variant: 'destructive',
      });
      return;
    }
    openArchiveMutation.mutate(archivePath);
  }, [archivePath, openArchiveMutation, toast]);

  const handleExtractFile = useCallback(
    (entry: ArchiveFileEntry) => {
      if (!openedArchive) return;
      extractFileMutation.mutate({
        archivePath: openedArchive.archive_path,
        filePath: entry.path,
      });
    },
    [openedArchive, extractFileMutation]
  );

  const handleSearch = useCallback(() => {
    // La recherche se fait automatiquement via React Query
  }, []);

  return (
    <div className={className}>
      {/* Header - Sélection d'archive */}
      <div className="space-y-4 mb-6">
        <div className="flex gap-2">
          <Input
            type="text"
            placeholder="Chemin de l'archive (ex: C:/EverQuest2/eq2_character_models.vpk)"
            value={archivePath}
            onChange={(e) => setArchivePath(e.target.value)}
            className="flex-1"
            disabled={openArchiveMutation.isPending}
          />
          <Button
            onClick={handleOpenArchive}
            disabled={openArchiveMutation.isPending || !archivePath.trim()}
          >
            {openArchiveMutation.isPending ? (
              <LoadingSpinner />
            ) : (
              <>
                <FolderOpen className="mr-2 h-4 w-4" />
                Ouvrir
              </>
            )}
          </Button>
        </div>

        {/* Info archive ouverte */}
        {openedArchive && (
          <div className="p-4 bg-muted rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">{openedArchive.archive_path.split('/').pop()}</p>
                <p className="text-sm text-muted-foreground">
                  {openedArchive.archive_type.toUpperCase()} v{openedArchive.version} • {openedArchive.file_count} fichiers
                </p>
              </div>
              <FileText className="h-8 w-8 text-muted-foreground" />
            </div>
          </div>
        )}
      </div>

      {/* Statistiques */}
      {stats && <ArchiveStats stats={stats} className="mb-6" />}

      {/* Zone de recherche */}
      {openedArchive && (
        <div className="space-y-4">
          {/* Barre de recherche */}
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Rechercher... (ex: dragon, *.mdl)"
                value={searchPattern}
                onChange={(e) => setSearchPattern(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
            >
              <Filter className="h-4 w-4" />
            </Button>
          </div>

          {/* Filtres avancés */}
          {showFilters && (
            <SearchFilters
              caseSensitive={caseSensitive}
              onCaseSensitiveChange={setCaseSensitive}
              extensionFilter={extensionFilter}
              onExtensionFilterChange={setExtensionFilter}
              availableExtensions={stats?.file_types ? Object.keys(stats.file_types) : []}
            />
          )}

          {/* Liste des fichiers */}
          {isSearching ? (
            <div className="flex justify-center py-12">
              <LoadingSpinner />
            </div>
          ) : searchResults ? (
            <FileList
              files={searchResults.results}
              onExtract={handleExtractFile}
              isExtracting={extractFileMutation.isPending}
            />
          ) : null}
        </div>
      )}

      {/* État vide */}
      {!openedArchive && (
        <div className="text-center py-12 text-muted-foreground">
          <FolderOpen className="mx-auto h-12 w-12 mb-4 opacity-50" />
          <p className="text-lg font-medium">Aucune archive ouverte</p>
          <p className="text-sm">Entrez un chemin d'archive VPK ou PFS ci-dessus</p>
        </div>
      )}
    </div>
  );
};
