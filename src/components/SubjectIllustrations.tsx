import type { SubjectId } from '../types/study';

interface IllustrationProps {
  subjectId: SubjectId;
  className?: string;
}

export function SubjectIllustration({ subjectId, className = 'w-16 h-16' }: IllustrationProps) {
  switch (subjectId) {
    case 'history':
      return (
        <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
          <path
            d="M46 14C58.15 17.5 65 30.2 61.5 42.35C58.2 53.8 46.7 60.6 35.1 58.3"
            stroke="#34d399"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <circle cx="38" cy="34" r="19" fill="#10b981" stroke="#06281e" strokeWidth="2.5" />
          <path
            d="M27 24C30 22 36 22 39 25C41 27 38 31 35 32C32 33 30 37 33 41C35 44 33 49 29 50C23 46 19 39 19 34C19 29 23 26 27 24Z"
            fill="#a7f3d0"
            stroke="#06281e"
            strokeWidth="1.5"
          />
          <path
            d="M45 21C49 23 54 28 54 35C54 40 50 45 45 47C43 43 45 38 48 35C49 32 45 29 44 25C43.5 23 44 22 45 21Z"
            fill="#6ee7b7"
            stroke="#06281e"
            strokeWidth="1.5"
          />
          <path d="M38 58V67" stroke="#34d399" strokeWidth="3" strokeLinecap="round" />
          <path d="M26 67H50" stroke="#a7f3d0" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="62" cy="18" r="2" fill="#6ee7b7" />
        </svg>
      );

    case 'geography':
      return (
        <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 28L29 22L51 28L68 22V58L51 64L29 58L12 64V28Z"
            fill="#0d9488"
            stroke="#06281e"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path d="M29 22V58" stroke="#06281e" strokeWidth="2" />
          <path d="M51 28V64" stroke="#06281e" strokeWidth="2" />
          <path
            d="M15 44C21 40 26 43 29 47V58L12 64V48C13 46 14 45 15 44Z"
            fill="#a7f3d0"
          />
          <path
            d="M51 36C56 34 63 35 68 38V58L51 64V36Z"
            fill="#34d399"
          />
          <path
            d="M21 53C27 49 32 51 38 49C43 47 45 43 48 41"
            stroke="#ecfdf5"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeDasharray="3 4"
          />
          <path
            d="M40 13C33.9 13 29 17.9 29 24C29 31.8 40 43 40 43C40 43 51 31.8 51 24C51 17.9 46.1 13 40 13Z"
            fill="#34d399"
            stroke="#06281e"
            strokeWidth="2.5"
          />
          <circle cx="40" cy="24" r="4.5" fill="#ecfdf5" stroke="#06281e" strokeWidth="2" />
        </svg>
      );

    case 'economics':
      return (
        <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
          <path
            d="M16 33L33 25L45 31L62 17"
            stroke="#34d399"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M54 16H63V25"
            stroke="#34d399"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect x="20" y="47" width="10" height="17" rx="2" fill="#0d9488" stroke="#06281e" strokeWidth="2" />
          <rect x="35" y="38" width="10" height="26" rx="2" fill="#10b981" stroke="#06281e" strokeWidth="2" />
          <rect x="50" y="29" width="10" height="35" rx="2" fill="#34d399" stroke="#06281e" strokeWidth="2" />
          <circle cx="23" cy="56" r="10" fill="#a7f3d0" stroke="#06281e" strokeWidth="2.5" />
          <path
            d="M23 50.5V61.5M25.8 53.2C25.8 52 24.5 51.3 23 51.3C21.5 51.3 20.3 52.1 20.3 53.3C20.3 54.6 21.6 55.2 23 55.5C24.5 55.9 25.8 56.5 25.8 57.9C25.8 59.2 24.5 60 23 60C21.3 60 20.1 59.2 20.1 57.8"
            stroke="#06281e"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'math':
      return (
        <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
          <rect x="14" y="15" width="23" height="23" rx="6" fill="#34d399" stroke="#06281e" strokeWidth="2.5" />
          <rect x="43" y="15" width="23" height="23" rx="6" fill="#a7f3d0" stroke="#06281e" strokeWidth="2.5" />
          <rect x="14" y="43" width="23" height="23" rx="6" fill="#a7f3d0" stroke="#06281e" strokeWidth="2.5" />
          <rect x="43" y="43" width="23" height="23" rx="6" fill="#10b981" stroke="#06281e" strokeWidth="2.5" />
          {/* Plus */}
          <path d="M25.5 21V32M20 26.5H31" stroke="#06281e" strokeWidth="2.8" strokeLinecap="round" />
          {/* Minus */}
          <path d="M49 26.5H60" stroke="#06281e" strokeWidth="2.8" strokeLinecap="round" />
          {/* Multiply */}
          <path d="M21.5 50.5L29.5 58.5M29.5 50.5L21.5 58.5" stroke="#06281e" strokeWidth="2.8" strokeLinecap="round" />
          {/* Divide */}
          <path d="M49 54.5H60" stroke="#06281e" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="54.5" cy="49.5" r="2" fill="#06281e" />
          <circle cx="54.5" cy="59.5" r="2" fill="#06281e" />
        </svg>
      );

    case 'english':
      return (
        <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
          <path
            d="M27 16H49C53 16 56 19 56 23C56 27 53 30 49 30H40L34 35V30H27C23 30 20 27 20 23C20 19 23 16 27 16Z"
            fill="#ecfdf5"
            stroke="#06281e"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M17 44L41 34L63 45L39 56L17 44Z"
            fill="#10b981"
            stroke="#06281e"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path
            d="M17 44V55L39 67L63 56V45L39 56L17 44Z"
            fill="#0d9488"
            stroke="#06281e"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path d="M21 51L38 60L59 50" stroke="#ecfdf5" strokeWidth="3" strokeLinecap="round" />
          <path d="M47 59V68L50.5 65.5L54 68V56" fill="#34d399" stroke="#06281e" strokeWidth="2" />
        </svg>
      );

    case 'arabic':
      return (
        <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
          <rect x="33" y="42" width="30" height="23" rx="6" fill="#0d9488" stroke="#06281e" strokeWidth="2.5" />
          <path d="M40 36H56V42H40V36Z" fill="#6ee7b7" stroke="#06281e" strokeWidth="2.2" />
          <path
            d="M55 15L61 21L33 49L23 53L27 43L55 15Z"
            fill="#34d399"
            stroke="#06281e"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path d="M23 53L18 61L27 57L23 53Z" fill="#ecfdf5" stroke="#06281e" strokeWidth="2" />
          <path d="M18 61L27 52" stroke="#06281e" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="48" cy="53" r="6" fill="#6ee7b7" opacity="0.5" />
        </svg>
      );

    case 'kurdish':
      return (
        <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
          {/* Radiant Sun */}
          <circle cx="40" cy="31" r="11" fill="#a7f3d0" stroke="#06281e" strokeWidth="2.5" />
          <path
            d="M40 12V16M40 46V50M21 31H25M55 31H59M26.5 17.5L29.5 20.5M50.5 41.5L53.5 44.5M53.5 17.5L50.5 20.5M29.5 41.5L26.5 44.5"
            stroke="#6ee7b7"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          {/* Layered Mountains / Chevrons */}
          <path
            d="M16 49L40 31L64 49L57 54L40 41L23 54L16 49Z"
            fill="#34d399"
            stroke="#06281e"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M16 58L40 41L64 58L57 63L40 50L23 63L16 58Z"
            fill="#10b981"
            stroke="#06281e"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M21 66L40 52L59 66H21Z"
            fill="#0d9488"
            stroke="#06281e"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
}
