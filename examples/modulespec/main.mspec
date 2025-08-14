module main

dependencies:
  - name: filegen
    path: "./filegen.js"
    purpose: "Code generation from descriptions"
    function: generateFileFromDescription
    parameters: [description, language, outputDirectory, filename]
  - name: softwareSpec
    path: "./softwareSpec.js"
    purpose: "Reading and parsing software.softspec configuration"
    function: readSoftwareSpec
    parameters: []

This module serves as the entry point for a code generation tool that transforms .mspec module specifications into actual code files.

It should have a main function that is invoked immediately.

Required methods:
- findSpecFiles(): Should return an array of .mspec file paths in the project root
- generateCodeFromSpecs(): Main method that processes all spec files

The module should:
1. Use the softwareSpec module to read configuration from software.softspec
2. Extract language and settings from the configuration
3. Find all files with .mspec extension in the project root directory
4. Create an output directory if it doesn't exist
5. For each .mspec file:
   - Read its contents
   - Extract the base filename (without extension)
   - Call the generateFileFromDescription function to create code files
   - Pass the appropriate language settings from the software.softspec
6. Generate a package.json file in the output directory with dependencies from software.softspec, using "latest" version