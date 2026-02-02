import { Suspense } from "react";
import WorkoutClient from "./WorkoutClient";

export default function WorkoutPage() {
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <WorkoutClient />
    </Suspense>
  );
}
