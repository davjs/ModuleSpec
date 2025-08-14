# ModuleSpec
Technical Natural language for defining software modules intended to be generated and maintained by AI.

## Usage

Generate code from .mspec files located in the project root (default) or a custom root directory.

- Default (looks for software.softspec and all .mspec files in the repo root):

```powershell
npm run generate
```

- Specify a custom root directory containing `software.softspec` and one or more `.mspec` files:

```powershell
npm run generate -- --root .\examples\modulespec
```

Flags:

- `--root <path>`: Root folder where `software.softspec` and `*.mspec` files are read, and where the `output/` folder will be created.
- `--slow`: Use a slower, more capable model.
