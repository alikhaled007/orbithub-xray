export type FileEntry = { path: string; size: number; sha: string };

export type RepoSnapshot = {
  owner: string;
  repo: string;
  branch: string;
  treeSha: string;
  truncated: boolean;
  files: FileEntry[];
  languages: Record<string, number>;
};
