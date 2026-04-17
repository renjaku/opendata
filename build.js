const YAML = require('yaml');
const fs = require('node:fs').promises;
const path = require('node:path');
const { glob } = require('glob');

const SRC_DIR = 'public';
const DIST_DIR = 'dist';

async function cleanDist() {
  await fs.rm(DIST_DIR, { recursive: true, force: true });
}

async function writeJSONFromYAML() {
  const targets = [`${SRC_DIR}/**/*.yaml`, `${SRC_DIR}/**/*.yml`];
  const files = (await glob(targets)).sort();

  for (const file of files) {
    try {
      const relative = path.relative(SRC_DIR, file);
      const outputPath = path.format({
        ...path.parse(path.join(DIST_DIR, relative)),
        base: undefined,
        ext: '.json'
      });

      await fs.mkdir(path.dirname(outputPath), { recursive: true });

      const yaml = await fs.readFile(file, 'utf8');
      const json = JSON.stringify(YAML.parse(yaml));
      await fs.writeFile(outputPath, json);
    } catch (error) {
      throw new Error(`Failed to convert YAML: ${file}`, { cause: error });
    }
  }
}

async function build({ clean = false } = {}) {
  if (clean) {
    await cleanDist();
  }

  await writeJSONFromYAML();
}

async function main() {
  const args = process.argv.slice(2);
  const clean = args.includes('--clean');

  if (args.some(arg => arg !== '--clean')) {
    throw new Error(`Unknown option: ${args.find(arg => arg !== '--clean')}`);
  }

  await build({ clean });
}

main().catch(error => {
  console.error(error);
  process.exit(1);
});
