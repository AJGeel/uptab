import {
  ArrowSquareOutIcon,
  CopyIcon,
  EyeSlashIcon,
  PencilSimpleIcon,
  PlusIcon,
  TrashIcon,
} from "@phosphor-icons/react";
import { ComponentProps, useState } from "react";
import { Bookmarks as BookmarksApi, tabs } from "webextension-polyfill";

import { useSettings } from "@/src/hooks/useSettings";
import { safeHref } from "@/src/utils";

import ContextMenu, {
  MenuGroup,
  MenuItem,
  MenuSeparator,
} from "../../ui/ContextMenu";
import { toast } from "../../ui/toast";

type Bookmark = BookmarksApi.BookmarkTreeNode;

type Props = Omit<ComponentProps<"div">, "onContextMenu"> & {
  bookmarks: Bookmark[];
  isShortlink: (bookmark: Bookmark) => boolean;
  onEdit: (bookmark: Bookmark) => void;
  /** Straight away: the toast can undo it. */
  onDelete: (bookmark: Bookmark) => void;
  onAddToShortlinks: (bookmark: Bookmark) => void;
  /** In the popup, the bookmarks are all there is. */
  canHide: boolean;
};

/** Right-click menu for the bookmarks: the clicked one's actions, and hiding them. */
const BookmarksContextMenu = ({
  bookmarks,
  isShortlink,
  onEdit,
  onDelete,
  onAddToShortlinks,
  canHide,
  children,
  ...props
}: Props) => {
  const { toggleSidebarSetting } = useSettings();
  const [target, setTarget] = useState<Bookmark>();
  const targetHref = safeHref(target?.url);

  const menu = (
    <>
      {target && (
        <MenuGroup label="This bookmark">
          <MenuItem
            icon={ArrowSquareOutIcon}
            disabled={!targetHref}
            onClick={() => {
              if (targetHref) {
                void tabs.create({ url: targetHref });
              }
            }}
          >
            Open in new tab
          </MenuItem>
          {target.url && (
            <MenuItem
              icon={CopyIcon}
              onClick={async () => {
                await navigator.clipboard.writeText(target.url ?? "");
                toast("Link copied");
              }}
            >
              Copy link
            </MenuItem>
          )}
          <MenuItem icon={PencilSimpleIcon} onClick={() => onEdit(target)}>
            Edit bookmark
          </MenuItem>
          <MenuItem icon={TrashIcon} onClick={() => onDelete(target)}>
            Delete bookmark
          </MenuItem>
          {target.url && !isShortlink(target) && (
            <MenuItem icon={PlusIcon} onClick={() => onAddToShortlinks(target)}>
              Add to shortlinks
            </MenuItem>
          )}
        </MenuGroup>
      )}

      {target && canHide && <MenuSeparator />}

      {canHide && (
        <MenuItem
          icon={EyeSlashIcon}
          onClick={() =>
            void toggleSidebarSetting("showBookmarks", "Bookmarks hidden")
          }
        >
          Hide bookmarks
        </MenuItem>
      )}
    </>
  );

  return (
    <ContextMenu
      {...props}
      menu={menu}
      withPreferences={canHide}
      onOpen={(element) => {
        const id = element
          .closest("[data-bookmark-id]")
          ?.getAttribute("data-bookmark-id");
        const bookmark = bookmarks.find((item) => item.id === id);

        setTarget(bookmark);

        return !!bookmark || canHide;
      }}
    >
      {children}
    </ContextMenu>
  );
};

export default BookmarksContextMenu;
