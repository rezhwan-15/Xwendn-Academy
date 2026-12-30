import { BookOpen, GraduationCap, Layers, Sparkles } from 'lucide-react';

export function WelcomeHomeView() {
  return (
    <div className="flex min-h-[460px] flex-col items-center justify-between px-4 py-10 text-center sm:min-h-[520px] sm:py-14">
      <div className="my-auto flex flex-col items-center">
        {/* 4 Colored Circular Feature Icons matching reference screenshot */}
        <div className="mb-7 flex items-center justify-center gap-3.5 sm:gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-rose-400/25 bg-rose-500/15 text-rose-400 sm:h-14 sm:w-14">
            <BookOpen className="h-5 w-5 sm:h-6 sm:w-6" />
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-blue-400/25 bg-blue-500/15 text-blue-400 sm:h-14 sm:w-14">
            <Sparkles className="h-5 w-5 sm:h-6 sm:w-6" />
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-emerald-400/25 bg-emerald-500/15 text-emerald-400 sm:h-14 sm:w-14">
            <Layers className="h-5 w-5 sm:h-6 sm:w-6" />
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-amber-400/25 bg-amber-500/15 text-amber-400 sm:h-14 sm:w-14">
            <GraduationCap className="h-5 w-5 sm:h-6 sm:w-6" />
          </div>
        </div>

        <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
          سڵاو، بەخێربێیت
        </h1>

        <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-300 sm:text-base">
          هاوڕێی زیرەکی خوێندن و فلاشکاردەکانت لە{' '}
          <span className="font-semibold text-white">Xwendn Academy</span>
        </p>
      </div>

      <p className="mt-10 text-xs text-slate-400 sm:text-sm">
        لە خوارەوە بەشێک هەڵبژێرە بۆ دەستپێکردنی خوێندن
      </p>
    </div>
  );
}
