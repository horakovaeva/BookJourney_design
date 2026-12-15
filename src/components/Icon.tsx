import type { ReactNode } from 'react';

const shapes = {
  search: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 4.5 4.5" /></>,
  heart: <path d="M20.8 4.8a5.5 5.5 0 0 0-7.8 0L12 6l-1-1.2a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.4a5.5 5.5 0 0 0 0-7.8Z" />,
  user: <><circle cx="12" cy="8" r="3.5" /><path d="M4 21v-2a8 8 0 0 1 16 0v2" /></>,
  arrow: <path d="M4 12h15m-6-6 6 6-6 6" />,
  book: <><path d="M12 5C9 2 4 3 2 4v15c3-1 7-1 10 2 3-3 7-3 10-2V4c-2-1-7-2-10 1Zm0 0v16" /><path d="m5 8 4 1m-4 3 4 1m6-4 4-1m-4 5 4-1" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
  swap: <path d="M3 7h17l-4-4m5 14H4l4 4M20 7l-4 4M4 17l4-4" />,
  close: <path d="m6 6 12 12M6 18 18 6" />,
  spark: <path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5L12 2Z" />,
  instagram: <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><path d="M17 7h.01" /></>,
  mail: <><rect x="2" y="4" width="20" height="16" rx="3" /><path d="m2 6 10 7L22 6" /></>,
  coin: <><circle cx="12" cy="12" r="9" /><path d="M15 8h-5v8h5m-5-4h4" /></>,
  logout: <path d="M9 4H4v16h5m5-13 5 5-5 5m-5-5h11" />,
  eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></>,
  eyeOff: <path d="m3 3 18 18M10.6 5.1A12 12 0 0 1 12 5c6.5 0 10 7 10 7a18 18 0 0 1-3 4M6.4 6.4A21 21 0 0 0 2 12s3.5 7 10 7a12 12 0 0 0 5.6-1.4M9.9 9.9a3 3 0 0 0 4.2 4.2" />,
  chart: <><rect x="3" y="12" width="4" height="8" rx="1" /><rect x="10" y="4" width="4" height="16" rx="1" /><rect x="17" y="8" width="4" height="12" rx="1" /></>,
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof shapes;

type Props = {
  name: IconName;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
};

export default function Icon({ name, size, className = '' }: Props) {
  const classes = ['icon', size && `icon-${size}`, className].filter(Boolean).join(' ');
  return (
    <svg className={classes} viewBox="0 0 24 24" aria-hidden="true">
      {shapes[name]}
    </svg>
  );
}
