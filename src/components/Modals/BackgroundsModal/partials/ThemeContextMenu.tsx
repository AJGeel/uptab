import {
  CrosshairSimpleIcon,
  EyeIcon,
  EyeSlashIcon,
  ImagesIcon,
} from "@phosphor-icons/react";
import { ReactNode } from "react";

import ContextMenu, {
  MenuGroup,
  MenuItem,
  MenuSeparator,
} from "../../../ui/ContextMenu";

type Props = {
  name: string;
  isOn: boolean;
  /** The only one that's on, which stays on. */
  isOnly: boolean;
  /** Every theme is on already. */
  isAll: boolean;
  onToggle: () => void;
  onOnly: () => void;
  onAll: () => void;
  children: ReactNode;
};

/** Right-click menu for a theme in the picker. */
const ThemeContextMenu = ({
  name,
  isOn,
  isOnly,
  isAll,
  onToggle,
  onOnly,
  onAll,
  children,
}: Props) => {
  const menu = (
    <>
      <MenuGroup label={name}>
        <MenuItem
          icon={isOn ? EyeSlashIcon : EyeIcon}
          disabled={isOnly}
          onClick={onToggle}
        >
          {isOn ? "Turn off" : "Turn on"}
        </MenuItem>
        {!isOnly && (
          <MenuItem icon={CrosshairSimpleIcon} onClick={onOnly}>
            Only this theme
          </MenuItem>
        )}
      </MenuGroup>
      {!isAll && (
        <>
          <MenuSeparator />
          <MenuItem icon={ImagesIcon} onClick={onAll}>
            All backgrounds
          </MenuItem>
        </>
      )}
    </>
  );

  return <ContextMenu menu={menu}>{children}</ContextMenu>;
};

export default ThemeContextMenu;
