const YAML = require('yaml');
const fs = require('node:fs').promises;
const path = require('node:path');
const { glob } = require('glob');

const SRC_DIR = 'public';
const DIST_DIR = 'dist';

function addTimezone(obj, tz = '+09:00') {
  const suffix = 'T00:00:00.000' + tz;

  if (typeof obj === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(obj)) {
    return obj + suffix;
  }

  if (Array.isArray(obj)) {
    return obj.map(item => addTimezone(item, tz));
  }

  if (typeof obj === 'object' && obj !== null) {
    return Object.fromEntries(
      Object.entries(obj).map(([key, value]) => [key, addTimezone(value, tz)])
    );
  }

  return obj;
}

async function writeJSONFromYAML() {
  const targets = [`${SRC_DIR}/**/*.yaml`, `${SRC_DIR}/**/*.yml`];
  const files = (await glob(targets)).sort();

  for (const file of files) {
    const relative = path.relative(SRC_DIR, file);
    const outputPath = path.format({
      ...path.parse(path.join(DIST_DIR, relative)),
      base: undefined,
      ext: '.json'
    });

    await fs.mkdir(path.dirname(outputPath), { recursive: true });

    const yaml = await fs.readFile(file, 'utf8');
    const json = JSON.stringify(addTimezone(YAML.parse(yaml)));
    await fs.writeFile(outputPath, json);
  }
}

async function main() {
  await writeJSONFromYAML();
}

main().catch(error => {
  console.error(error);
  process.exit(1);
});
