import React from "react";

const Table = ({ columns = [], data = [], className = "" }) => {
  return (
    <div className={`w-full overflow-x-auto rounded-[16px] border border-slate-200/60 bg-white shadow-soft custom-scrollbar ${className}`}>
      <table className="w-full min-w-[640px] text-left border-collapse">
        <thead>
          <tr className="bg-slate-50/80 border-b border-slate-200/60">
            {columns.map((col) => (
              <th
                key={col.key + (col.title || "")}
                className="px-6 py-3.5 text-xs font-semibold text-slate-500 whitespace-nowrap"
                style={col.style}
              >
                {col.title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {data.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                className="px-6 py-16 text-center text-sm text-slate-400 font-medium bg-slate-50/30"
              >
                <div className="flex flex-col items-center gap-3">
                  <div className="p-4 bg-slate-100 rounded-full">
                    <svg className="h-8 w-8 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25zM6.75 12h.008v.008H6.75V12zm0 3h.008v.008H6.75V15zm0 3h.008v.008H6.75V18z" />
                    </svg>
                  </div>
                  <span>No records found</span>
                </div>
              </td>
            </tr>
          ) : (
            data.map((row, index) => (
              <tr
                key={row.id ?? index}
                className="hover:bg-slate-50/80 transition-colors duration-200 group"
              >
                {columns.map((col, ci) => (
                  <td
                    key={col.key + ci}
                    className="px-6 py-4 text-sm text-slate-700 whitespace-nowrap"
                    style={col.style}
                  >
                    {col.render ? col.render(row[col.key], row, index) : (row[col.key] ?? "—")}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default Table;
