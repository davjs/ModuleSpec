Module SoftwareSpecParser

Parses a SoftwareSpec file

The softwarespec is a yaml file defining a softwareproject.

public methods:
- readSoftwareSpec()
  Should read the software.softspec YAML file from the project root.

private methods:
- parseJavascriptConventions()


The high level Schema for the softwarespec file should be:
language: javascript/c#/c++ etc...
conventions:
  languageSpecificSetting1: ...
  languageSpecificSetting2: ...
dependencies:
  dependency1
  dependency2

Where languagesettings should be different depending on the conventions.

For javascript they should be:
  moduleSystem: esmodules | commonjs
  exportStyle: named | default
  targetEcmaVersion: year
  strictMode: true | false

Use the "yaml" npm packge, not js-yaml.
