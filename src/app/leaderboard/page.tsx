'use client';

import React from 'react';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';
import { getLeaderboard, clearAllData } from '@/utils/storageHelpers';
import { LeaderboardEntry } from '@/types/typing';
import { formatTime } from '@/utils/formatTime';
import Link from 'next/link';

export default function LeaderboardPage() {
  const [leaderboard, setLeaderboard] = React.useState<LeaderboardEntry[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    const data = getLeaderboard();
    setLeaderboard(data);
    setIsLoading(false);
  }, []);

  const handleClearData = () => {
    if (confirm('Are you sure you want to clear all your test history? This action cannot be undone.')) {
      clearAllData();
      setLeaderboard([]);
    }
  };

  if (isLoading) {
    return (
      <div 
        className="min-h-screen py-8"
        style={{ backgroundColor: 'var(--background)' }}
      >
        <div className="max-w-4xl mx-auto px-4">
          <div className="text-center">
            <div 
              className="animate-spin rounded-full h-12 w-12 border-b-2 mx-auto"
              style={{ borderColor: 'var(--primary)' }}
            ></div>
            <p 
              className="mt-4"
              style={{ color: 'var(--text-secondary)' }}
            >
              Loading leaderboard...
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div 
      className="min-h-screen py-8"
      style={{ backgroundColor: 'var(--background)' }}
    >
      <div className="max-w-4xl mx-auto px-4">
        <div className="text-center mb-8">
          <h1 
            className="text-3xl font-bold mb-4 amharic-text"
            style={{ color: 'var(--text-primary)' }}
          >
            አማርኛ የመተየብ ፍጥነት ፈተና - የአርብ ሰንጠረዥ
          </h1>
          <p 
            className="text-lg opacity-70 mb-2"
            style={{ color: 'var(--text-muted)' }}
          >
            Amharic Typing Speed Test - Leaderboard
          </p>
          <p 
            className="text-lg mb-6"
            style={{ color: 'var(--text-secondary)' }}
          >
            Your personal best scores and progress history
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/test">
              <Button variant="primary">
                Take New Test
              </Button>
            </Link>
            <Link href="/">
              <Button variant="outline">
                Back to Home
              </Button>
            </Link>
          </div>
        </div>

        {leaderboard.length === 0 ? (
          <Card className="text-center py-12">
            <div className="space-y-4">
              <div className="text-6xl">📊</div>
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
                No Test Results Yet
              </h2>
              <p className="text-gray-600 dark:text-gray-400 max-w-md mx-auto">
                Complete your first typing test to see your results here. Your personal best scores will be tracked automatically.
              </p>
              <Link href="/test">
                <Button variant="primary" size="lg">
                  Start Your First Test
                </Button>
              </Link>
            </div>
          </Card>
        ) : (
          <div className="space-y-6">
            {/* Summary Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <div className="text-center">
                  <div className="text-3xl font-bold text-blue-600">
                    {leaderboard[0]?.wpm || 0}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    Best WPM
                  </div>
                </div>
              </Card>
              <Card>
                <div className="text-center">
                  <div className="text-3xl font-bold text-green-600">
                    {leaderboard[0]?.accuracy || 0}%
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    Best Accuracy
                  </div>
                </div>
              </Card>
              <Card>
                <div className="text-center">
                  <div className="text-3xl font-bold text-purple-600">
                    {leaderboard.length}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    Tests Completed
                  </div>
                </div>
              </Card>
            </div>

            {/* Leaderboard Table */}
            <Card>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white amharic-text">
                የፈተና ታሪክ
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400 opacity-70 mb-3">
                Test History
              </p>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={handleClearData}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
                  >
                    Clear History
                  </Button>
                </div>
                
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200 dark:border-gray-700">
                        <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">
                          Rank
                        </th>
                        <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">
                          WPM
                        </th>
                        <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">
                          Accuracy
                        </th>
                        <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">
                          Date
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {leaderboard.map((entry, index) => (
                        <tr 
                          key={entry.id}
                          className={`border-b border-gray-100 dark:border-gray-800 ${
                            index === 0 ? 'bg-yellow-50 dark:bg-yellow-900/20' : ''
                          }`}
                        >
                          <td className="py-3 px-4">
                            <div className="flex items-center">
                              {index === 0 && <span className="text-yellow-500 mr-2">🏆</span>}
                              <span className="font-medium text-gray-900 dark:text-white">
                                #{index + 1}
                              </span>
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <span className="font-semibold text-blue-600">
                              {entry.wpm}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <span className="font-semibold text-green-600">
                              {entry.accuracy}%
                            </span>
                          </td>
                          <td className="py-3 px-4 text-gray-600 dark:text-gray-400">
                            {new Date(entry.timestamp).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
