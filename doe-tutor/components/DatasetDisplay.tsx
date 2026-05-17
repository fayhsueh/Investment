import { Scenario } from "@/lib/types";

interface Props {
  dataset: Scenario["dataset"];
}

export function DatasetDisplay({ dataset }: Props) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-3">
        Dataset
      </p>
      {dataset.description && (
        <p className="text-sm text-gray-600 mb-3">{dataset.description}</p>
      )}
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200">
              {dataset.columns.map((col) => (
                <th
                  key={col.name}
                  className="pb-2 pr-6 text-left text-xs font-semibold text-gray-700"
                >
                  {col.name}
                  {col.unit && (
                    <span className="font-normal text-gray-400"> ({col.unit})</span>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {dataset.rows.map((row, i) => (
              <tr
                key={i}
                className={i % 2 === 0 ? "bg-white" : "bg-gray-50"}
              >
                {dataset.columns.map((col) => (
                  <td
                    key={col.name}
                    className={`py-1.5 pr-6 ${
                      col.role === "response"
                        ? "font-semibold text-blue-700"
                        : "text-gray-700"
                    }`}
                  >
                    {row[col.name] ?? ""}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {dataset.notes && (
        <p className="mt-3 text-xs text-gray-400 italic">{dataset.notes}</p>
      )}
    </div>
  );
}
