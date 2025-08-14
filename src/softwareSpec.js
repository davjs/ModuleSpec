import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import yaml from 'js-yaml';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Get default settings to use if not specified in software.softspec
 */
function getDefaultSettings() {
  return {
    moduleSystem: 'esmodules',
    targetEcmaVersion: 2022,
    strictMode: true,
    exportStyle: 'named'
  };
}

/**
 * Read and parse the software.softspec file
 * @returns {Object} Configuration object with language and settings
 */
export function readSoftwareSpec(rootDir) {
  // Allow callers to specify a root directory to look for software.softspec
  const resolvedRoot = rootDir ? path.resolve(rootDir) : path.join(__dirname, '..');
  const softspecPath = path.join(resolvedRoot, 'software.softspec');
  
  if (!fs.existsSync(softspecPath)) {
  console.error(`Error: software.softspec file not found at ${softspecPath}`);
    console.error('This file is required to determine language settings.');
    process.exit(1);
  }
  
  try {
    const content = fs.readFileSync(softspecPath, 'utf-8');
    const config = yaml.load(content);
    
    if (!config) {
      console.error('Error: software.softspec file is empty or invalid');
      process.exit(1);
    }
    
    // Extract language and apply defaults
    const language = config.language || 'en';
    const settings = {
      ...getDefaultSettings(),
      ...config.settings
    };
    
    // Ensure dependencies are included in settings
    if (config.dependencies) {
      settings.dependencies = config.dependencies;
    }
    
    // Return the complete config
    return {
      language,
      settings,
      dependencies: config.dependencies || [],
      rawConfig: config
    };
  } catch (error) {
    console.error('Error parsing software.softspec:', error.message);
    process.exit(1);
  }
}