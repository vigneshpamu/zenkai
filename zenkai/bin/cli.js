#!/usr/bin/env node

/**
 * Zenkai CLI
 *
 * Usage:
 *   npx zenkai awaken <project-name>  - Create a new project
 *   npx zenkai --help                 - Show help
 *   npx zenkai --version              - Show version
 */

import('./index.js').catch((e) => {
  console.error('Error starting Zenkai CLI:', e)
  process.exit(1)
})
