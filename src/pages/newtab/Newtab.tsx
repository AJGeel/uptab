import { noop, QueryClient } from "@tanstack/react-query";
import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client";
import { AnimatePresence, motion } from "motion/react";

import Homescreen from "@/src/components/Homescreen/Homescreen";
import { settingsQuery } from "@/src/hooks/useSettings";
import { persistOptions } from "@/src/services/persistQueries";

const queryClient = new QueryClient();

/*
 * Queries wait while the saved cache is restored, and the homescreen waits for
 * the settings. Read straight away, they're in by the time the restore is done.
 */
queryClient.query(settingsQuery).catch(noop);

export default function Newtab() {
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{
          duration: 0.3,
          ease: "easeInOut",
        }}
      >
        <PersistQueryClientProvider
          client={queryClient}
          persistOptions={persistOptions}
        >
          <Homescreen />
        </PersistQueryClientProvider>
      </motion.div>
    </AnimatePresence>
  );
}
