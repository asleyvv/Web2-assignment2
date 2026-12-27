const crypto = require('node:crypto');
const fs = require('node:fs/promises');
const path = require('node:path');

const DATA_FILE = path.join(__dirname, '..', '..', 'data', 'songs.json');
const REQUIRED_TEXT_FIELDS = ['title', 'artist'];

let queue = Promise.resolve();

async function readAll() {
  try {
    return JSON.parse(await fs.readFile(DATA_FILE, 'utf8'));
  } catch (error) {
    if (error.code !== 'ENOENT') {
      throw error;
    }
    return [];
  }
}

async function writeAll(songs) {
  await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
  const tempFile = `${DATA_FILE}.tmp`;
  await fs.writeFile(tempFile, JSON.stringify(songs, null, 2) + '\n');
  await fs.rename(tempFile, DATA_FILE);
}

// Runs writes one after another, so two requests cannot overwrite each other.
function runExclusive(task) {
  const result = queue.then(task);
  queue = result.catch(() => {});
  return result;
}

async function findAll(artist) {
  const songs = await readAll();
  if (artist === undefined) {
    return songs;
  }
  return songs.filter((song) => song.artist.toLowerCase() === artist.toLowerCase());
}

async function findById(id) {
  const songs = await readAll();
  return songs.find((song) => song.id === id);
}

function create(values) {
  return runExclusive(async () => {
    const songs = await readAll();
    const now = new Date().toISOString();
    const song = { id: crypto.randomUUID(), ...values, createdAt: now, updatedAt: now };
    songs.push(song);
    await writeAll(songs);
    return song;
  });
}

// Saves what build() returns for the old record. Gives undefined if the id is unknown.
function update(id, build) {
  return runExclusive(async () => {
    const songs = await readAll();
    const index = songs.findIndex((song) => song.id === id);
    if (index === -1) {
      return undefined;
    }
    songs[index] = { ...build(songs[index]), updatedAt: new Date().toISOString() };
    await writeAll(songs);
    return songs[index];
  });
}

function replace(id, values) {
  return update(id, (old) => ({ id: old.id, ...values, createdAt: old.createdAt }));
}

function patch(id, values) {
  return update(id, (old) => ({ ...old, ...values }));
}

function remove(id) {
  return runExclusive(async () => {
    const songs = await readAll();
    const index = songs.findIndex((song) => song.id === id);
    if (index === -1) {
      return false;
    }
    songs.splice(index, 1);
    await writeAll(songs);
    return true;
  });
}

// partial = true (PATCH) checks only the fields that were sent.
// Unknown fields never reach `values`.
function validateSong(body, partial = false) {
  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    return { errors: ['Request body must be a JSON object'], values: {} };
  }

  const errors = [];
  const values = {};

  for (const field of REQUIRED_TEXT_FIELDS) {
    if (!Object.hasOwn(body, field)) {
      if (!partial) {
        errors.push(`${field} is required`);
      }
    } else if (typeof body[field] !== 'string') {
      errors.push(`${field} must be a string`);
    } else if (body[field].trim() === '') {
      errors.push(`${field} must not be empty`);
    } else {
      values[field] = body[field].trim();
    }
  }

  if (Object.hasOwn(body, 'genre')) {
    if (typeof body.genre !== 'string') {
      errors.push('genre must be a string');
    } else {
      values.genre = body.genre.trim();
    }
  }

  if (Object.hasOwn(body, 'durationSec')) {
    if (!Number.isInteger(body.durationSec) || body.durationSec <= 0) {
      errors.push('durationSec must be an integer greater than 0');
    } else {
      values.durationSec = body.durationSec;
    }
  }

  return { errors, values };
}

module.exports = { findAll, findById, create, replace, patch, remove, validateSong };
