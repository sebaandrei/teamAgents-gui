#!/bin/bash

# dev.sh - Start development servers for both backend and frontend
# Usage: ./scripts/dev.sh

set -e  # Exit on error

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${BLUE}=====================================${NC}"
echo -e "${BLUE}TeamAgents GUI - Development Mode${NC}"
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

# Check if concurrently is installed
if ! pnpm list concurrently --depth=0 &> /dev/null; then
    echo -e "${YELLOW}Installing concurrently...${NC}"
    pnpm add -D concurrently
fi

echo -e "${GREEN}Starting development servers...${NC}"
echo ""
echo -e "Backend:  ${BLUE}http://localhost:3000${NC}"
echo -e "Frontend: ${BLUE}http://localhost:5173${NC}"
echo ""
echo -e "${YELLOW}Press Ctrl+C to stop all servers${NC}"
echo ""
echo -e "${BLUE}=====================================${NC}"
echo ""

# Start both servers concurrently
pnpm exec concurrently \
  --names "BACKEND,FRONTEND" \
  --prefix-colors "cyan,magenta" \
  --kill-others \
  --kill-others-on-fail \
  "cd server && pnpm dev" \
  "cd web && pnpm dev"
