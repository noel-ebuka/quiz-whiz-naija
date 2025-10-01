import type { SVGProps } from 'react';

export const Icons = {
  logo: (props: SVGProps<SVGSVGElement>) => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M20.34 12.37A8.99 8.99 0 1 1 12.37 3.66" />
      <path d="m13 14-3 3 4 4" />
      <path d="M18 9h-5l-1 5" />
    </svg>
  ),
};
