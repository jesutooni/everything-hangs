interface Props {
  className?: string;
  length?: number;
  strokeWidth?: number;
}

export function Arrow({ className, length = 50, strokeWidth = 1.4 }: Props) {
  const tip = length - 0.5;
  return (
    <svg
      className={className}
      viewBox={`0 0 ${length} 28`}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      aria-hidden="true"
    >
      <path d={`M0 14H${tip}`} />
      <path d={`M${tip - 14} 1C${tip - 14} 9 ${tip - 8} 14 ${tip} 14C${tip - 8} 14 ${tip - 14} 19 ${tip - 14} 27`} />
    </svg>
  );
}
