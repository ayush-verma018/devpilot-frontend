import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, AlertCircle, RefreshCw } from "lucide-react";

import {
  getGithubRepositoryDetails,
  type GitHubRepositoryDetails,
} from "../services/github.service";

import RepositoryOverview from "../components/repositories/RepositoryOverview";
import RepositoryAnalysis from "../components/repositories/RepositoryAnalysis";
import RepositoryFileExplorer from "../components/repositories/RepositoryFileExplorer";
import RepositoryInformation from "../components/repositories/RepositoryInformation";

export default function RepositoryDetails() {
  const { owner, repo } = useParams();
  const navigate = useNavigate();

  const [repository, setRepository] = useState<GitHubRepositoryDetails | null>(
    null,
  );

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const fetchDetails = async () => {
      if (!owner || !repo) {
        setError("Invalid repository URL.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const data = await getGithubRepositoryDetails(owner, repo);

        if (!cancelled) {
          setRepository(data);
        }
      } catch {
        if (!cancelled) {
          setError(
            "Unable to load repository details. It may have been removed or access may have changed.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void fetchDetails();

    return () => {
      cancelled = true;
    };
  }, [owner, repo]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center">
        <RefreshCw size={28} className="animate-spin text-indigo-500" />
        <p className="mt-3 text-sm text-gray-500">
          Loading repository details...
        </p>
      </div>
    );
  }

  if (error || !repository) {
    return (
      <div className="mx-auto max-w-7xl">
        <button
          type="button"
          onClick={() => navigate("/repositories")}
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-indigo-600"
        >
          <ArrowLeft size={16} />
          Back to repositories
        </button>

        <div className="rounded-xl border border-red-200 bg-red-50 p-10 text-center">
          <AlertCircle size={30} className="mx-auto text-red-500" />

          <h2 className="mt-4 font-semibold text-red-800">
            Repository unavailable
          </h2>

          <p className="mt-2 text-sm text-red-700">
            {error || "Repository details could not be loaded."}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <button
        type="button"
        onClick={() => navigate("/repositories")}
        className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 transition hover:text-indigo-600"
      >
        <ArrowLeft size={16} />
        Back to repositories
      </button>

      <RepositoryOverview repository={repository} />

      <RepositoryAnalysis owner={owner!} repo={repo!} />

      <RepositoryFileExplorer
        owner={owner!}
        repo={repo!}
        defaultBranch={repository.defaultBranch}
      />

      <RepositoryInformation repository={repository} />
    </div>
  );
}
