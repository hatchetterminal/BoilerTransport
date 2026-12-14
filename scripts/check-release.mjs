import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadEnv } from 'vite';
import { DEFAULT_SUPPORT_EMAIL } from '../src/lib/contact.js';
import {
  DEFAULT_DATA_SOURCE_NAME,
  DEFAULT_DATA_SOURCE_URL,
  DEFAULT_MAP_STYLE_URL,
} from '../src/lib/public-config.js';
import { snapshotAgeDays, RELEASE_DATA_MAX_AGE_DAYS } from '../src/lib/data-freshness.js';
import { validateProductionEnvironment } from './release-validation.mjs';
import parking from '../src/data/purdueParkingSource.js';
import events from '../src/data/purdueEventsSource.js';
import { parkingRulesVerifiedOn } from '../src/data/purdueEventsData.js';
import { transitMetadata } from '../src/data/campusTransitData.js';

const root = process.cwd();
const env = loadEnv('production', root, '');
env.VITE_SUPPORT_EMAIL = env.VITE_SUPPORT_EMAIL?.trim() || DEFAULT_SUPPORT_EMAIL;
env.VITE_DATA_SOURCE_NAME = env.VITE_DATA_SOURCE_NAME?.trim() || DEFAULT_DATA_SOURCE_NAME;
env.VITE_DATA_SOURCE_URL = env.VITE_DATA_SOURCE_URL?.trim() || DEFAULT_DATA_SOURCE_URL;
env.VITE_MAP_STYLE_URL = env.VITE_MAP_STYLE_URL?.trim() || DEFAULT_MAP_STYLE_URL;
const blockers = validateProductionEnvironment(env);
const warnings = [];
const read = (path) =>
  existsSync(resolve(root, path)) ? readFileSync(resolve(root, path), 'utf8') : '';
if (!existsSync(resolve(root, '.env.production')))
  blockers.push('Create .env.production from .env.production.example.');

const project = read('ios/App/App.xcodeproj/project.pbxproj');
if (!project) blockers.push('The native iOS Xcode project is missing.');
if ((project.match(/DEVELOPMENT_TEAM = [A-Z0-9]{10};/g) || []).length < 2)
  blockers.push('Select the Apple Developer Team for both Debug and Release in Xcode.');
if (/PRODUCT_BUNDLE_IDENTIFIER = com\.boilertransport\.app;/.test(project))
  warnings.push(
    'Confirm com.boilertransport.app as the permanent Bundle ID before creating the App Store record.',
  );
const appVersion = JSON.parse(read('package.json')).version;
const versions = [...project.matchAll(/MARKETING_VERSION = ([\d.]+);/g)].map((item) => item[1]);
if (
  versions.length < 2 ||
  versions.some((version) => version !== appVersion) ||
  (env.VITE_APP_VERSION && env.VITE_APP_VERSION !== appVersion)
)
  blockers.push('App, package, and native marketing versions must agree.');
const config = read('capacitor.config.ts');
const nativeConfig = read('ios/App/App/capacitor.config.json');
if (/server\s*:|"server"\s*:/.test(config + nativeConfig))
  blockers.push('Remove development server configuration before release.');
for (const [label, date] of [
  ['Parking inventory', parking.retrieved_on],
  ['Event schedules', events.verified_on],
  ['Event parking guidance', parkingRulesVerifiedOn],
  ['Transit reference', transitMetadata.verified_on],
]) {
  const age = snapshotAgeDays(date);
  if (age < 0 || age > RELEASE_DATA_MAX_AGE_DAYS)
    blockers.push(
      `${label} was last checked ${date || 'unknown'}; revalidate within ${RELEASE_DATA_MAX_AGE_DAYS} days before release.`,
    );
}
for (const path of [
  'ios/App/App/PrivacyInfo.xcprivacy',
  'ios/App/App/Info.plist',
  'ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png',
]) {
  if (!existsSync(resolve(root, path))) blockers.push(`Required release file is missing: ${path}`);
}
for (const path of ['ios/App/App/PrivacyInfo.xcprivacy', 'ios/App/App/Info.plist']) {
  if (!existsSync(resolve(root, path))) continue;
  try {
    execFileSync('plutil', ['-lint', resolve(root, path)], { stdio: 'pipe' });
  } catch {
    blockers.push(`Native property list could not be validated: ${path}`);
  }
}
try {
  const version = execFileSync('xcodebuild', ['-version'], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  if (Number(version.match(/Xcode\s+(\d+)/)?.[1] || 0) < 26)
    blockers.push('App Store uploads require Xcode 26 or later.');
  const sdk = execFileSync('xcrun', ['--sdk', 'iphoneos', '--show-sdk-version'], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  if (Number.parseInt(sdk, 10) < 26)
    blockers.push('App Store uploads require the iOS 26 SDK or later.');
} catch {
  blockers.push('Install and select full Xcode with a supported iOS SDK.');
}
console.log('\nBoiler Transport release check\n');
if (warnings.length)
  console.log('Warnings:\n' + warnings.map((item) => `  - ${item}`).join('\n') + '\n');
if (blockers.length) {
  console.log('Blocking items:\n' + blockers.map((item) => `  - ${item}`).join('\n'));
  console.log(`\n${blockers.length} blocking items remain.\n`);
  process.exitCode = 1;
} else {
  console.log(
    'Local release configuration checks passed. A signed archive, reachable public URLs, dependency audit, and device/TestFlight acceptance checks are still required.\n',
  );
}
