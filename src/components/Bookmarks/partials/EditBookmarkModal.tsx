import { ComponentProps, lazy, Suspense } from "react";

export type { BookmarkChanges } from "./EditBookmarkDialog";

// Its form library isn't needed until a bookmark is edited, so it loads apart from the page.
const EditBookmarkDialog = lazy(() => import("./EditBookmarkDialog"));

const EditBookmarkModal = (
  props: ComponentProps<typeof EditBookmarkDialog>,
) => (
  <Suspense fallback={null}>
    <EditBookmarkDialog {...props} />
  </Suspense>
);

export default EditBookmarkModal;
