#!/bin/bash

# start.sh - Start the application in production mode
# Usage: ./scripts/start.sh

set -e  # Exit on error

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${BLUE}=====================================${NC}"
echo -e "${BLUE}TeamAgents GUI - Production Mode${NC}"
echo -e "${BLUE}=====================================${NC}"
echo ""

# Get project root directory
PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$PROJECT_ROOT"

# Check if build exists
if [ ! -d "server/dist" ]; then
    echo -e "${RED}Error: Backend build not found${NC}"
    echo "Please run: ${BLUE}./scripts/build.sh${NC}"
    exit 1
fi

if [ ! -d "web/dist" ]; then
    echo -e "${RED}Error: Frontend build not found${NC}"
    echo "Please run: ${BLUE}./scripts/build.sh${NC}"
    exit 1
fi

echo -e "${GREEN}Starting production server...${NC}"
echo ""
echo -e "Application: ${BLUE}http://localhost:3000${NC}"
echo ""
echo -e "${YELLOW}Press Ctrl+C to stop the server${NC}"
echo ""
echo -e "${BLUE}=====================================${NC}"
echo ""

# Start the production server
cd "$PROJECT_ROOT/server"
NODE_ENV=production pnpm start
