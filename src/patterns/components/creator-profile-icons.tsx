type IconProps = { className?: string };

export const RatingRing = ({ className }: IconProps) => (
  <svg aria-hidden="true" viewBox="0 0 116 116" className={className} fill="none">
    <defs>
      <linearGradient
        id="hf-cp-rating-ring"
        gradientUnits="userSpaceOnUse"
        x1="0"
        y1="0"
        x2="0"
        y2="116"
      >
        <stop offset="0" style={{ stopColor: 'var(--tb-accent)' }} />
        <stop offset="0.35" style={{ stopColor: 'var(--tb-accent)', stopOpacity: 0.6 }} />
        <stop offset="0.75" style={{ stopColor: 'var(--tb-primary)' }} />
        <stop offset="0.9" style={{ stopColor: 'var(--tb-primary)', stopOpacity: 0 }} />
      </linearGradient>
    </defs>
    <circle cx="58" cy="58" r="56" stroke="url(#hf-cp-rating-ring)" strokeWidth="4" />
  </svg>
);

export const LocationIcon = ({ className }: IconProps) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className={className}>
    <path
      fill="currentColor"
      fillRule="evenodd"
      d="M4 10a8 8 0 1 1 16 0c0 2.752-1.352 5.296-2.848 7.28-1.505 1.998-3.224 3.52-4.104 4.242a1.64 1.64 0 0 1-2.096 0c-.88-.722-2.599-2.244-4.104-4.241C5.352 15.296 4 12.75 4 10m4.875 0a3.125 3.125 0 1 1 6.25 0 3.125 3.125 0 0 1-6.25 0"
      clipRule="evenodd"
    />
  </svg>
);

export const CalendarIcon = ({ className }: IconProps) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className={className}>
    <path
      fill="currentColor"
      d="m20.35 11.844-.016-.173c-.15-1.654-1.238-4.766-4.252-4.766-2.238 0-3.927 2.187-5.419 4.116-1.19 1.544-2.221 2.868-3.356 2.868-.301-.03-.69-.18-.928-.517-.214-.306-.27-.698-.159-1.168.175-.745 1.175-1.434 2.23-2.171.579-.392 1.174-.808 1.586-1.208 1.19-1.136 1.793-1.96 1.793-3.284 0-1.325-.737-1.984-1.356-2.266-1.238-.564-3.054-.235-4.213.753-.174.157-.349.306-.508.447C4.586 5.502 3.801 6.2 2 5.666v2.148c2.388 1.043 4.395-.948 5.157-1.866.587-.603 1.206-.956 1.666-.956h.024c.206.008.38.086.508.227q.307.355.245.816c-.087.643-.761 1.395-1.999 2.218-1.452.965-3.88 2.58-4.07 4.61-.143 1.458.619 2.916 1.81 3.48 2.776 1.302 4.466-.94 6.258-3.308 1.373-1.826 2.674-3.559 4.483-3.559 1.626 0 2.229 1.333 2.229 2.172v.164l-.159.032c-3.943.69-6.093 4.343-6.093 6.028 0 1.686 1.444 3.128 3.221 3.128 2.079 0 4.65-1.756 5.062-6.695l.016-.18H22v-2.281zm-2.15 2.532c-.317 2.955-1.849 4.335-2.777 4.335-.42 0-1.007-.345-1.007-.988 0-.721 1.087-2.908 3.53-3.559l.286-.07z"
    />
  </svg>
);

export const ChevronRightIcon = ({ className }: IconProps) => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <path
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.5"
      d="M9.5 18.25 15.75 12 9.5 5.75"
    />
  </svg>
);

const TRACK_PATH =
  'M289.775 24.5H8.50292C5.82705 24.5 3.90575 21.9235 4.66915 19.3588L6.53916 13.0765C8.05372 7.98831 12.7316 4.5 18.0404 4.5H280.237C285.546 4.5 290.224 7.9883 291.738 13.0765L293.608 19.3588C294.372 21.9235 292.451 24.5 289.775 24.5Z';

export const AchievementTrack = ({ className }: IconProps) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 298.278 29"
    preserveAspectRatio="none"
    overflow="visible"
    fill="none"
    className={className}
  >
    <defs>
      <linearGradient
        id="hf-cp-achievement-fill"
        x1="263.745"
        y1="4.30392"
        x2="263.745"
        y2="24.5002"
        gradientUnits="userSpaceOnUse"
      >
        <stop style={{ stopColor: 'var(--tb-bg-tertiary)' }} />
        <stop offset="1" style={{ stopColor: 'var(--tb-border-strong)' }} />
      </linearGradient>
      <linearGradient
        id="hf-cp-achievement-edge"
        x1="3.13883"
        y1="14.5"
        x2="295.139"
        y2="14.5"
        gradientUnits="userSpaceOnUse"
      >
        <stop style={{ stopColor: 'var(--tb-border)', stopOpacity: 0 }} />
        <stop offset="0.5" style={{ stopColor: 'var(--tb-border)', stopOpacity: 0.6 }} />
        <stop offset="1" style={{ stopColor: 'var(--tb-border)', stopOpacity: 0 }} />
      </linearGradient>
    </defs>
    <path
      d={TRACK_PATH}
      style={{ stroke: 'var(--tb-text-primary)' }}
      strokeOpacity="0.06"
      strokeWidth="4"
      strokeLinejoin="round"
      vectorEffect="non-scaling-stroke"
    />
    <path
      d={TRACK_PATH}
      style={{ stroke: 'var(--tb-text-primary)' }}
      strokeOpacity="0.1"
      strokeWidth="2"
      strokeLinejoin="round"
      vectorEffect="non-scaling-stroke"
    />
    <path
      d={TRACK_PATH}
      transform="translate(0 2)"
      style={{ fill: 'var(--tb-text-tertiary)' }}
      fillOpacity="0.24"
    />
    <path
      d={TRACK_PATH}
      transform="translate(0 0.5)"
      style={{ fill: 'var(--tb-text-primary)' }}
      fillOpacity="0.1"
    />
    <path d={TRACK_PATH} fill="url(#hf-cp-achievement-fill)" />
    <path d={TRACK_PATH} style={{ fill: 'var(--tb-text-primary)' }} fillOpacity="0.08" />
    <path d={TRACK_PATH} stroke="url(#hf-cp-achievement-edge)" vectorEffect="non-scaling-stroke" />
  </svg>
);

const SHELF_PATH =
  'M1082.77 50.5H8.50557C5.55766 50.5 3.6225 47.4197 4.90197 44.7639L21.028 11.2917C23.0283 7.13957 27.2299 4.5 31.8387 4.5H1059.44C1064.05 4.5 1068.25 7.13956 1070.25 11.2916L1086.37 44.7639C1087.65 47.4197 1085.72 50.5 1082.77 50.5Z';

export const ShelfTrack = ({ className }: IconProps) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 1091.28 55"
    preserveAspectRatio="none"
    overflow="visible"
    fill="none"
    className={className}
  >
    <defs>
      <linearGradient
        id="hf-cp-shelf-fill"
        x1="972.273"
        y1="4.04902"
        x2="972.273"
        y2="50.5004"
        gradientUnits="userSpaceOnUse"
      >
        <stop style={{ stopColor: 'var(--tb-bg-tertiary)' }} />
        <stop offset="1" style={{ stopColor: 'var(--tb-border-strong)' }} />
      </linearGradient>
      <linearGradient
        id="hf-cp-shelf-edge"
        x1="2.13847"
        y1="27.5"
        x2="1089.14"
        y2="27.5"
        gradientUnits="userSpaceOnUse"
      >
        <stop style={{ stopColor: 'var(--tb-border)', stopOpacity: 0 }} />
        <stop offset="0.5" style={{ stopColor: 'var(--tb-border)', stopOpacity: 0.6 }} />
        <stop offset="1" style={{ stopColor: 'var(--tb-border)', stopOpacity: 0 }} />
      </linearGradient>
    </defs>
    <path
      d={SHELF_PATH}
      style={{ stroke: 'var(--tb-text-primary)' }}
      strokeOpacity="0.06"
      strokeWidth="4"
      strokeLinejoin="round"
      vectorEffect="non-scaling-stroke"
    />
    <path
      d={SHELF_PATH}
      style={{ stroke: 'var(--tb-text-primary)' }}
      strokeOpacity="0.1"
      strokeWidth="2"
      strokeLinejoin="round"
      vectorEffect="non-scaling-stroke"
    />
    <path
      d={SHELF_PATH}
      transform="translate(0 2)"
      style={{ fill: 'var(--tb-text-tertiary)' }}
      fillOpacity="0.24"
    />
    <path
      d={SHELF_PATH}
      transform="translate(0 0.5)"
      style={{ fill: 'var(--tb-text-primary)' }}
      fillOpacity="0.1"
    />
    <path d={SHELF_PATH} fill="url(#hf-cp-shelf-fill)" />
    <path d={SHELF_PATH} style={{ fill: 'var(--tb-text-primary)' }} fillOpacity="0.08" />
    <path d={SHELF_PATH} stroke="url(#hf-cp-shelf-edge)" vectorEffect="non-scaling-stroke" />
  </svg>
);

export const DiamondIcon = ({ className }: IconProps) => (
  <svg
    aria-hidden="true"
    width="12"
    height="12"
    viewBox="0 0 12 12"
    fill="none"
    className={className}
  >
    <path d="M6 0.5 11.5 6 6 11.5 0.5 6Z" fill="currentColor" />
  </svg>
);

export const SparkIcon = ({ className }: IconProps) => (
  <svg
    aria-hidden="true"
    width="12"
    height="12"
    viewBox="0 0 12 12"
    fill="none"
    className={className}
  >
    <path
      d="M5.62782 0.250811C5.79018 -0.0836008 6.20987 -0.0836049 6.37223 0.250807C7.43837 2.44673 8.96106 4.274 10.791 5.55335C11.0697 5.74819 11.0697 6.25181 10.791 6.44664C8.96106 7.726 7.43837 9.55327 6.37223 11.7492C6.20987 12.0836 5.79018 12.0836 5.62782 11.7492C4.56169 9.55328 3.0389 7.72601 1.20899 6.44663C0.930319 6.2518 0.930319 5.7482 1.20899 5.55337C3.0389 4.27399 4.56169 2.44672 5.62782 0.250811Z"
      fill="currentColor"
    />
  </svg>
);

export const RatingStarIcon = ({ className }: IconProps) => (
  <svg
    aria-hidden="true"
    width="12"
    height="12"
    viewBox="0 0 12 12"
    fill="none"
    className={className}
  >
    <defs>
      <clipPath id="hf-cp-rating-star">
        <path d="M5.62782 0.250811C5.79018 -0.0836008 6.20987 -0.0836049 6.37223 0.250807C7.43837 2.44673 8.96106 4.274 10.791 5.55335C11.0697 5.74819 11.0697 6.25181 10.791 6.44664C8.96106 7.726 7.43837 9.55327 6.37223 11.7492C6.20987 12.0836 5.79018 12.0836 5.62782 11.7492C4.56169 9.55328 3.0389 7.72601 1.20899 6.44663C0.930319 6.2518 0.930319 5.7482 1.20899 5.55337C3.0389 4.27399 4.56169 2.44672 5.62782 0.250811Z" />
      </clipPath>
      <linearGradient
        id="hf-cp-rating-star-fill"
        x1="4.43488"
        y1="-1.25234"
        x2="4.43923"
        y2="12.5756"
        gradientUnits="userSpaceOnUse"
      >
        <stop offset="0.164925" stopColor="rgb(23,254,212)" />
        <stop offset="0.852503" stopColor="rgb(23,235,254)" />
      </linearGradient>
    </defs>
    <path
      d="M5.62782 0.250811C5.79018 -0.0836008 6.20987 -0.0836049 6.37223 0.250807C7.43837 2.44673 8.96106 4.274 10.791 5.55335C11.0697 5.74819 11.0697 6.25181 10.791 6.44664C8.96106 7.726 7.43837 9.55327 6.37223 11.7492C6.20987 12.0836 5.79018 12.0836 5.62782 11.7492C4.56169 9.55328 3.0389 7.72601 1.20899 6.44663C0.930319 6.2518 0.930319 5.7482 1.20899 5.55337C3.0389 4.27399 4.56169 2.44672 5.62782 0.250811Z"
      fill="url(#hf-cp-rating-star-fill)"
    />
  </svg>
);

export const TelegramIcon = ({ className }: IconProps) => (
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
  </svg>
);
