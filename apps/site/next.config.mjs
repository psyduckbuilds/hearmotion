import { fileURLToPath } from 'node:url';

export default {
  output: 'export', // plain files in out/, for any static host
  trailingSlash: true,
  basePath: process.env.BASE_PATH || '', // '/hearmotion' when served from a project page
  turbopack: { root: fileURLToPath(new URL('../..', import.meta.url)) }, // the workspace root, where packages/ is
};
