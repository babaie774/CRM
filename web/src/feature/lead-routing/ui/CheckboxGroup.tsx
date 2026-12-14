import type { SelectOption } from '@/shared/components/base/Field';

interface CheckboxGroupProps {
  label: string;
  hint?: string;
  options: SelectOption[];
  selected: string[];
  onChange: (selected: string[]) => void;
}

/** Pick many from a short list (rule experts, rule campaigns). */
export function CheckboxGroup(props: CheckboxGroupProps) {
  const toggle = (value: string, isOn: boolean) =>
    props.onChange(
      isOn
        ? [...props.selected, value]
        : props.selected.filter(item => item !== value)
    );

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="text-sm font-bold">{props.label}</legend>
      {props.hint ? <p className="text-xs text-muted">{props.hint}</p> : null}
      <div className="flex flex-wrap gap-x-4 gap-y-2">
        {props.options.map(option => (
          <label
            key={option.value}
            className="flex min-h-6 items-center gap-2 text-sm"
          >
            <input
              type="checkbox"
              checked={props.selected.includes(option.value)}
              onChange={event => toggle(option.value, event.target.checked)}
              className="size-6 focus-visible:outline-2 focus-visible:outline-accent"
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
