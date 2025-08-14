import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Define log directory
const LOG_DIR = path.join(__dirname, '..', 'logs');

// Create logs directory if it doesn't exist
if (!fs.existsSync(LOG_DIR)) {
  fs.mkdirSync(LOG_DIR, { recursive: true });
}

/**
 * Gets the log file path for a specific module
 */
function getLogFile(moduleName) {
  return path.join(LOG_DIR, `${moduleName}.log`);
}

/**
 * Logs the system and user prompts to a module-specific file
 */
export function logPrompts(systemPrompt, userPrompt, inputFilename = 'unknown') {
  const moduleName = path.basename(inputFilename, path.extname(inputFilename));
  const logFile = getLogFile(moduleName);
  
  // Clear existing log file for this module
  fs.writeFileSync(logFile, '');
  
  const logContent = `=== PROMPT FOR MODULE: ${moduleName} ===
SYSTEM PROMPT:
${systemPrompt}

USER PROMPT:
${userPrompt}

----------------------------------------------
`;

  fs.appendFileSync(logFile, logContent);
  return logFile;
}

/**
 * Logs just the response message content
 */
export function logResponse(response, inputFilename = 'unknown') {
  const moduleName = path.basename(inputFilename, path.extname(inputFilename));
  const logFile = getLogFile(moduleName);
  
  // Extract just the message content
  const messageContent = response.choices[0]?.message?.content || 'No content';
  
  const logContent = `=== RESPONSE FOR MODULE: ${moduleName} ===
${messageContent}

----------------------------------------------
`;

  fs.appendFileSync(logFile, logContent);
  return logFile;
}