export type PreviewFile = { path: string; url: string };

export type PreviewResponse = {
  meta: any; // YAML frontmatter object from parseSkillMd
  files: PreviewFile[];
  warnings?: string[];
};

export type ScanResponse = {
  manifest: any; // meta
  scan: any; // skill-scanner response shape
};

export type ExplainResponse = {
  explanation: string;
};