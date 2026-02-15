/**
 * Zenkai App Entry Point
 */

import { render } from '@zen/zenkai/dom'
import { App } from './App'

// Mount the app to the DOM
render(App, document.getElementById('app')!)
