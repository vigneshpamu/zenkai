/**
 * Zenkai CLI
 *
 * Commands:
 *   awaken <name>  - Create a new Zenkai project
 *   --help         - Show help
 *   --version      - Show version
 */
import prompts from 'prompts';
import kleur from 'kleur';
import fs from 'fs-extra';
import path from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
// CLI version from package.json
const VERSION = '0.1.8';
// Templates available
const TEMPLATES = ['default', 'minimal', 'full'];
// Package managers
const PACKAGE_MANAGERS = ['npm', 'yarn', 'pnpm'];
/**
 * Show help message
 */
function showHelp() {
    console.log(`
${kleur.cyan('Zenkai CLI')} - The code you read is the code that runs

${kleur.bold('Usage:')}
  npx zenkai awaken <project-name>  Create a new project
  npx zenkai --version              Show version
  npx zenkai --help                 Show this help

${kleur.bold('Examples:')}
  npx zenkai awaken my-app
  npx zenkai awaken my-app --template=minimal
  npx zenkai awaken my-app --yes

${kleur.bold('Options:')}
  --yes, -y              Use default options (non-interactive)
  --template <name>      Template to use: default, minimal, full
  --package-manager <pm> Package manager: npm, yarn, pnpm
  --no-install           Skip installing dependencies

${kleur.bold('Templates:')}
  default  Counter example with basic setup
  minimal  Bare minimum, just the essentials
  full     Router + Store + multiple pages
`);
}
/**
 * Show version
 */
function showVersion() {
    console.log(`zenkai v${VERSION}`);
}
/**
 * Parse command line arguments
 */
function parseArgs() {
    const args = process.argv.slice(2);
    const flags = {};
    let command = null;
    let projectName = null;
    for (let i = 0; i < args.length; i++) {
        const arg = args[i];
        if (arg === '--help' || arg === '-h') {
            flags.help = true;
        }
        else if (arg === '--version' || arg === '-v') {
            flags.version = true;
        }
        else if (arg.startsWith('--')) {
            const key = arg.slice(2);
            // Handle --key=value syntax
            if (key.includes('=')) {
                const [flagKey, flagValue] = key.split('=');
                flags[flagKey] = flagValue;
            }
            else {
                const nextArg = args[i + 1];
                if (nextArg && !nextArg.startsWith('--') && !nextArg.startsWith('-')) {
                    flags[key] = nextArg;
                    i++;
                }
                else {
                    flags[key] = true;
                }
            }
        }
        else if (arg.startsWith('-')) {
            flags[arg.slice(1)] = true;
        }
        else if (!command) {
            command = arg;
        }
        else {
            projectName = arg;
        }
    }
    return { command, projectName, flags };
}
/**
 * Main awaken command
 */
async function awaken(projectName, flags) {
    const useDefaults = flags.y || flags.yes;
    console.log();
    console.log(kleur.cyan('╔══════════════════════════════════════╗'));
    console.log(kleur.cyan('║') + kleur.bold('     Zenkai awaken - Rise up!       ') + kleur.cyan('║'));
    console.log(kleur.cyan('║') + '   The code you read is the code    ' + kleur.cyan('║'));
    console.log(kleur.cyan('║') + '          that runs.               ' + kleur.cyan('║'));
    console.log(kleur.cyan('╚══════════════════════════════════════╝'));
    console.log();
    // Get project name
    let name = projectName || flags.name;
    if (!name) {
        const response = await prompts({
            type: 'text',
            name: 'projectName',
            message: 'What is your project named?',
            initial: 'my-zenkai-app',
            validate: (n) => /^[a-z0-9-_]+$/.test(n)
                ? true
                : 'Project name must be lowercase, use hyphens or underscores',
        });
        if (!response.projectName) {
            console.log(kleur.red('Project name is required. Exiting.'));
            process.exit(1);
        }
        name = response.projectName;
    }
    // Use defaults or ask for options
    let options;
    if (useDefaults) {
        options = {
            template: flags.template || 'default',
            packageManager: flags['package-manager'] || 'npm',
            installDeps: !flags['no-install'],
        };
        console.log(kleur.dim('Using default options...'));
    }
    else {
        options = await prompts([
            {
                type: 'select',
                name: 'template',
                message: 'Which template would you like to use?',
                choices: [
                    { title: 'Default - Counter example with basic setup', value: 'default' },
                    { title: 'Minimal - Bare minimum, just the essentials', value: 'minimal' },
                    { title: 'Full - Router + Store + multiple pages', value: 'full' },
                ],
                initial: 0,
            },
            {
                type: 'select',
                name: 'packageManager',
                message: 'Which package manager do you want to use?',
                choices: [
                    { title: 'npm', value: 'npm' },
                    { title: 'yarn', value: 'yarn' },
                    { title: 'pnpm', value: 'pnpm' },
                ],
                initial: 0,
            },
            {
                type: 'confirm',
                name: 'installDeps',
                message: 'Install dependencies?',
                initial: true,
            },
        ]);
    }
    if (!options.template) {
        console.log(kleur.red('Template selection is required. Exiting.'));
        process.exit(1);
    }
    const projectOptions = {
        projectName: name,
        template: options.template,
        packageManager: options.packageManager ?? 'npm',
        installDeps: options.installDeps ?? true,
    };
    await createProject(projectOptions);
}
/**
 * Create the project
 */
async function createProject(options) {
    const { projectName, template, packageManager, installDeps } = options;
    const targetDir = path.resolve(process.cwd(), projectName);
    // Check if directory exists
    if (fs.existsSync(targetDir)) {
        const { overwrite } = await prompts({
            type: 'confirm',
            name: 'overwrite',
            message: `Directory "${projectName}" already exists. Overwrite?`,
            initial: false,
        });
        if (!overwrite) {
            console.log(kleur.red('Exiting.'));
            process.exit(1);
        }
        fs.removeSync(targetDir);
    }
    console.log();
    console.log(kleur.dim('Awakening your project...'));
    // Get template directory
    const templateDir = path.join(__dirname, '..', 'templates', template);
    // Check if template exists
    if (!fs.existsSync(templateDir)) {
        console.log(kleur.red(`Template "${template}" not found.`));
        console.log(kleur.dim('Please ensure zenkai-js is installed correctly.'));
        process.exit(1);
    }
    // Create project directory
    fs.ensureDirSync(targetDir);
    // Copy template files
    try {
        fs.copySync(templateDir, targetDir, {
            filter: (src) => {
                // Only skip node_modules that are INSIDE the template directory
                // Not the node_modules in the npm cache path
                const relativePath = path.relative(templateDir, src);
                return !relativePath.split(path.sep).includes('node_modules');
            },
        });
    }
    catch (error) {
        console.log(kleur.red('Failed to copy template files:'), error);
        process.exit(1);
    }
    // Update package.json with project name
    const packageJsonPath = path.join(targetDir, 'package.json');
    if (fs.existsSync(packageJsonPath)) {
        const packageJson = await fs.readJson(packageJsonPath);
        packageJson.name = projectName;
        await fs.writeJson(packageJsonPath, packageJson, { spaces: 2 });
    }
    // Install dependencies if requested
    if (installDeps) {
        console.log();
        console.log(kleur.dim('Installing dependencies...'));
        const installCmd = packageManager === 'npm'
            ? 'npm install'
            : packageManager === 'yarn'
                ? 'yarn'
                : 'pnpm install';
        try {
            execSync(installCmd, { cwd: targetDir, stdio: 'inherit' });
        }
        catch {
            console.log(kleur.yellow('Note: Dependencies will be installed when zenkai is published to npm.'));
        }
    }
    // Success message
    console.log();
    console.log(kleur.green('✓ Project awakened successfully!'));
    console.log();
    console.log(kleur.bold('Next steps:'));
    console.log();
    console.log(kleur.cyan(`  cd ${projectName}`));
    if (!installDeps) {
        const installCmd = packageManager === 'npm'
            ? 'npm install'
            : packageManager === 'yarn'
                ? 'yarn'
                : 'pnpm install';
        console.log(kleur.cyan(`  ${installCmd}`));
    }
    console.log(kleur.cyan('  npm run dev'));
    console.log();
    console.log(kleur.dim('Your Zenkai journey begins. May your code be clear!'));
    console.log();
}
/**
 * Main CLI function
 */
async function main() {
    const { command, projectName, flags } = parseArgs();
    // Handle help and version
    if (flags.help) {
        showHelp();
        return;
    }
    if (flags.version) {
        showVersion();
        return;
    }
    // Handle commands
    if (command === 'awaken') {
        await awaken(projectName, flags);
    }
    else if (command === 'new' || command === 'create') {
        // Alias for awaken
        await awaken(projectName, flags);
    }
    else if (command && !command.startsWith('-')) {
        // Assume first arg is project name
        await awaken(command, flags);
    }
    else {
        showHelp();
    }
}
// Run CLI
main().catch((error) => {
    console.error(kleur.red('Error:'), error.message);
    process.exit(1);
});
