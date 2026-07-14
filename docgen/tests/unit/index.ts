// Entry point for the docgen unit tests.
// Importing each test file registers its `node:test` cases, which the built-in
// test runner executes automatically and reports on process exit (non-zero exit
// code on failure). Run with: `pnpm run test:unit`.
import './getBase.test';
import './utils.test';
import './generate_device.test';
import './device_page_notes.test';
import './device_page_options.test';
import './device_page_exposes.test';
