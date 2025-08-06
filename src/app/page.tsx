'use client';

import { useState } from 'react';

type TableRow = {
  id: number;
  overview: string;
  requirement: string;
  condition: string;
  result: string;
  loading?: boolean;
  error?: string;
};

export default function Home() {
  const [rows, setRows] = useState<TableRow[]>([
    { id: 1, overview: '', requirement: '', condition: '', result: '' },
  ]);

  const handleOverviewChange = (id: number, value: string) => {
    setRows(prev =>
      prev.map(row =>
        row.id === id ? { ...row, overview: value, error: undefined } : row
      )
    );
  };

  const handleGenerate = async (id: number) => {
    const row = rows.find(r => r.id === id);
    if (!row || !row.overview.trim()) {
      setRows(prev =>
        prev.map(r =>
          r.id === id ? { ...r, error: 'error: did not input text into overview' } : r
        )
      );
      return;
    }

    setRows(prev =>
      prev.map(r => (r.id === id ? { ...r, loading: true, error: undefined } : r))
    );

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ overview: row.overview }),
      });

      const data = await response.json();

      if (!data?.result) {
        throw new Error('Invalid or empty result from API');
      }

      const { requirement, condition, result: outcome } = data.result;

      setRows(prev =>
        prev.map(r =>
          r.id === id
            ? {
                ...r,
                requirement: requirement || '',
                condition: condition || '',
                result: outcome || '',
                loading: false,
                error: undefined,
              }
            : r
        )
      );
    } catch (error: any) {
      setRows(prev =>
        prev.map(r =>
          r.id === id ? { ...r, loading: false, error: error.message || 'Error' } : r
        )
      );
    }
  };

  const addRow = () => {
    const newId = rows.length > 0 ? Math.max(...rows.map(r => r.id)) + 1 : 1;
    setRows(prev => [
      ...prev,
      { id: newId, overview: '', requirement: '', condition: '', result: '' },
    ]);
  };

  const deleteRow = (id: number) => {
    setRows(prev => (prev.length > 1 ? prev.filter(row => row.id !== id) : prev));
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-gray-100 p-8 font-sans">
      <h1 className="text-4xl font-bold text-center mb-4 drop-shadow-lg">
        <span className="text-cyan-400">Notetaker</span>
      </h1>

      <p className="text-center text-gray-400 mb-10 max-w-3xl mx-auto">
        This tool is designed to take an overview as an input and to generate requirements,
        conditions, and expected results for development.
      </p>

      <div className="overflow-x-auto">
        <table className="table-fixed w-full border border-gray-700 bg-[#1a1a1a] rounded-md shadow-md">
          <thead>
            <tr className="bg-[#222] text-left text-gray-200 uppercase tracking-wide select-none">
              <th className="px-4 py-3 border border-gray-600 w-1/4">Overview</th>
              <th className="px-4 py-3 border border-gray-600 w-1/5">Requirement</th>
              <th className="px-4 py-3 border border-gray-600 w-1/5">Condition</th>
              <th className="px-4 py-3 border border-gray-600 w-1/5">Result</th>
              <th className="px-4 py-3 border border-gray-600 w-1/10">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(row => (
              <tr key={row.id} className="even:bg-[#2a2a2a] odd:bg-[#1f1f1f]">
                <td className="border border-gray-600 px-3 py-2 align-top bg-[#161616]">
                  <textarea
                    className="w-full bg-[#111] text-gray-100 border border-gray-600 rounded p-2 resize-y placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    value={row.overview}
                    onChange={e => handleOverviewChange(row.id, e.target.value)}
                    placeholder="Enter requirement overview..."
                    spellCheck={false}
                  />
                </td>
                <td className="border border-gray-600 px-3 py-2 align-top whitespace-pre-wrap text-gray-100">
                  {row.loading ? <LoadingSpinner /> : row.requirement}
                </td>
                <td className="border border-gray-600 px-3 py-2 align-top whitespace-pre-wrap text-gray-100">
                  {row.loading ? <LoadingSpinner /> : row.condition}
                </td>
                <td className="border border-gray-600 px-3 py-2 align-top whitespace-pre-wrap text-gray-100">
                  {row.loading ? <LoadingSpinner /> : row.result}
                </td>
                <td className="border border-gray-600 px-3 py-2 align-top">
                  <div className="flex flex-col sm:flex-row gap-2 justify-center items-center">
                    <button
                      className="bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700 w-full sm:w-auto disabled:opacity-50 disabled:cursor-not-allowed transition"
                      onClick={() => handleGenerate(row.id)}
                      disabled={row.loading}
                    >
                      Generate
                    </button>
                    <button
                      className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700 w-full sm:w-auto transition"
                      onClick={() => deleteRow(row.id)}
                      disabled={row.loading}
                    >
                      Delete
                    </button>
                  </div>
                  {row.error && (
                    <p className="text-red-500 mt-2 text-sm font-mono text-center">{row.error}</p>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex justify-center mt-10">
        <button
          className="bg-green-600 text-white px-6 py-3 rounded hover:bg-green-700 transition font-semibold drop-shadow-lg"
          onClick={addRow}
        >
          Add Row
        </button>
      </div>
    </div>
  );
}

function LoadingSpinner() {
  return (
    <svg
      className="animate-spin h-5 w-5 text-blue-400 mx-auto"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      aria-label="loading"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      ></circle>
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
      ></path>
    </svg>
  );
}



