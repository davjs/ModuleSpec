// package.json: { "type": "module" }
import 'dotenv/config';
import fs from 'node:fs/promises';
import path from 'node:path';
import OpenAI from 'openai';
import { fileURLToPath } from 'url';
import { logPrompts, logResponse } from './logging.js';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// Get __dirname equivalent in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Add this function to generate language-specific prompt parts
function getLanguagePrompt(language, settings = {}) {
  const languagePrompts = {
    javascript: `
- Use ${settings.moduleSystem === 'esmodules' ? 'ES modules' : 'CommonJS'} syntax
- ${settings.moduleSystem === 'esmodules' ? `Use ${settings.exportStyle === 'named' ? 'named exports (export function or export {})' : 'default exports (export default)'}` : 'Use module.exports'}
- Target ECMAScript version: ${settings.targetEcmaVersion || 2022}
- ${settings.strictMode ? 'Use strict mode' : 'Strict mode not required'}`,
    
    typescript: `
- Use TypeScript's strong typing for parameters and return values
- ${settings.moduleSystem === 'esmodules' ? 'Use ES modules' : 'Use CommonJS'} syntax
- ${settings.moduleSystem === 'esmodules' ? `Use ${settings.exportStyle === 'named' ? 'named exports' : 'default exports'}` : 'Use module.exports'}`,
    
    python: `
- Follow PEP 8 style guidelines
- Use appropriate error handling with try/except
- Create proper function and class documentation`,
    
    // Add more languages as needed
  };
  
  return languagePrompts[language.toLowerCase()] || '';
}

export async function generateFileFromDescription(
  description, 
  language, 
  outputDir = process.cwd(), 
  inputFilename = 'output', 
  codeStyle = {}, 
  model = 'gpt-3.5-turbo'
) {
  const ext = ({ javascript:'js', typescript:'ts', python:'py', java:'java', 'c#':'cs', csharp:'cs' }[language.toLowerCase()] ?? language.toLowerCase());
  const file = path.join(outputDir, `${inputFilename}.${ext}`);

  // Get language-specific instructions
  const languageSpecificPrompt = getLanguagePrompt(language, codeStyle);
  
  // Create the system prompt specifically for JSON response
  const systemPrompt = `You are a skilled ${language} developer. Create a complete implementation based on the description.
  
Your response must be a JSON object with a 'code' field containing the full implementation.
${languageSpecificPrompt}

IMPORTANT: 
- Implement all functionality fully. No placeholders or stub methods.
- Do not include markdown formatting or code blocks within the code string.
- Ensure the JSON is properly formatted with the code field containing the complete implementation.`;

  // Format code style as YAML-like string for the prompt
  const styleStr = Object.entries(codeStyle)
    .map(([key, value]) => `  ${key}: ${JSON.stringify(value)}`)
    .join('\n');
  
  // Get dependencies from code style if available
  let dependenciesStr = '';
  if (codeStyle.dependencies && Array.isArray(codeStyle.dependencies)) {
    dependenciesStr = `\nEXACT names of available external dependencies:
  - ${codeStyle.dependencies.join('\n  - ')}`;
  }
  
  const userPrompt = `Generate ${language} code for the following specification:

${description}
${dependenciesStr}

IMPORTANT: No other external dependencies are allowed, even with similar names.`;

  // Log prompts before sending to OpenAI
  logPrompts(systemPrompt, userPrompt, inputFilename);
  
  // Request JSON response format
  const response = await openai.chat.completions.create({
    model: model,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt }
    ],
    response_format: { type: "json_object" }
  });

  // Log the complete raw response
  logResponse(response, inputFilename);

  // Extract code from the JSON response
  try {
    const content = response.choices[0]?.message?.content || '{}';
    const jsonResponse = JSON.parse(content);
    
    if (jsonResponse.code) {
      console.log(`Writing ${jsonResponse.code.length} characters to ${file}`);
      await fs.writeFile(file, jsonResponse.code);
    } else {
      console.error('JSON response missing code field:', content);
      await fs.writeFile(file, content); // Fallback to the raw content
    }
  } catch (error) {
    console.error('Error parsing JSON response:', error);
    const content = response.choices[0]?.message?.content || '';
    await fs.writeFile(file, content);
  }
  
  return file;
}
