/**
 * Composant de filtres de recherche pour l'explorateur d'archives.
 */

import React from 'react';
import { Label } from '@/components/ui/label';

interface SearchFiltersProps {
  caseSensitive: boolean;
  onCaseSensitiveChange: (value: boolean) => void;
  extensionFilter: string;
  onExtensionFilterChange: (value: string) => void;
  availableExtensions: string[];
}

export const SearchFilters: React.FC<SearchFiltersProps> = ({
  caseSensitive,
  onCaseSensitiveChange,
  extensionFilter,
  onExtensionFilterChange,
  availableExtensions,
}) => {
  return (
    <div className="p-4 bg-muted/50 rounded-lg space-y-4">
      <h4 className="font-medium text-sm">🔍 Filtres avancés</h4>

      {/* Case sensitive */}
      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id="case-sensitive"
          checked={caseSensitive}
          onChange={(e) => onCaseSensitiveChange(e.target.checked)}
          className="rounded border-gray-300"
        />
        <Label htmlFor="case-sensitive" className="text-sm cursor-pointer">
          Sensible à la casse
        </Label>
      </div>

      {/* Extension filter */}
      <div className="space-y-2">
        <Label htmlFor="extension-filter" className="text-sm">
          Filtrer par extension
        </Label>
        <select
          id="extension-filter"
          value={extensionFilter}
          onChange={(e) => onExtensionFilterChange(e.target.value)}
          className="w-full p-2 border rounded-md bg-background text-sm"
        >
          <option value="">Toutes les extensions</option>
          {availableExtensions
            .sort()
            .map((ext) => (
              <option key={ext} value={ext}>
                {ext}
              </option>
            ))}
        </select>
      </div>

      {/* Suggestions */}
      <div className="text-xs text-muted-foreground space-y-1">
        <p className="font-medium">💡 Astuces de recherche :</p>
        <ul className="list-disc list-inside space-y-1 pl-2">
          <li><code className="bg-background px-1 rounded">dragon</code> - Cherche "dragon" dans les noms</li>
          <li><code className="bg-background px-1 rounded">*.mdl</code> - Tous les fichiers .mdl</li>
          <li><code className="bg-background px-1 rounded">*.dds</code> - Toutes les textures</li>
        </ul>
      </div>
    </div>
  );
};
