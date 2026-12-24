import {
  ExternalLink,
  GitBranch,
  GitFork,
  LockKeyhole,
  Globe,
  Star,
} from "lucide-react";
import type { GitHubRepositoryDetails } from "../../services/github.service";

interface RepositoryOverviewProps {
  repository: GitHubRepositoryDetails;
}

export default function RepositoryOverview({
  repository,
}: RepositoryOverviewProps) {
  return (
    <section className="rounded-xl border border-gray-200 bg-white p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <h1 className="break-all text-2xl font-semibold text-gray-900">
              {repository.fullName}
            </h1>

            <span className="flex items-center gap-1 rounded-full border border-gray-200 px-2.5 py-1 text-xs font-medium text-gray-600">
              {repository.private ? (
                <LockKeyhole size={12} />
              ) : (
                <Globe size={12} />
              )}
              {repository.private ? "Private" : "Public"}
            </span>
          </div>

          <p className="text-sm text-gray-500">
            Owned by{" "}
            <span className="font-medium text-gray-700">
              {repository.owner.login}
            </span>
          </p>

          {repository.description && (
            <p className="mt-3 max-w-3xl text-sm leading-6 text-gray-600">
              {repository.description}
            </p>
          )}
        </div>

        <a
          href={repository.htmlUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
        >
          View on GitHub
          <ExternalLink size={14} />
        </a>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-gray-100 pt-5">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Star size={16} className="text-gray-400" />
          <span className="font-medium text-gray-900">
            {repository.stars.toLocaleString()}
          </span>
          <span>stars</span>
        </div>

        <div className="flex items-center gap-2 text-sm text-gray-600">
          <GitFork size={16} className="text-gray-400" />
          <span className="font-medium text-gray-900">
            {repository.forks.toLocaleString()}
          </span>
          <span>forks</span>
        </div>

        <div className="flex items-center gap-2 text-sm text-gray-600">
          <GitBranch size={16} className="text-gray-400" />
          <span className="font-medium text-gray-900">
            {repository.defaultBranch}
          </span>
          <span>default branch</span>
        </div>
      </div>
    </section>
  );
}
