import Button, { buttonVariants } from "../../../ui/Button";

type Props = {
  label: string;
  /** Left out when the section can't be reset. */
  onReset?: () => void;
};

/** A section's name, with a button to reset it. */
const SectionHeading = ({ label, onReset }: Props) => (
  <div className="mb-1 flex items-center justify-between gap-2 px-3">
    <h2 className="text-sm font-semibold tracking-wide text-gray-500 uppercase">
      {label}
    </h2>
    {onReset && (
      <Button
        label="Reset"
        variant={buttonVariants.inline}
        className="text-sm"
        onClick={onReset}
      />
    )}
  </div>
);

export default SectionHeading;
