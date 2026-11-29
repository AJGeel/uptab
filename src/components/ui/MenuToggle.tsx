import { ContextMenu as BaseMenu } from "@base-ui/react/context-menu";

import { Option } from "./ContextMenu";

/** A few short choices, side by side on one line, after its label. */
const MenuToggle = <T,>({
  label,
  value,
  options,
  onValueChange,
}: {
  label: string;
  value: T;
  options: Option<T>[];
  onValueChange: (value: T) => void;
}) => (
  <BaseMenu.RadioGroup
    value={value}
    onValueChange={onValueChange}
    className="flex items-center justify-between gap-4 px-3 py-2 text-sm"
  >
    {label}
    <span className="flex rounded-lg bg-black/5 p-0.5">
      {options.map((option) => (
        <BaseMenu.RadioItem
          key={String(option.value)}
          value={option.value}
          className="cursor-pointer rounded-md px-2.5 py-1 text-xs outline-hidden select-none data-checked:bg-surface data-checked:font-medium data-checked:shadow-xs data-highlighted:text-sky-800 dark:data-highlighted:text-sky-300"
        >
          {option.label}
        </BaseMenu.RadioItem>
      ))}
    </span>
  </BaseMenu.RadioGroup>
);

export default MenuToggle;
