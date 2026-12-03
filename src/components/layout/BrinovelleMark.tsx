interface BrinovelleMarkProps {
  className?: string;
}

export function BrinovelleMark({ className = 'w-6 h-6' }: BrinovelleMarkProps) {
  return (
    <svg
      viewBox="0 0 40 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Architectural serif B monogram echoing the Brinovelle star-waist emblem */}
      <path
        d="M8 5H22.5C28.5 5 32.5 8.1 32.5 13.2C32.5 16.9 30.1 19.8 25.8 20.9C31.2 21.8 34.5 25.3 34.5 30.2C34.5 36.1 29.8 39.5 22.8 39.5H8V37.6C10.5 37.3 11.4 36.3 11.4 33.8V10.7C11.4 8.2 10.5 7.2 8 6.9V5Z"
        stroke="currentColor"
        strokeWidth="1.75"
      />
      {/* Four-point star negative-space emblem at waist */}
      <path
        d="M21 15.5C21.6 19.1 22.9 20.4 26.5 21C22.9 21.6 21.6 22.9 21 26.5C20.4 22.9 19.1 21.6 15.5 21C19.1 20.4 20.4 19.1 21 15.5Z"
        fill="currentColor"
      />
    </svg>
  );
}
