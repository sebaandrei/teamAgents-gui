#!/bin/bash

# build.sh - Build both backend and frontend for production
# Usage: ./scripts/build.sh

set -e  # Exit on error

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${BLUE}=====================================${NC}"
echo -e "${BLUE}TeamAgents GUI - Production Build${NC}"
echo -e "${BLUE}=====================================${NC}"
echo ""

# Get project root directory
PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$PROJECT_ROOT"

# Check if node_modules exists
if [ ! -d "node_modules" ] || [ ! -d "server/node_modules" ] || [ ! -d "web/node_modules" ]; then
    echo -e "${YELLOW}Warning: Dependencies not installed${NC}"
    echo "Running installation first..."
    echo ""
    ./scripts/install.sh
fi

echo -e "${BLUE}[1/2]${NC} Building backend..."
cd "$PROJECT_ROOT/server"
if ! pnpm build; then
    echo -e "${RED}Backend build failed${NC}"
    exit 1
fi
echo -e "${GREEN}✓${NC} Backend built successfully"

echo ""
echo -e "${BLUE}[2/2]${NC} Building frontend..."
cd "$PROJECT_ROOT/web"
if ! pnpm build; then
    echo -e "${RED}Frontend build failed${NC}"
    exit 1
fi
echo -e "${GREEN}✓${NC} Frontend built successfully"

cd "$PROJECT_ROOT"

echo ""
echo -e "${GREEN}=====================================${NC}"
echo -e "${GREEN}Build complete! 🎉${NC}"
echo -e "${GREEN}=====================================${NC}"
echo ""
echo "Output locations:"
echo "  Backend:  ${BLUE}server/dist/${NC}"
echo "  Frontend: ${BLUE}web/dist/${NC}"
echo ""
echo "To start production server:"
echo "  ${BLUE}./scripts/start.sh${NC}"
echo ""
