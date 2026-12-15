export function BrandMark({ height = 36 }: { height?: number }) {
  return (
    <svg
      width={Math.round((height * 32) / 36)}
      height={height}
      viewBox="0 0 32 36"
      fill="none"
      aria-hidden
    >
      <path
        d="M16 2C10 2 3 14 3 21a13 13 0 0 0 26 0C29 14 22 2 16 2Z"
        fill="#b5380a"
        stroke="#b5380a"
        strokeWidth="2.4"
      />
      <path
        d="m10 15 5 5-5 5m7 0h6"
        stroke="#fff"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}
