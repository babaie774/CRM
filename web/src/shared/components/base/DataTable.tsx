import type { ReactNode } from 'react';

export interface DataTableRow {
  key: string;
  cells: ReactNode[];
}

interface DataTableProps {
  caption: string;
  heads: string[];
  rows: DataTableRow[];
}

/** A plain dense table; the caller handles loading and empty states. */
export function DataTable({ caption, heads, rows }: DataTableProps) {
  return (
    <div className="relative overflow-x-auto">
      <table className="w-full text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead className="border-b border-line bg-page text-muted">
          <tr>
            {heads.map(head => (
              <th
                key={head}
                scope="col"
                className="px-4 py-2 text-start whitespace-nowrap"
              >
                {head}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map(row => (
            <tr key={row.key} className="hover:bg-page">
              {row.cells.map((cell, index) => (
                <td key={heads[index]} className="px-4 py-2 whitespace-nowrap">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
