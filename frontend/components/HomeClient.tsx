"use client";
import Countdown from "@/components/Countdown";

interface HomeClientProps {
  children: React.ReactNode;
}

export default function HomeClient({ children }: HomeClientProps) {
  return <>{children}</>;
}

export function CountdownWrapper() {
  return <Countdown />;
}
