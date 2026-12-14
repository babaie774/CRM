'use client';

import { SearchSelect } from '@/shared/components/base/SearchSelect';

import { EXT_TEXT as TEXT } from '../constants/ext-text';
import { useContactPicker } from '../hooks/useContactPicker';

/** Contact search that writes the picked id into a hidden input. */
export function ContactPicker({
  name,
  label,
  id,
  idLabel,
}: {
  name: string;
  label: string;
  id: string | null;
  idLabel: string | null;
}) {
  const picker = useContactPicker(id, idLabel);
  return (
    <>
      <SearchSelect
        label={label}
        options={picker.options}
        selected={picker.selected}
        emptyText={TEXT.CONTACT_SEARCH}
        onSearch={picker.setSearch}
        onSelect={picker.setSelected}
      />
      <input type="hidden" name={name} value={picker.selected?.value ?? ''} />
    </>
  );
}
