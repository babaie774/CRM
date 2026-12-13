#!/bin/bash

# Repository Separation Check Script
# This script checks for violations of the Repository Separation rule
# RED LINE: @InjectRepository and createQueryBuilder should NOT be in use-case layer
# See: docs/REPOSITORY_SEPARATION_GUIDE.md

set -e

echo "🔍 Checking Repository Separation Compliance..."
echo "================================================"
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Count violations
violations=0

# Build find-style path: each USE_CASE_DIR may expand to multiple
# We use find for reliability across different src/module/use-case/...
FIND_DIRS=$(find src -type d \( \
  -path "*/use-case/service" -o \
  -path "*/use-case/strategy" -o \
  -path "*/use-case/command" \
  \) 2>/dev/null | tr '\n' ' ')

echo "📋 1. @InjectRepository in use-case layer ..."
echo ""

if [ -n "$FIND_DIRS" ]; then
  inject_repo_files=$(find $FIND_DIRS -name "*.ts" -exec grep -l "@InjectRepository" {} \; 2>/dev/null || true)
  inject_repo_count=$(echo "$inject_repo_files" | grep -c . 2>/dev/null) || inject_repo_count=0
  if [ "${inject_repo_count:-0}" -gt 0 ]; then
    echo -e "${RED}❌ Found @InjectRepository in use-case layer:${NC}"
    echo "$inject_repo_files" | while read -r f; do
      [ -n "$f" ] && grep -n "@InjectRepository" "$f" 2>/dev/null | head -5
    done | head -40
    violations=$((violations + inject_repo_count))
    echo ""
  fi
fi

echo "📋 2. createQueryBuilder in use-case layer ..."
echo ""

if [ -n "$FIND_DIRS" ]; then
  qb_files=$(find $FIND_DIRS -name "*.ts" -exec grep -l "createQueryBuilder" {} \; 2>/dev/null || true)
  qb_count=$(echo "$qb_files" | grep -c . 2>/dev/null) || qb_count=0
  if [ "${qb_count:-0}" -gt 0 ]; then
    echo -e "${YELLOW}⚠️  Found createQueryBuilder in use-case layer (move query logic to repository):${NC}"
    echo "$qb_files" | while read -r f; do
      [ -n "$f" ] && echo "  $f" && grep -n "createQueryBuilder" "$f" 2>/dev/null | head -3
    done | head -50
    violations=$((violations + qb_count))
    echo ""
  fi
fi

echo "📋 3. EntityManager in use-case services (allowed only inside transaction callbacks) ..."
echo ""

entitymgr_files=$(find src -type f -name "*.ts" -path "*/use-case/service/*" 2>/dev/null | xargs grep -l "EntityManager" 2>/dev/null | grep -v -E "transaction|Transaction|TransactionRunner|transaction-runner" || true)
entitymgr_count=$(echo "$entitymgr_files" | grep -c . 2>/dev/null) || entitymgr_count=0
if [ "${entitymgr_count:-0}" -gt 0 ]; then
  echo -e "${YELLOW}⚠️  EntityManager in use-case services (ensure only used in transaction callbacks):${NC}"
  echo "$entitymgr_files" | head -10
  echo ""
fi

echo ""
echo "================================================"
echo "📊 Summary"
echo "================================================"

if [ "$violations" -eq 0 ]; then
  echo -e "${GREEN}✅ No @InjectRepository or createQueryBuilder in use-case layer.${NC}"
  exit 0
else
  echo -e "${RED}❌ Total violations: $violations${NC}"
  echo ""
  echo "📖 Please read: docs/REPOSITORY_SEPARATION_GUIDE.md"
  echo ""
  echo "Quick fix:"
  echo "  1. Define IEntityRepository in domain/interface/ (or use-case/interface)"
  echo "  2. Implement in infra/repository/ and register: provide: TOKEN, useClass: Impl"
  echo "  3. In use-case: @Inject(TOKEN) with IEntityRepository; move createQueryBuilder logic to repository"
  exit 1
fi
