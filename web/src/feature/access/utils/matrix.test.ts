import assert from 'node:assert/strict';
import { test } from 'node:test';

import { setScope, toggleAction, toggleHidden } from './matrix';

const base = { name: 'x', baseRole: 'AGENT' as const, sections: {} };

test('an action turns a section on with the own scope', () => {
  const next = toggleAction(base, 'contacts', 'view');
  assert.deepEqual(next.sections.contacts, { actions: ['view'], scope: 'own' });
});

test('the last action off drops the section', () => {
  const on = toggleAction(base, 'contacts', 'view');
  assert.equal(
    toggleAction(on, 'contacts', 'view').sections.contacts,
    undefined
  );
});

test('a scope is kept only for a section that is on', () => {
  assert.deepEqual(setScope(base, 'leads', 'team'), base);
  const on = setScope(toggleAction(base, 'leads', 'edit'), 'leads', 'team');
  assert.equal(on.sections.leads?.scope, 'team');
});

test('hidden fields toggle per section', () => {
  const hidden = toggleHidden(base, 'contacts', 'phones');
  assert.deepEqual(hidden.hiddenFields, { contacts: ['phones'] });
  assert.deepEqual(toggleHidden(hidden, 'contacts', 'phones').hiddenFields, {});
});
