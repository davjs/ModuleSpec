module filegen

This module generates code files from text descriptions using the OpenAI API.

The module should:
1. Accept a text description of what a module should do
2. Convert this description into working code using OpenAI's API
3. Support multiple programming languages (JavaScript, TypeScript, Python, Java, C#)
4. Save the generated code to a file in the specified output directory
5. Extract clean code from API responses, removing markdown formatting if needed
6. Handle API errors gracefully with appropriate error messages

Main function:
generateFileFromDescription(description, language, outputDir, inputFilename)
- description: Text describing what the code should do
- language: Target programming language (e.g., "javascript")
- outputDir: Directory where the generated file should be saved
- inputFilename: Name for the generated file (without extension)

The module should use environment variables for API configuration.