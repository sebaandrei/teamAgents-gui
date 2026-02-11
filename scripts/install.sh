#!/bin/bash

# install.sh - Install all dependencies for TeamAgents GUI
# Usage: ./scripts/install.sh

set -e  # Exit on error

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${BLUE}=====================================${NC}"
echo -e "${BLUE}TeamAgents GUI - Installation${NC}"
echo -e "${BLUE}=====================================${NC}"
echo ""

# Check for pnpm
if ! command -v pnpm &> /dev/null; then
    echo -e "${RED}Error: pnpm is not installed${NC}"
    echo "Please install pnpm first:"
    echo "  npm install -g pnpm"
    echo "  or"
    echo "  brew install pnpm"
    exit 1
fi

echo -e "${GREEN}✓${NC} pnpm is installed: $(pnpm --version)"
echo ""

# Check Node.js version
NODE_VERSION=$(node --version | cut -d'v' -f2)
REQUIRED_VERSION="18.0.0"

if ! command -v node &> /dev/null; then
    echo -e "${RED}Error: Node.js is not installed${NC}"
    echo "Please install Node.js 18 or higher"
    exit 1
fi

echo -e "${GREEN}✓${NC} Node.js is installed: v$NODE_VERSION"
echo ""

# Get project root directory
PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$PROJECT_ROOT"

echo -e "${BLUE}Installing dependencies...${NC}"
echo ""

# Install root dependencies
echo -e "${BLUE}[1/4]${NC} Installing root dependencies..."
pnpm install --frozen-lockfile || pnpm install

# Install server dependencies
echo ""
echo -e "${BLUE}[2/4]${NC} Installing server dependencies..."
cd "$PROJECT_ROOT/server"
pnpm install

# Install web dependencies
echo ""
echo -e "${BLUE}[3/4]${NC} Installing web dependencies..."
cd "$PROJECT_ROOT/web"
pnpm install

# Install shared dependencies (if any)
echo ""
echo -e "${BLUE}[4/4]${NC} Installing shared dependencies..."
cd "$PROJECT_ROOT/shared"
if [ -f "package.json" ]; then
    pnpm install
else
    echo "No package.json found in shared/ (skipping)"
fi

cd "$PROJECT_ROOT"

echo ""
echo -e "${GREEN}=====================================${NC}"
echo -e "${GREEN}Installation complete! 🎉${NC}"
echo -e "${GREEN}=====================================${NC}"
echo ""
echo "Next steps:"
echo "  1. Start development server: ${BLUE}./scripts/dev.sh${NC}"
echo "  2. Build for production: ${BLUE}./scripts/build.sh${NC}"
echo ""
