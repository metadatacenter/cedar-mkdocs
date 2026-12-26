import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));

export const BASE = process.env.CEDAR_BASE ?? 'https://workspace.metadatacenter.org';
export const OPENVIEW = 'https://openview.metadatacenter.org';

// Fixed for screenshot consistency across runs (see TRACE.md "Global").
// Screenshots are always full-frame (no cropping). To keep the UI large and
// avoid wasted whitespace, the app lays out into a smaller window — the same
// effect as browser Cmd-+: everything renders bigger and fills the frame. Width
// stays wide enough for CEDAR's desktop layout; height stays generous so tall
// forms don't clip the Save button. deviceScale 2 keeps text crisp.
export const VIEWPORT = { width: 1120, height: 1000 };
export const DEVICE_SCALE_FACTOR = 2;

// One saved login per CEDAR host, so a login to a local stack (CEDAR_BASE set) never
// overwrites the production one: storageState.json for production, storageState.<host>.json
// otherwise. Both are git-ignored.
const HOST = new URL(BASE).hostname;
export const STORAGE_STATE = resolve(__dirname,
  HOST === 'workspace.metadatacenter.org' ? 'storageState.json' : `storageState.${HOST}.json`);
export const IMG_DIR = resolve(__dirname, '..', 'docs', 'tutorials', 'img');
// User-guide (manual) screenshots. This directory also holds hand-captured
// images we keep, so the manual runner adds to it and never wipes it.
export const USERGUIDE_IMG_DIR = resolve(__dirname, '..', 'docs', 'img', 'userguide');
export const FAIL_DIR = resolve(__dirname, 'failures');

export const HEADED = !!process.env.HEADED;

// Content used by the tutorial. Kept here so prose and runner agree.
export const RUN_FOLDER_PREFIX = 'Tutorial Run';
// Fixed folder name for the tutorial screenshots (no datestamp, so the folder
// shown in the shots reads cleanly). A run refuses to start while one exists.
export const RUN_FOLDER_NAME = 'Study Folder';

export const BASIC = {
  templateName: 'Study',
  templateDescription: 'A basic template describing a research study',
  fields: [
    { type: 'text', name: 'Study Name', help: 'The full name of the study' },
    { type: 'numeric', name: 'Number of Participants', help: 'How many participants are enrolled in the study' },
  ],
  values: { 'Study Name': 'Wearable Sensor Pilot Study', 'Number of Participants': '40' },
};

export const RICH = {
  templateName: 'Clinical Study',
  templateDescription: 'A richer study template using controlled terms and external authorities',
  orcidField: { name: 'Principal Investigator', help: "The study's principal investigator, identified by ORCID" },
  rorField: { name: 'Institution', help: 'The organization running the study, identified by ROR' },
  diseaseField: { name: 'Disease', help: 'The disease studied, from the Human Disease Ontology' },
  // Constrain to the "disease" BRANCH (DOID:4) rather than the whole ontology —
  // DOID also imports non-disease upper classes (Cell, Anatomy, ChEBI, …), so
  // the branch restricts values to actual diseases. `branch` is the tree node's
  // (CSS-lowercased) label.
  ontology: { query: 'Human Disease Ontology', rowText: 'Human Disease Ontology (DOID)', branch: 'disease' },
  values: {
    orcid: { type: 'Mark Musen', pick: /0000-0003-3325-793X/ },
    ror: { type: 'Stanford University', pick: /ror\.org\/00f54p054/ },
    disease: { type: 'asthma', pick: 'asthma' },
  },
  publish: { major: 1, minor: 0, patch: 0 },
};

// Content used by the sharing page of the user guide (manual-run-sharing.mjs). The
// collaborator is another account on the same CEDAR host, addressed by display name;
// the default is the local stack's second test account.
export const SHARING = {
  groupName: 'ABCD Lab Team',
  collaborator: process.env.CEDAR_COLLABORATOR ?? 'Test User 2',
};

// Content used by the artifact-versioning page of the user guide (manual-run-versioning.mjs).
// One element is carried through a full version series, and one template reuses it, so the
// figures on that page all come from a single arc rather than from unrelated artifacts.
export const VERSIONING = {
  folderName: 'Versioning Demo',
  element: {
    name: 'Principal Investigator',
    description: 'The researcher responsible for a study',
    fields: [
      { type: 'text', name: 'Investigator Name', help: 'Full name of the principal investigator' },
      { type: 'ORCID', name: 'ORCID', help: "The investigator's ORCID identifier" },
    ],
    // Added to the second draft, which is what the update-propagation figures show moving
    // into the template that reuses the element.
    addedField: { type: 'text', name: 'Institution', help: "The investigator's primary institution" },
  },
  template: {
    name: 'Study',
    description: 'A research study and the investigator responsible for it',
    field: { type: 'text', name: 'Study Name', help: 'The full name of the study' },
    values: { 'Study Name': 'Wearable Sensor Pilot Study' },
  },
  firstRelease: { major: 1, minor: 0, patch: 0 },
  secondRelease: { major: 1, minor: 1, patch: 0 },
};

// Content used by the CDE pages of the user guide (manual-run-cadsr.mjs). The CDEs are public ones.
// Each file in cadsr/ holds a CDE as CEDAR stores it and the value constraint it is bound to. The run
// loads and publishes them in its own folder before using them.
export const CADSR = {
  folderName: 'caDSR Demo',
  cdes: {
    patientId: { file: 'cde-2003301.json', name: 'Patient Identifier (2003301)', id: '2003301' },
    age: { file: 'cde-2433964.json', name: 'Person Reported Age Value (2433964)', id: '2433964' },
    menopause: { file: 'cde-3291791.json', name: 'Patient Menopausal Category (3291791)', id: '3291791' },
    vitalStatus: { file: 'cde-5.json', name: 'Patient Vital Status (5)', id: '5' },
    causeOfDeath: { file: 'cde-3291803.json', name: 'Primary Cause of Death Reason (3291803)', id: '3291803' },
  },
  // A caDSR classification that holds all five CDEs, and a few of the contexts beside it.
  categories: {
    path: ['CDE', 'NCI caDSR', 'BOLD', 'General Elements', 'General'],
    siblings: { 'NCI caDSR': ['ABTC', 'CTEP', 'NCI Standards'] },
  },
  template: { name: 'My First Template', description: 'Learning to build templates in CEDAR' },
  element: { name: 'My First Element', description: 'Learning how to build elements' },
};
