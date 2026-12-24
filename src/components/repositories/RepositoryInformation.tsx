import { CalendarDays, Clock, GitBranch, Code2 } from "lucide-react";
import type { GitHubRepositoryDetails } from "../../services/github.service";

interface RepositoryInformationProps {
  repository: GitHubRepositoryDetails;
}

function formatDate(date: string | null) {
  if (!date) return "Not available";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function RepositoryInformation({
  repository,
}: RepositoryInformationProps) {
  const information = [
    {
      label: "Primary language",
      value: repository.language || "Not specified",
      icon: Code2,
    },
    {
      label: "Default branch",
      value: repository.defaultBranch,
      icon: GitBranch,
    },
    {
      label: "Created",
      value: formatDate(repository.createdAt),
      icon: CalendarDays,
    },
    {
      label: "Last updated",
      value: formatDate(repository.updatedAt),
      icon: Clock,
    },
    {
      label: "Last push",
      value: formatDate(repository.pushedAt),
      icon: Clock,
    },
  ];

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5">
      <h2 className="text-base font-semibold text-gray-900">
        Repository information
      </h2>

      <div className="mt-4 space-y-4">
        {information.map(({ label, value, icon: Icon }) => (
          <div key={label} className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <Icon size={16} />
              <span>{label}</span>
            </div>

            <span className="text-right text-sm font-medium text-gray-800">
              {value}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
