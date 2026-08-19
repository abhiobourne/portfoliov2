import type { Metadata } from "next";

export const metadata: Metadata = {
  alternates: {
    canonical: "/board",
  },
};

export default function BoardLayout({ children }: { children: React.ReactNode }) {
  return children;
}
