import { ArchiveExplorer } from '@/features/archives/components/ArchiveExplorer';

export default function ArchivesPage() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">🗂️ Explorateur d'Archives</h1>
        <p className="text-muted-foreground">
          Explorez et extrayez des fichiers depuis vos archives EverQuest 2 (.vpk, .pfs)
        </p>
      </div>

      {/* Archive Explorer */}
      <ArchiveExplorer />
    </div>
  );
}

