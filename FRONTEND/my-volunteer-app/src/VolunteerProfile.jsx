import { formatDate } from "./lib/format";
import { useState } from "react";
import { useAuth } from "./auth/useAuth";
import { useResource } from "./lib/useResource";
import {
  Coin,
  Loading,
  ResourceError,
  Stat,
  Status,
  Notice,
} from "./components/ui";
import ReportDialog from "./components/ReportDialog";

export default function VolunteerProfile() {
  const { user, refresh } = useAuth();
  const activities = useResource("me/activities/");
  const ledger = useResource("me/transactions/");
  const [report, setReport] = useState(null);
  const [message, setMessage] = useState("");
  
  const rows = activities.data?.results || [];
  
  // === ЛОГИКА УРОВНЯ ===
  const totalHours = parseFloat(user?.confirmed_hours || "0");
  const currentLevel = Math.floor(totalHours / 10) + 1;
  const hoursInCurrentLevel = totalHours % 10;
  const progressPercent = (hoursInCurrentLevel / 10) * 100;
  const hoursToNextLevel = 10 - hoursInCurrentLevel;

  const reload = () => {
    activities.reload();
    ledger.reload();
    refresh().catch(() => {});
  };
  
  return (
    <main className="page-shell space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-5">
        <div>
          <p className="eyebrow text-green-600 dark:text-[#8cd646]">Личный кабинет</p>
          {/* ИСПРАВЛЕНО: Темный текст в светлой теме, белый в темной */}
          <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-white">
            Мои часы и койны
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-3">
            {user?.name || user?.username}
            {user?.email && ` · ${user.email}`}
          </p>
        </div>
        <button className="secondary-button bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors" onClick={reload}>
          Обновить
        </button>
      </div>

      {/* === БЛОК УРОВНЯ (Адаптирован под обе темы) === */}
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 shadow-sm">
        <div className="flex justify-between items-end mb-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#1e4b8f] to-blue-600 flex items-center justify-center shadow-inner text-white">
              <span className="text-2xl font-black">{currentLevel}</span>
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Уровень {currentLevel}</h2>
              <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
                {totalHours} ч. всего подтверждено
              </p>
            </div>
          </div>
          <div className="text-right hidden sm:block">
            <p className="text-sm text-slate-500 dark:text-slate-400">До уровня {currentLevel + 1}</p>
            <p className="font-bold text-green-600 dark:text-[#8cd646]">Осталось {hoursToNextLevel} ч.</p>
          </div>
        </div>
        
        {/* Полоска прогресса */}
        <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-3 mb-2 overflow-hidden">
          <div 
            className="bg-gradient-to-r from-[#1e4b8f] to-[#8cd646] h-3 rounded-full transition-all duration-1000 ease-out" 
            style={{ width: `${progressPercent}%` }}
          ></div>
        </div>
        <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400 font-medium">
          <span>{hoursInCurrentLevel} / 10 ч.</span>
          <span>{Math.round(progressPercent)}%</span>
        </div>
      </div>

      <Notice kind="success">{message}</Notice>
      
      <div className="grid sm:grid-cols-3 gap-5">
        <Stat label="Баланс койнов" value={user?.balance || 0} />
        <Stat label="Подтверждено часов" value={user?.confirmed_hours || "0.0"} />
        <Stat
          label="Подтверждено событий"
          value={rows.filter((row) => row.status === "approved").length}
        />
      </div>
      
      <ResourceError error={activities.error} retry={activities.reload} />
      <ResourceError error={ledger.error} retry={ledger.reload} />

      {/* === БЛОК ДОСТИЖЕНИЙ === */}
      <section className="panel bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-6 rounded-2xl shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Мои достижения</h2>
          <span className="bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400 px-3 py-1 rounded-full text-sm font-bold flex items-center gap-1">
            {user?.achievements_count || 0} / {user?.achievements?.length || 9} 🏅
          </span>
        </div>
        
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {(user?.achievements || []).map((ach) => (
            <div 
              key={ach.id}
              className={`flex flex-col items-center justify-center p-4 rounded-xl border text-center transition-all ${
                ach.unlocked 
                  ? "bg-gradient-to-b from-blue-50 to-white dark:from-slate-700 dark:to-slate-800 border-blue-200 dark:border-slate-600 shadow-md transform hover:-translate-y-1" 
                  : "bg-slate-50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 opacity-50 grayscale"
              }`}
            >
              <div className="text-4xl mb-2">{ach.icon}</div>
              <h3 className={`font-bold text-sm ${ach.unlocked ? "text-slate-900 dark:text-white" : "text-slate-500 dark:text-slate-400"}`}>
                {ach.title}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {ach.desc}
              </p>
            </div>
          ))}
        </div>
      </section>
      
      {/* БЛОК ЗАЯВОК */}
      <section className="panel bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-6 rounded-2xl shadow-sm">
        <h2 className="text-2xl font-bold mb-6 text-slate-900 dark:text-white">Мои заявки и отчёты</h2>
        {activities.loading && <Loading />}
        {activities.data && !rows.length && (
          <p className="text-slate-500 dark:text-slate-400">
            Выберите первое мероприятие в каталоге.
          </p>
        )}
        <div className="space-y-4">
          {rows.map((activity) => (
            <article
              key={activity.id}
              className="border border-slate-100 dark:border-slate-700 rounded-2xl p-5 bg-slate-50 dark:bg-slate-900/50"
            >
              <div className="flex flex-wrap justify-between items-center gap-3">
                <h3 className="font-bold text-slate-900 dark:text-white">{activity.event_title}</h3>
                <Status status={activity.status} />
              </div>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
                Ставка при записи: {activity.rate_snapshot} койнов/час
              </p>
              {activity.requested_hours && (
                <p className="text-sm mt-2 text-slate-700 dark:text-slate-300">
                  Заявлено {activity.requested_hours} ч. {activity.report_text}
                </p>
              )}
              {activity.status === "approved" && (
                <p className="text-green-600 dark:text-[#8cd646] mt-3 font-medium">
                  {activity.confirmed_hours} ч. × {activity.rate_snapshot} ×{" "}
                  {activity.coefficient} ={" "}
                  <strong>+{activity.coins_awarded} койнов</strong>
                </p>
              )}
              {activity.review_note && (
                <p className="text-sm mt-2 text-slate-500 dark:text-slate-400">
                  Комментарий координатора: {activity.review_note}
                </p>
              )}
              {activity.can_submit_report && (
                <button
                  className="primary-button mt-4 bg-[#1e4b8f] hover:bg-[#15386d] text-white px-4 py-2 rounded-xl text-sm font-semibold transition-colors"
                  onClick={() => setReport(activity)}
                >
                  {activity.status === "pending" ? "Уточнить отчёт" : "Подать отчёт"}
                </button>
              )}
              {activity.status === "registered" && !activity.can_submit_report && (
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-3">
                    Отчёт будет доступен {formatDate(activity.report_available_at)}.
                  </p>
              )}
            </article>
          ))}
        </div>
      </section>
      
      {/* БЛОК ИСТОРИИ */}
      <section className="panel bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-6 rounded-2xl shadow-sm">
        <div className="flex flex-wrap justify-between gap-3 mb-6">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">История операций</h2>
          <Coin value={user?.balance || 0} />
        </div>
        {ledger.loading && <Loading />}
        {ledger.data && !ledger.data.results.length && (
          <p className="text-slate-500 dark:text-slate-400">
            Операции появятся после первого начисления.
          </p>
        )}
        <div className="divide-y divide-slate-100 dark:divide-slate-700">
          {(ledger.data?.results || []).map((entry) => (
            <div key={entry.id} className="py-4 flex items-start gap-5">
              <span
                className={`font-bold min-w-16 ${entry.amount > 0 ? "text-green-600 dark:text-[#8cd646]" : "text-slate-700 dark:text-slate-300"}`}
              >
                {entry.amount > 0 ? "+" : ""}
                {entry.amount}
              </span>
              <div>
                <p className="text-sm text-slate-700 dark:text-slate-300">{entry.description}</p>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                  {formatDate(entry.created_at)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
      
      {report && (
        <ReportDialog
          key={report.id}
          activity={report}
          onClose={() => setReport(null)}
          onSaved={() => {
            reload();
            setMessage("Отчёт передан координатору.");
          }}
        />
      )}
    </main>
  );
}