'use client';
import { activityNames, categoryNames, categoryOf, games, pui, skillNames, strengthNames } from '@pelangi/content';
import { buildReport, dayKey, skillReport, type Lang, type Profile } from '@pelangi/game-core';

const minutes = (seconds = 0) => (seconds ? Math.max(1, Math.round(seconds / 60)) : 0);

function Week({ profile, lang }: { profile: Profile; lang: Lang }) {
  const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return { d, n: minutes(profile.playDays[dayKey(d)]) }; });
  const top = Math.max(10, ...days.map((x) => x.n));
  return (
    <ol className="mt-4 grid h-44 grid-cols-7 items-end gap-2">
      {days.map(({ d, n }, i) => (
        <li key={i} className="grid h-full grid-rows-[1fr_auto] text-center text-sm">
          <span className="flex flex-col justify-end">
            <span className="tabular-nums">{n || ''}<span className="sr-only"> {pui.minutes[lang]}</span></span>
            <span className={`mx-auto w-full max-w-12 rounded-t-lg ${i === 6 ? 'bg-ink' : 'bg-sky'}`} style={{ height: n ? `${Math.max(3, (n / top) * 84)}%` : 2 }} />
          </span>
          <span className="pt-1">{d.toLocaleDateString(lang, { weekday: 'short' })}</span>
        </li>
      ))}
    </ol>
  );
}

export function Report({ profile, lang }: { profile: Profile; lang: Lang }) {
  const today = dayKey();
  const facts = [
    [minutes(profile.playDays[today]), pui.minutes], [profile.sessions.filter((s) => dayKey(new Date(s.startedAt)) === today).length, pui.gamesToday],
    [Object.values(profile.quests).filter((q) => q.status === 'completed').length, pui.questsAll],
  ] as const;
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <section className="card">
        <h2>{pui.today[lang]}</h2>
        <dl className="mt-3 grid gap-2">
          {facts.map(([n, text]) => <div key={text.en} className="flex items-baseline gap-3"><dt className="order-2">{text[lang]}</dt><dd className="min-w-12 text-right font-display text-3xl font-bold tabular-nums">{n}</dd></div>)}
        </dl>
      </section>
      <section className="card"><h2>{pui.timePlayed[lang]}</h2><Week profile={profile} lang={lang} /></section>
      <section className="card">
        <h2>{pui.learning[lang]}</h2>
        <p className="mt-1 text-sm">{pui.learningNote[lang]}</p>
        <ul className="mt-3 divide-y-2 divide-[#eef5fd]">
          {buildReport(profile.sessions, categoryOf).map((c) => (
            <li key={c.category} className="flex items-center gap-3 py-2.5">
              <span className="flex-1 font-extrabold">{categoryNames[c.category][lang]}</span>
              <span className="tabular-nums">{c.count} {pui.times[lang]}</span>
              <span className={`min-w-32 rounded-full px-3 py-1 text-center text-sm font-extrabold ${{ new: 'bg-[#eef5fd]', started: 'bg-[#fff0d6]', active: 'bg-sunny', growing: 'bg-nature' }[c.activity]}`}>{activityNames[c.activity][lang]}</span>
            </li>
          ))}
        </ul>
      </section>
      <section className="card">
        <h2>{pui.thinking[lang]}</h2>
        <p className="mt-1 text-sm">{pui.thinkingNote[lang]}</p>
        <ul className="mt-3 divide-y-2 divide-[#eef5fd]">
          {skillReport(profile.sessions).map(({ skill, strength }) => (
            <li key={skill} className="flex items-center gap-3 py-2.5">
              <span className="flex-1 font-extrabold">{skillNames[skill][lang]}</span>
              <span className={`min-w-32 rounded-full px-3 py-1 text-center text-sm font-extrabold ${{ few: 'bg-[#eef5fd]', practice: 'bg-[#fff0d6]', steady: 'bg-sunny', strong: 'bg-nature' }[strength]}`}>{strengthNames[strength][lang]}</span>
            </li>
          ))}
        </ul>
      </section>
      <section className="card">
        <h2>{pui.history[lang]}</h2>
        {profile.sessions.length === 0 && <p className="mt-3">{pui.historyEmpty[lang]}</p>}
        <ul className="mt-3 max-h-80 divide-y-2 divide-[#eef5fd] overflow-y-auto">
          {profile.sessions.slice(-30).reverse().map((s) => (
            <li key={s.id} className="flex justify-between gap-3 py-2">
              <span className="font-extrabold">{games.find((g) => g.code === s.game)?.name[lang]}</span>
              <span className="text-right text-sm">{new Date(s.startedAt).toLocaleString(lang, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}, {minutes(s.seconds)} {pui.min[lang]}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
