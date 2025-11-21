'use client';

import { useState } from 'react';

interface SongAnalysis {
  songName: string;
  artist: string;
  songType: string;
  style: string;
  additionalInfo: string;
}

export default function Home() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [manualInput, setManualInput] = useState<string>('');
  const [uploadStatus, setUploadStatus] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<SongAnalysis | null>(null);
  const [error, setError] = useState<string>('');

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setManualInput('');
    }
  };

  const handleManualInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setManualInput(event.target.value);
    setSelectedFile(null);
  };

  const handleAnalyze = async () => {
    const songName = selectedFile ? selectedFile.name : manualInput;

    if (!songName) {
      setError('Please upload a file or enter a song name');
      return;
    }

    setIsAnalyzing(true);
    setUploadStatus('Analyzing song with Claude AI...');
    setError('');
    setAnalysis(null);

    try {
      const response = await fetch('/api/analyze-song', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fileName: songName,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to analyze song');
      }

      const result: SongAnalysis = await response.json();
      setAnalysis(result);
      setUploadStatus('Analysis complete!');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to analyze song';
      setError(errorMessage);
      setUploadStatus('');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-orange-50 to-red-100 dark:from-gray-900 dark:to-gray-800 p-4">
      <main className="w-full max-w-2xl p-8 bg-white dark:bg-gray-800 rounded-2xl shadow-xl">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 dark:text-white mb-2">
            🎵 Latin Song Style Detector
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Upload a song file or enter the song name to detect if it's Salsa or Bachata and identify its specific style
          </p>
        </div>

        <div className="space-y-6">
          <div className="flex flex-col items-center justify-center w-full">
            <label
              htmlFor="file-upload"
              className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg cursor-pointer bg-gray-50 dark:bg-gray-700 border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
            >
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <svg
                  className="w-12 h-12 mb-4 text-gray-500 dark:text-gray-400"
                  aria-hidden="true"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 20 16"
                >
                  <path
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M13 13h3a3 3 0 0 0 0-6h-.025A5.56 5.56 0 0 0 16 6.5 5.5 5.5 0 0 0 5.207 5.021C5.137 5.017 5.071 5 5 5a4 4 0 0 0 0 8h2.167M10 15V6m0 0L8 8m2-2 2 2"
                  />
                </svg>
                <p className="mb-2 text-sm text-gray-500 dark:text-gray-400">
                  <span className="font-semibold">Click to upload</span> or drag and drop
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {selectedFile ? selectedFile.name : 'Upload your Latin song file (Salsa or Bachata)'}
                </p>
              </div>
              <input
                id="file-upload"
                type="file"
                className="hidden"
                onChange={handleFileChange}
                accept="audio/*"
              />
            </label>
          </div>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300 dark:border-gray-600"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white dark:bg-gray-800 text-gray-500 dark:text-gray-400">
                OR
              </span>
            </div>
          </div>

          <div>
            <label htmlFor="manual-input" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Enter song name and artist
            </label>
            <input
              id="manual-input"
              type="text"
              value={manualInput}
              onChange={handleManualInputChange}
              placeholder="e.g., El Cantante - Hector Lavoe or Obsesión - Aventura"
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
            />
          </div>

          <button
            onClick={handleAnalyze}
            disabled={(!selectedFile && !manualInput) || isAnalyzing}
            className="w-full px-4 py-3 text-white bg-orange-600 rounded-lg font-medium hover:bg-orange-700 focus:outline-none focus:ring-4 focus:ring-orange-300 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            {isAnalyzing ? 'Analyzing...' : 'Analyze Song'}
          </button>

          {uploadStatus && !error && (
            <div className="p-4 rounded-lg text-sm bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
              {uploadStatus}
            </div>
          )}

          {error && (
            <div className="p-4 rounded-lg text-sm bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200">
              {error}
            </div>
          )}

          {analysis && (
            <div className="mt-6 p-6 bg-gradient-to-br from-orange-50 to-yellow-50 dark:from-gray-700 dark:to-gray-600 rounded-lg border-2 border-orange-200 dark:border-orange-800">
              <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">
                Analysis Results
              </h2>

              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-semibold text-gray-600 dark:text-gray-300 mb-1">
                    Song Name
                  </h3>
                  <p className="text-lg text-gray-800 dark:text-white">
                    {analysis.songName}
                  </p>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-gray-600 dark:text-gray-300 mb-1">
                    Artist
                  </h3>
                  <p className="text-lg text-gray-800 dark:text-white">
                    {analysis.artist}
                  </p>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-gray-600 dark:text-gray-300 mb-1">
                    Song Type
                  </h3>
                  <p className="text-lg font-bold text-orange-600 dark:text-orange-400">
                    {analysis.songType}
                  </p>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-gray-600 dark:text-gray-300 mb-1">
                    Specific Style
                  </h3>
                  <p className="text-lg font-bold text-orange-600 dark:text-orange-400">
                    {analysis.style}
                  </p>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-gray-600 dark:text-gray-300 mb-1">
                    Additional Information
                  </h3>
                  <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                    {analysis.additionalInfo}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
