import { noop, QueryClient } from "@tanstack/react-query";
import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client";
import { LazyMotion } from "motion/react";
import { lazy, Suspense } from "react";

import Homescreen from "@/src/components/Homescreen/Homescreen";
import { settingsQuery } from "@/src/hooks/useSettings";
import { persistOptions } from "@/src/services/persistQueries";

const queryClient = new QueryClient();

// Not needed until something happens, so it loads after the page.
const Toaster = lazy(() => import("@/src/components/ui/Toaster"));

// Animations load after the page: everything uses `m`, not `motion`.
const loadMotionFeatures = () =>
  import("@/src/utils/motionFeatures").then((module) => module.default);

/*
 * Queries wait while the saved cache is restored, and the homescreen waits for
 * the settings. Read straight away, they're in by the time the restore is done.
 */
queryClient.query(settingsQuery).catch(noop);

export default function Newtab() {
  return (
    <LazyMotion features={loadMotionFeatures} strict>
      {/* A CSS fade, so the page doesn't wait for the animations to load. */}
      <div className="animate-page-in">
        <PersistQueryClientProvider
          client={queryClient}
          persistOptions={persistOptions}
        >
          <Homescreen />
          <Suspense>
            <Toaster />
          </Suspense>
        </PersistQueryClientProvider>
      </div>
    </LazyMotion>
  );
}
