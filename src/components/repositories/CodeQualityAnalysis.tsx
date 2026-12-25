import {
  Bug,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FileCode2,
  Lock,
  ShieldAlert,
  Wrench,
} from "lucide-react";
import { useState } from "react";
import type {
  CodeQualityFinding,
  CodeQualitySummary,
} from "../../services/github.service";
import { useEffect } from "react";

interface CodeQualityAnalysisProps {
  quality: CodeQualitySummary;
}

const severityStyles = {
  critical: "bg-red-100 text-red-800 border-red-200",
  high: "bg-orange-100 text-orange-800 border-orange-200",
  medium: "bg-amber-100 text-amber-800 border-amber-200",
  low: "bg-blue-100 text-blue-800 border-blue-200",
};

const categoryIcons = {
  bug: Bug,
  maintainability: Wrench,
  security: Lock,
  hygiene: FileCode2,
};

const categoryLabels = {
  bug: "Bug Risks",
  maintainability: "Maintainability",
  security: "Security",
  hygiene: "Code Hygiene",
};

function FindingCard({ finding }: { finding: CodeQualityFinding }) {
  const [expanded, setExpanded] = useState(false);
  const CategoryIcon = categoryIcons[finding.category];

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded-md border px-2 py-1 text-xs font-semibold uppercase ${severityStyles[finding.severity]}`}
            >
              {finding.severity}
            </span>

            <span className="inline-flex items-center gap-1 text-xs text-gray-500">
              <CategoryIcon className="h-3.5 w-3.5" />
              {categoryLabels[finding.category]}
            </span>
          </div>

          <h4 className="mt-3 font-semibold text-gray-900">{finding.title}</h4>

          <p className="mt-1 text-sm leading-relaxed text-gray-600">
            {finding.description}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100"
          aria-label={expanded ? "Collapse finding" : "Expand finding"}
        >
          {expanded ? (
            <ChevronUp className="h-5 w-5" />
          ) : (
            <ChevronDown className="h-5 w-5" />
          )}
        </button>
      </div>

      <div className="mt-4 flex items-start gap-2 rounded-lg bg-gray-50 p-3">
        <FileCode2 className="mt-0.5 h-4 w-4 shrink-0 text-gray-500" />
        <div className="min-w-0">
          <p className="break-all text-xs font-medium text-gray-800">
            {finding.path}
          </p>
          <p className="mt-1 text-xs text-gray-500">Line {finding.line}</p>
        </div>
      </div>

      {expanded && (
        <div className="mt-4 space-y-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Evidence
            </p>
            <pre className="mt-2 overflow-x-auto whitespace-pre-wrap break-all rounded-lg bg-gray-900 p-3 text-xs text-gray-100">
              {finding.evidence}
            </pre>
          </div>

          <div className="rounded-lg border border-blue-100 bg-blue-50 p-3">
            <p className="text-xs font-semibold text-blue-900">
              Recommended Action
            </p>
            <p className="mt-1 text-sm leading-relaxed text-blue-800">
              {finding.recommendation}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default function CodeQualityAnalysis({
  quality,
}: CodeQualityAnalysisProps) {
  const [selectedSeverity, setSelectedSeverity] = useState("all");
  const [selectedCategory, setSelectedCategory] = useState("all");

  const filteredFindings = quality.findings.filter((finding) => {
    const severityMatches =
      selectedSeverity === "all" || finding.severity === selectedSeverity;

    const categoryMatches =
      selectedCategory === "all" || finding.category === selectedCategory;

    return severityMatches && categoryMatches;
  });

  const severityCards = [
    {
      label: "Critical",
      value: quality.critical,
      color: "text-red-700",
      bg: "bg-red-50",
    },
    {
      label: "High",
      value: quality.high,
      color: "text-orange-700",
      bg: "bg-orange-50",
    },
    {
      label: "Medium",
      value: quality.medium,
      color: "text-amber-700",
      bg: "bg-amber-50",
    },
    {
      label: "Low",
      value: quality.low,
      color: "text-blue-700",
      bg: "bg-blue-50",
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2">
        <ShieldAlert className="h-5 w-5 text-indigo-600" />
        <div>
          <h3 className="font-semibold text-gray-900">Code Quality Analysis</h3>
          <p className="text-xs text-gray-500">
            Rule-based findings from the analyzed source files.
          </p>
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {severityCards.map((card) => (
          <div
            key={card.label}
            className={`rounded-xl border border-gray-200 ${card.bg} p-4`}
          >
            <p className="text-xs text-gray-600">{card.label}</p>
            <p className={`mt-2 text-2xl font-semibold ${card.color}`}>
              {card.value}
            </p>
          </div>
        ))}
      </div>

      {/* Category Summary */}
      <div className="rounded-xl border border-gray-200 bg-white p-5">
        <h4 className="font-semibold text-gray-900">Findings by Category</h4>

        <div className="mt-4 grid grid-cols-2 gap-4">
          {(
            Object.keys(categoryLabels) as Array<keyof typeof categoryLabels>
          ).map((category) => {
            const Icon = categoryIcons[category];

            return (
              <div key={category} className="flex items-center gap-3">
                <div className="rounded-lg bg-gray-100 p-2">
                  <Icon className="h-4 w-4 text-gray-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-800">
                    {categoryLabels[category]}
                  </p>
                  <p className="text-xs text-gray-500">
                    {quality.byCategory[category]} findings
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Findings */}
      <div className="rounded-xl border border-gray-200 bg-gray-50/50 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h4 className="font-semibold text-gray-900">Detected Findings</h4>
            <p className="mt-1 text-xs text-gray-500">
              {filteredFindings.length} of {quality.totalFindings} findings
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <select
              value={selectedSeverity}
              onChange={(event) => setSelectedSeverity(event.target.value)}
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-xs text-gray-700 outline-none focus:border-indigo-500"
            >
              <option value="all">All Severities</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>

            <select
              value={selectedCategory}
              onChange={(event) => setSelectedCategory(event.target.value)}
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-xs text-gray-700 outline-none focus:border-indigo-500"
            >
              <option value="all">All Categories</option>
              <option value="bug">Bug Risks</option>
              <option value="security">Security</option>
              <option value="maintainability">Maintainability</option>
              <option value="hygiene">Code Hygiene</option>
            </select>
          </div>
        </div>

        {filteredFindings.length === 0 ? (
          <div className="py-12 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-green-500" />
            <p className="mt-3 font-medium text-gray-800">
              No findings in this selection
            </p>
            <p className="mt-1 text-sm text-gray-500">
              Try changing the filters or analyze another repository.
            </p>
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {filteredFindings.map((finding) => (
              <FindingCard key={finding.id} finding={finding} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
