/**
 * Types pour les archives VPK/PFS.
 */

export enum ArchiveType {
  VPK = "vpk",
  PFS = "pfs",
}

export interface ArchiveFileEntry {
  path: string;
  name: string;
  extension: string;
  offset: number;
  compressed_size: number;
  uncompressed_size: number;
  is_compressed: boolean;
  crc32?: number;
  timestamp?: number;
}

export interface ArchiveInfo {
  archive_path: string;
  archive_type: ArchiveType;
  version: number;
  file_count: number;
}

export interface ArchiveSearchRequest {
  archive_path: string;
  search_pattern: string;
  case_sensitive?: boolean;
  extension_filter?: string;
}

export interface ArchiveSearchResponse {
  total: number;
  results: ArchiveFileEntry[];
  search_pattern: string;
}

export interface ArchiveStats {
  total_files: number;
  total_compressed_size: number;
  total_uncompressed_size: number;
  compression_ratio: number;
  file_types: Record<string, number>;
}
