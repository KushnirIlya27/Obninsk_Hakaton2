import { useState } from "react";
import { useAuth } from "./auth/useAuth";
import { useResource } from "./lib/useResource";
import { Loading, ResourceError } from "./components/ui";

export default function LeaderboardPage() {
  const { user } = useAuth();
  const [period, setPeriod] = useState("all");

  // Запрашиваем данные с бэкенда при смене периода
  const { data, loading, error, reload } = useResource(`leaderboard/?period=${period}`);

  const leaders = loading || error ? [] : data?.results || [];

  return (
    <div className="max-w-5xl mx-auto py-8 px-4">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <p className="eyebrow text-green-600 dark:text-[#8cd646]">Рейтинг добрых дел</p>
          <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-white">
            Таблица лидеров
          </h1>
        </div>

        {/* Фильтр по периодам */}
        <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
          {[
            { id: "all", label: "За все время" },
            { id: "month", label: "За 30 дней" },
            { id: "half_year", label: "За 180 дней" },
          ].map((p) => (
            <button
              key={p.id}
              onClick={() => setPeriod(p.id)}
              aria-pressed={period === p.id}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                period === p.id
                  ? "bg-white dark:bg-slate-700 text-[#1e4b8f] dark:text-white shadow-sm"
                  : "text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <p className="text-sm text-slate-500 mb-4">Места определяются по подтверждённым часам за выбранный период. При равных часах место общее. Уровень и достижения учитывают всё время.</p>
      <ResourceError error={error} retry={reload} />
      {loading && <Loading />}

      {!loading && leaders.length === 0 && (
        <div className="text-center py-12 text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
          За этот период пока нет подтвержденных часов.
        </div>
      )}

      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
        {leaders.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-700 text-sm text-slate-500 dark:text-slate-400">
                  <th className="py-4 px-4 md:px-6 font-semibold w-16">Место</th>
                  <th className="py-4 px-4 md:px-6 font-semibold">Волонтер</th>
                  <th className="py-4 px-4 md:px-6 font-semibold text-center">Уровень</th>
                  
                  {/* НОВАЯ КОЛОНКА: ДОСТИЖЕНИЯ */}
                  <th className="py-4 px-4 md:px-6 font-semibold text-center hidden sm:table-cell">Ачивки</th>
                  
                  <th className="py-4 px-4 md:px-6 font-semibold text-right">Часы</th>
                  <th className="py-4 px-4 md:px-6 font-semibold text-right">Начислено койнов</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                {leaders.map((leader) => {
                  const isCurrentUser = user?.username === leader.username;
                  
                  return (
                    <tr 
                      key={leader.username}
                      className={`transition-colors hover:bg-slate-50 dark:hover:bg-slate-700/30 ${
                        isCurrentUser ? "bg-blue-50/50 dark:bg-blue-900/20" : ""
                      }`}
                    >
                      {/* Место */}
                      <td className="py-4 px-4 md:px-6">
                        <div className={`w-8 h-8 flex items-center justify-center rounded-full font-bold text-sm ${
                          leader.rank === 1 ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/50 dark:text-yellow-400" :
                          leader.rank === 2 ? "bg-slate-200 text-slate-700 dark:bg-slate-600 dark:text-slate-200" :
                          leader.rank === 3 ? "bg-orange-100 text-orange-800 dark:bg-orange-900/50 dark:text-orange-400" :
                          "text-slate-400 dark:text-slate-500"
                        }`}>
                          {leader.rank}
                        </div>
                      </td>

                      {/* Никнейм и аватарка */}
                      <td className="py-4 px-4 md:px-6">
                        <div className="flex items-center gap-3">
                          <div className="relative">
                            <div className="w-10 h-10 bg-[#1e4b8f] rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                              {leader.username.substring(0, 2).toUpperCase()}
                            </div>
                          </div>
                          <div>
                            <span className={`font-bold ${isCurrentUser ? "text-[#1e4b8f] dark:text-blue-400" : "text-slate-900 dark:text-white"}`}>
                              {leader.username} {isCurrentUser && "(Вы)"}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Уровень */}
                      <td className="py-4 px-4 md:px-6 text-center">
                        <span className="inline-flex items-center justify-center px-2.5 py-1 rounded-md bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300 font-bold text-xs">
                          Ур. {leader.level}
                        </span>
                      </td>

                      {/* Достижения (Ачивки) */}
                      <td className="py-4 px-4 md:px-6 text-center hidden sm:table-cell">
                        <div className="inline-flex items-center justify-center gap-1 font-bold text-orange-500 dark:text-orange-400 bg-orange-50 dark:bg-orange-900/20 px-2 py-1 rounded-md">
                          <span>{leader.achievements_count || 0}</span>
                          <span className="text-sm">🏅</span>
                        </div>
                      </td>

                      {/* Часы */}
                      <td className="py-4 px-4 md:px-6 text-right font-medium text-slate-700 dark:text-slate-300">
                        {leader.hours.toFixed(1)} ч.
                      </td>

                      {/* Койны */}
                      <td className="py-4 px-4 md:px-6 text-right">
                        <div className="flex items-center justify-end gap-1.5 font-bold text-slate-900 dark:text-white">
                          {leader.coins}
                          <img src="/coin.png" alt="coin" className="w-5 h-5 object-contain" />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
