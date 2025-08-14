// Check for software.softspec in root
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { generateFileFromDescription } from './filegen.js';
import { readSoftwareSpec } from './softwareSpec.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Parse command line arguments
const args = process.argv.slice(2);
const useSlowModel = args.includes('--slow');

// Support --root <path> to specify where to look for software.softspec and *.mspec files
let rootArgIndex = args.indexOf('--root');
let providedRoot = null;
if (rootArgIndex !== -1) {
  providedRoot = args[rootArgIndex + 1];
  if (!providedRoot || providedRoot.startsWith('--')) {
    console.error('Error: --root requires a path argument');
    process.exit(1);
  }
}

const model = useSlowModel ? 'gpt-5-chat-latest' : 'gpt-3.5-turbo-1106';

console.log(`Using model: ${model}${useSlowModel ? ' (slow but more accurate)' : ' (fast)'}`);

// Determine root directory to search
const defaultRootDir = path.join(__dirname, '..');
const rootDir = providedRoot ? path.resolve(providedRoot) : defaultRootDir;

// Read configuration from software.softspec using resolved root
if (!fs.existsSync(rootDir)) {
  console.error(`Error: The specified root directory does not exist: ${rootDir}`);
  process.exit(1);
}

console.log(`Using root directory: ${rootDir}`);

const { language, settings, dependencies, rawConfig } = readSoftwareSpec(rootDir);

console.log(`Using language: ${language}, module system: ${settings.moduleSystem}`);
if (dependencies.length > 0) {
  console.log(`Available dependencies: ${dependencies.join(', ')}`);
}

// Find all files in root ending with mspec
const outputDir = path.join(rootDir, 'output');

// Create output directory if it doesn't exist
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir);
}

const mspecFiles = fs.readdirSync(rootDir)
  .filter(file => file.endsWith('.mspec'))
  .map(file => path.join(rootDir, file));

// Loop over them
mspecFiles.forEach(file => {
  console.log(`Processing: ${file}`);
  const fileContents = fs.readFileSync(file, 'utf-8');
  const baseFilename = path.basename(file, '.mspec');
  
  // When calling generateFileFromDescription
  generateFileFromDescription(
    fileContents, 
    language, 
    outputDir, 
    baseFilename, 
    settings,
    model
  );
});

// Generate package.json in output directory
function generatePackageJson() {
  const packageJson = {
    "name": "mspec-generated-project",
    "version": "1.0.0",
    "description": "Generated from mspec files",
    "type": settings.moduleSystem === 'esmodules' ? "module" : "commonjs",
    "scripts": {
      "start": "node main.js"
    },
    "dependencies": {}
  };
  
  // Add any additional dependencies from config
  if (dependencies.length > 0) {
    dependencies.forEach(dep => {
      packageJson.dependencies[dep] = "latest";
    });
  }
  
  fs.writeFileSync(
    path.join(outputDir, 'package.json'), 
    JSON.stringify(packageJson, null, 2)
  );
  
  console.log('Generated package.json in output directory');
}

// Generate package.json
generatePackageJson();