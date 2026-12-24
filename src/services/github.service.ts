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
