'use client';

import React from 'react';
import { getLeaderboard, clearAllData } from '@/utils/storageHelpers';
import { LeaderboardEntry } from '@/types/typing';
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
    if (confirm('ሁሉንም የፈተና ታሪክዎን መሰረዝ እርግጠኛ ነዎት? ይህ ተግባር መመለስ አይችልም።')) {
      clearAllData();
      setLeaderboard([]);
    }
  };

  if (isLoading) {
    return (
      <div className="py-8 px-6 flex flex-row justify-around align-center">
        <div className="w-6xl mx-auto">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-main mx-auto"></div>
            <p className="mt-4 text-sub">ሰንጠረዥ እየተጫነ ነው...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="py-8 px-6 flex flex-row justify-around align-center">
      <div className="w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-4 text-main amharic-text">
            የውጤትዎ ሰንጠረዥ
          </h1>
          <p className="text-sub mb-6">
            የእርስዎ ምርጥ ውጤቶች እና የእድገት ታሪክ
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/">
              <button className="config-button px-6 py-2 bg-main text-bg-color hover:opacity-80 transition-opacity rounded-lg">
                አዲስ ፈተና ውሰድ
              </button>
            </Link>
            <Link href="/">
              <button className="config-button px-6 py-2 bg-sub-alt hover:bg-main hover:text-bg-color transition-colors rounded-lg">
                ወደ ቤት ተመለስ
              </button>
            </Link>
          </div>
        </div>

        {leaderboard.length === 0 ? (
          <div className="text-center py-12 bg-sub-alt/20 rounded-lg">
            <div className="space-y-4">
              <div className="text-6xl">📊</div>
              <h2 className="text-2xl font-semibold text-main">
                ገና የፈተና ውጤት የለም
              </h2>
              <p className="text-sub max-w-md mx-auto">
                ውጤትዎን እዚህ ለማየት የመጀመሪያ የመተየብ ፈተናዎን ያጠናቅቁ። የእርስዎ ምርጥ ውጤቶች በራስ-ሰር ይከታተላሉ።
              </p>
              <Link href="/">
                <button className="config-button px-6 py-2 bg-main text-bg-color hover:opacity-80 transition-opacity rounded-lg">
                  የመጀመሪያ ፈተናዎን ይጀምሩ
                </button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Summary Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center p-6 bg-sub-alt/20 rounded-lg">
                <div className="result-item">
                  <div className="result-value">{leaderboard[0]?.wpm || 0}</div>
                  <div className="result-label">ምርጥ ፍጥነት</div>
                </div>
              </div>
              <div className="text-center p-6 bg-sub-alt/20 rounded-lg">
                <div className="result-item">
                  <div className="result-value">{leaderboard[0]?.accuracy || 0}%</div>
                  <div className="result-label">ምርጥ ትክክለኛነት</div>
                </div>
              </div>
              <div className="text-center p-6 bg-sub-alt/20 rounded-lg">
                <div className="result-item">
                  <div className="result-value">{leaderboard.length}</div>
                  <div className="result-label">የተጠናቀቁ ፈተናዎች</div>
                </div>
              </div>
            </div>

            {/* Leaderboard Table */}
            <div className="bg-sub-alt/20 rounded-lg p-6">
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <div>
                    <h2 className="text-2xl font-semibold text-main amharic-text">
                      የፈተና ታሪክ
                    </h2>
                    <p className="text-sm text-sub">
                      የፈተና ታሪክ
                    </p>
                  </div>
                  <button
                    onClick={handleClearData}
                    className="config-button px-4 py-2 text-error hover:bg-error hover:text-bg-color transition-colors rounded-lg"
                  >
                    ታሪክ አጽዳ
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-sub-alt">
                        <th className="text-left py-3 px-4 font-medium text-main">
                          ደረጃ
                        </th>
                        <th className="text-left py-3 px-4 font-medium text-main">
                          ፍጥነት
                        </th>
                        <th className="text-left py-3 px-4 font-medium text-main">
                          ትክክለኛነት
                        </th>
                        <th className="text-left py-3 px-4 font-medium text-main">
                          ቀን
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {leaderboard.map((entry, index) => (
                        <tr
                          key={entry.id}
                          className={`border-b border-sub-alt/50 ${index === 0 ? 'bg-main/10' : ''
                            }`}
                        >
                          <td className="py-3 px-4">
                            <div className="flex items-center">
                              {index === 0 && <span className="text-main mr-2">🏆</span>}
                              <span className="font-medium text-main">
                                #{index + 1}
                              </span>
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <span className="font-semibold text-main">
                              {entry.wpm}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <span className="font-semibold text-main">
                              {entry.accuracy}%
                            </span>
                          </td>
                          <td className="py-3 px-4 text-sub">
                            {new Date(entry.timestamp).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
