import api from "./api";

interface GitHubConnectResponse {
  authorizationUrl: string;
}

export interface GitHubRepository {
  id: number;
  name: string;
  full_name: string;
  private: boolean;
  html_url: string;
  description: string | null;
  language: string | null;
  default_branch: string;
}

interface GitHubRepositoriesResponse {
  repositories: GitHubRepository[];
}

export interface GitHubRepositoryDetails {
  id: number;
  name: string;
  fullName: string;
  private: boolean;
  htmlUrl: string;
  description: string | null;
  language: string | null;
  defaultBranch: string;
  stars: number;
  forks: number;
  openIssues: number;
  createdAt: string;
  updatedAt: string;
  pushedAt: string | null;
  owner: {
    login: string;
    avatarUrl: string;
  };
}

interface GitHubRepositoryDetailsResponse {
  repository: GitHubRepositoryDetails;
}

export interface GitHubRepositoryContent {
  name: string;
  path: string;
  type: "file" | "dir" | "symlink" | "submodule";
  size: number;
  sha: string;
  htmlUrl: string | null;
}

interface GitHubRepositoryContentsResponse {
  contents: GitHubRepositoryContent[];
}

export interface GitHubRepositoryFile {
  name: string;
  path: string;
  size: number;
  sha: string;
  content: string | null;
  tooLarge: boolean;
}

interface GitHubRepositoryFileResponse {
  file: GitHubRepositoryFile;
}

// Repository analysis types

export interface AnalysisEvidence {
  path: string;
  description: string;
}

export interface TechStackItem {
  name: string;
  category: "language" | "framework" | "database" | "tool";
  evidence: AnalysisEvidence[];
}

export interface ProjectStructure {
  hasReadme: boolean;
  hasPackageJson: boolean;
  hasSourceDirectory: boolean;
  hasTestsDirectory: boolean;
  importantFiles: string[];
}

export interface TestingSummary {
  hasTests: boolean;
  detectedFrameworks: string[];
  evidence: AnalysisEvidence[];
}

export interface ArchitectureEntryPoint {
  path: string;
  type: "frontend" | "backend" | "general";
  evidence: string;
}

export interface ArchitectureDirectory {
  name: string;
  path: string;
  fileCount: number;
  purpose: string;
}

export interface ArchitecturePattern {
  name: string;
  confidence: "high" | "medium" | "low";
  description: string;
  evidence: AnalysisEvidence[];
}

export interface ArchitectureSummary {
  entryPoints: ArchitectureEntryPoint[];
  directories: ArchitectureDirectory[];
  patterns: ArchitecturePattern[];
}

export interface DependencyGraphNode {
  path: string;
  dependencyCount: number;
  dependentCount: number;
}

export interface DependencyGraphEdge {
  source: string;
  target: string;
}

export interface CircularDependency {
  files: string[];
}

export interface DependencyGraphSummary {
  totalFiles: number;
  totalDependencies: number;
  circularDependenciesCount: number;
  nodes: DependencyGraphNode[];
  edges: DependencyGraphEdge[];
  circularDependencies: CircularDependency[];
}

export type CodeQualitySeverity = "critical" | "high" | "medium" | "low";

export type CodeQualityCategory =
  | "bug"
  | "maintainability"
  | "security"
  | "hygiene";

export interface CodeQualityFinding {
  id: string;
  title: string;
  description: string;
  recommendation: string;
  severity: CodeQualitySeverity;
  category: CodeQualityCategory;
  path: string;
  line: number;
  evidence: string;
}

export interface CodeQualitySummary {
  totalFindings: number;
  critical: number;
  high: number;
  medium: number;
  low: number;
  byCategory: Record<CodeQualityCategory, number>;
  findings: CodeQualityFinding[];
}

export interface RepositoryAnalysisResult {
  repository: {
    owner: string;
    name: string;
    branch: string;
  };
  analyzedAt: string;
  scan: {
    totalFilesDiscovered: number;
    filesAnalyzed: number;
    filesSkipped: number;
    scanComplete: boolean;
  };
  techStack: TechStackItem[];
  projectStructure: ProjectStructure;
  testing: TestingSummary;
  architecture: ArchitectureSummary;
  dependencyGraph: DependencyGraphSummary;
  codeQuality: CodeQualitySummary;
}

interface RepositoryAnalysisResponse {
  analysis: RepositoryAnalysisResult;
}

export const connectGithub = async (): Promise<void> => {
  const response = await api.get<GitHubConnectResponse>("/github/connect");
  window.location.assign(response.data.authorizationUrl);
};

export const getGithubRepositories = async (): Promise<GitHubRepository[]> => {
  const response = await api.get<GitHubRepositoriesResponse>(
    "/github/repositories",
  );

  return response.data.repositories;
};

export const getGithubRepositoryDetails = async (
  owner: string,
  repo: string,
): Promise<GitHubRepositoryDetails> => {
  const response = await api.get<GitHubRepositoryDetailsResponse>(
    `/github/repositories/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`,
  );

  return response.data.repository;
};

export const getGithubRepositoryContents = async (
  owner: string,
  repo: string,
  path = "",
  ref?: string,
): Promise<GitHubRepositoryContent[]> => {
  const response = await api.get<GitHubRepositoryContentsResponse>(
    `/github/repositories/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents`,
    {
      params: {
        ...(path ? { path } : {}),
        ...(ref ? { ref } : {}),
      },
    },
  );

  return response.data.contents;
};

export const getGithubRepositoryFile = async (
  owner: string,
  repo: string,
  path: string,
  ref?: string,
): Promise<GitHubRepositoryFile> => {
  const response = await api.get<GitHubRepositoryFileResponse>(
    `/github/repositories/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/file`,
    {
      params: {
        path,
        ...(ref ? { ref } : {}),
      },
    },
  );

  return response.data.file;
};

export const analyzeGithubRepository = async (
  owner: string,
  repo: string,
): Promise<RepositoryAnalysisResult> => {
  const response = await api.get<RepositoryAnalysisResponse>(
    `/analysis/repositories/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`,
  );

  return response.data.analysis;
};
