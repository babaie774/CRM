#!/bin/sh
# Expand -> contract gate (.cursorrules 18.4).
#
# Migrations run before the new code is rolled out, so the old code is still
# serving while the schema changes. A migration that drops a column or table
# must ship one release after the code stopped using it.
#
# Fails when, compared to the released branch, a new migration drops a column
# or table AND an entity lost lines in the same range of commits.
#
# A drop is allowed next to entity changes only when its migration names the
# commit that stopped using the schema, and that commit is already released:
#   // contract-after: <commit sha>
#
# Usage: scripts/check-migration-contract.sh [base ref] [head ref]
#   base ref  released code (default: $MIGRATION_CONTRACT_BASE, origin/main)
#   head ref  commit to check (default: the working tree)
# Needs only git and POSIX sh, so it also runs on a CI runner without Node.

BASE_REF="${1:-${MIGRATION_CONTRACT_BASE:-origin/main}}"
HEAD_REF="${2:-}"
ZERO_SHA='0000000000000000000000000000000000000000'
DROP_PATTERN='DROP[[:space:]]+(COLUMN|TABLE)|dropColumns?[[:space:]]*\(|dropTable[[:space:]]*\('

if [ "$BASE_REF" = "$ZERO_SHA" ]; then
  echo "migration contract check: no earlier commit on this branch, skipped"
  exit 0
fi

if ! git rev-parse --verify --quiet "$BASE_REF^{commit}" >/dev/null; then
  if [ -n "$CI" ]; then
    echo "migration contract check: base ref '$BASE_REF' not found" >&2
    exit 1
  fi
  echo "migration contract check: base ref '$BASE_REF' not found, skipped"
  exit 0
fi

BASE=$(git merge-base "$BASE_REF" "${HEAD_REF:-HEAD}") || exit 1

# Prints a migration file as it is at the head ref (or in the working tree).
read_file() {
  if [ -n "$HEAD_REF" ]; then
    git show "$HEAD_REF:./$1"
  else
    cat "$1"
  fi
}

# Only up() matters: lines from down() on and comment lines are left out.
drops_schema() {
  read_file "$1" |
    sed '/async down[[:space:]]*(/,$d' |
    grep -Ev '^[[:space:]]*(//|/\*|\*)' |
    grep -Eiq "$DROP_PATTERN"
}

is_released_contract() {
  sha=$(read_file "$1" |
    sed -n 's/.*contract-after:[[:space:]]*\([0-9a-f]\{7,40\}\).*/\1/p' |
    head -n 1)
  [ -n "$sha" ] && git merge-base --is-ancestor "$sha" "$BASE_REF" 2>/dev/null
}

# shellcheck disable=SC2086
NEW_MIGRATIONS=$(git diff --relative --name-only --diff-filter=A "$BASE" $HEAD_REF -- migrations/)

# shellcheck disable=SC2086
REDUCED_ENTITIES=$(git diff --relative --numstat "$BASE" $HEAD_REF -- \
  ':(glob)src/**/domain/entity/**/*.ts' |
  awk '$2 != "0" && $3 !~ /(\.spec\.ts|\/index\.ts)$/ { print $3 }')

BLOCKED=''
for migration in $NEW_MIGRATIONS; do
  case "$migration" in
    *.ts) ;;
    *) continue ;;
  esac
  if drops_schema "$migration" && ! is_released_contract "$migration"; then
    BLOCKED="$BLOCKED $migration"
  fi
done

if [ -z "$BLOCKED" ] || [ -z "$REDUCED_ENTITIES" ]; then
  echo "migration contract check: OK"
  exit 0
fi

{
  echo "migration contract check: FAILED (.cursorrules 18.4, expand -> contract)"
  echo
  echo "These new migrations drop a column or table:"
  for migration in $BLOCKED; do echo "  $migration"; done
  echo
  echo "and these entities lost lines since $BASE_REF:"
  for entity in $REDUCED_ENTITIES; do echo "  $entity"; done
  echo
  echo "The migration runs before the rollout, so the released code would"
  echo "still read what it drops. Release the code change first and ship the"
  echo "drop in the next release. When the code change is already released,"
  echo "add '// contract-after: <sha of that commit>' to the migration."
} >&2
exit 1
