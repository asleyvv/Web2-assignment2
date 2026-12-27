const songs = require('../models/songs.model');
const HttpError = require('../utils/HttpError');

function ensureFound(song) {
  if (!song) {
    throw new HttpError(404, 'Song not found');
  }
  return song;
}

async function listSongs(req, res) {
  // A repeated ?artist= gives an array, so take the first value.
  const [artist] = [].concat(req.query.artist ?? []);
  const result = await songs.findAll(artist);
  res.json({ count: result.length, data: result });
}

async function getSong(req, res) {
  const song = ensureFound(await songs.findById(req.params.id));
  res.json({ data: song });
}

async function createSong(req, res) {
  const song = await songs.create(req.body);
  res.status(201).set('Location', `${req.baseUrl}/${song.id}`).json({ data: song });
}

async function replaceSong(req, res) {
  const song = ensureFound(await songs.replace(req.params.id, req.body));
  res.json({ data: song });
}

async function patchSong(req, res) {
  const song = ensureFound(await songs.patch(req.params.id, req.body));
  res.json({ data: song });
}

async function deleteSong(req, res) {
  ensureFound(await songs.remove(req.params.id));
  res.status(204).end();
}

module.exports = { listSongs, getSong, createSong, replaceSong, patchSong, deleteSong };
