import { lazy, Suspense } from "react";

import { useModalStore } from "@/src/hooks/stores/useModalStore";
import { useIdle } from "@/src/hooks/useIdle";

const AllModals = lazy(() => import("./AllModals"));

/*
 * The modals aren't needed to show a new tab, so they load once it has
 * settled, or straight away when one is opened before that. Their hotkeys
 * work from then on.
 */
const Modals = () => {
  const isIdle = useIdle();
  const isModalOpen = useModalStore((state) => state.activeModal !== null);

  if (!isIdle && !isModalOpen) {
    return null;
  }

  return (
    <Suspense fallback={null}>
      <AllModals />
    </Suspense>
  );
};

export default Modals;
