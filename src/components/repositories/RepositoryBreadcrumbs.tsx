import { ChevronRight, Home } from "lucide-react";

interface RepositoryBreadcrumbsProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

export default function RepositoryBreadcrumbs({
  currentPath,
  onNavigate,
}: RepositoryBreadcrumbsProps) {
  const segments = currentPath ? currentPath.split("/").filter(Boolean) : [];

  return (
    <nav
      aria-label="Repository breadcrumb"
      className="flex min-w-0 items-center gap-1 overflow-x-auto text-sm"
    >
      <button
        type="button"
        onClick={() => onNavigate("")}
        className={`flex shrink-0 items-center gap-1 rounded-md px-2 py-1.5 transition hover:bg-gray-100 ${
          segments.length === 0 ? "font-medium text-gray-900" : "text-gray-500"
        }`}
      >
        <Home size={15} />
        <span>Root</span>
      </button>

      {segments.map((segment, index) => {
        const path = segments.slice(0, index + 1).join("/");
        const isLast = index === segments.length - 1;

        return (
          <div key={path} className="flex shrink-0 items-center gap-1">
            <ChevronRight size={14} className="text-gray-400" />

            <button
              type="button"
              onClick={() => onNavigate(path)}
              disabled={isLast}
              className={`max-w-48 truncate rounded-md px-2 py-1.5 transition ${
                isLast
                  ? "cursor-default font-medium text-gray-900"
                  : "text-gray-500 hover:bg-gray-100 hover:text-gray-900"
              }`}
              title={segment}
            >
              {segment}
            </button>
          </div>
        );
      })}
    </nav>
  );
}
