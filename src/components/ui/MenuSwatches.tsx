import { ContextMenu as BaseMenu } from "@base-ui/react/context-menu";
import { CheckIcon, Icon } from "@phosphor-icons/react";

type Swatch<T> = {
  value: T;
  label: string;
  color: string;
  /** For the check mark, where white wouldn't show on the colour. */
  checkColor?: string;
  /** Shown while it isn't chosen. */
  icon?: Icon;
};

/** Colours to choose from, on one line after their label. Stays open when one is picked. */
const MenuSwatches = <T,>({
  label,
  value,
  swatches,
  onValueChange,
}: {
  label: string;
  value: T;
  swatches: Swatch<T>[];
  onValueChange: (value: T) => void;
}) => (
  <BaseMenu.RadioGroup
    value={value}
    onValueChange={onValueChange}
    className="flex items-center justify-between gap-4 px-3 py-2 text-sm"
  >
    {label}
    <span className="flex gap-1">
      {swatches.map((swatch) => (
        <BaseMenu.RadioItem
          key={String(swatch.value)}
          value={swatch.value}
          aria-label={swatch.label}
          style={{ background: swatch.color, color: swatch.checkColor }}
          className="flex size-5 cursor-pointer items-center justify-center rounded-full text-white ring-gray-900/60 ring-offset-1 outline-hidden duration-150 data-checked:ring-2 data-highlighted:scale-110"
        >
          <BaseMenu.RadioItemIndicator>
            <CheckIcon weight="bold" className="size-2.5" />
          </BaseMenu.RadioItemIndicator>
          {swatch.icon && swatch.value !== value && (
            <swatch.icon weight="bold" className="size-2.5" />
          )}
        </BaseMenu.RadioItem>
      ))}
    </span>
  </BaseMenu.RadioGroup>
);

export default MenuSwatches;
