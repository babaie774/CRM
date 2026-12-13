#!/usr/bin/env sh

# Pre-add validation script
# Run this script before `git add .` to check all pre-commit validations
# Usage: ./scripts/pre-add-check.sh

set -e  # Exit on any error

echo "🔍 Running pre-add checks..."
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print success
print_success() {
  echo -e "${GREEN}✅ $1${NC}"
}

# Function to print error
print_error() {
  echo -e "${RED}❌ $1${NC}"
}

# Function to print warning
print_warning() {
  echo -e "${YELLOW}⚠️  $1${NC}"
}

# 1. Format check (Prettier)
echo "1️⃣  Checking code formatting..."
if npm run format:check; then
  print_success "Code formatting is correct"
else
  print_error "Code formatting issues found. Run 'npm run format' to fix."
  exit 1
fi
echo ""

# 2. Linting
echo "2️⃣  Running ESLint..."
if npm run lint:ci; then
  print_success "Linting passed"
else
  print_error "Linting failed. Run 'npm run lint' to fix."
  exit 1
fi
echo ""

# 3. Type checking
echo "3️⃣  Running TypeScript type check..."
if npm run typecheck; then
  print_success "Type checking passed"
else
  print_error "Type checking failed. Fix TypeScript errors."
  exit 1
fi
echo ""

# 4. Build check
echo "4️⃣  Building project..."
if npm run build; then
  print_success "Build successful"
else
  print_error "Build failed. Fix compilation errors."
  exit 1
fi
echo ""

# 5. TODO validation (non-blocking)
echo "5️⃣  Validating TODOs..."
if npm run validate:todos 2>/dev/null; then
  print_success "TODO validation passed"
else
  print_warning "TODO validation failed (non-blocking)"
fi
echo ""

# 6. Security audit (non-blocking)
echo "6️⃣  Running security audit..."
if npm run security:audit 2>/dev/null; then
  print_success "Security audit passed"
else
  print_warning "Security audit failed (may be due to network issues). Run 'npm audit' manually."
fi
echo ""

# All checks passed
echo ""
echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${GREEN}✅ All pre-add checks passed!${NC}"
echo -e "${GREEN}You can now run: git add .${NC}"
echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""

