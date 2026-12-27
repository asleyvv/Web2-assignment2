const express = require('express');
const controller = require('../controllers/songs.controller');
const { validateSong } = require('../models/songs.model');
const validate = require('../middleware/validate');
const methodNotAllowed = require('../middleware/methodNotAllowed');

const router = express.Router({ caseSensitive: true });

router
  .route('/')
  .get(controller.listSongs)
  .post(validate(validateSong), controller.createSong)
  .all(methodNotAllowed(['GET', 'POST']));

router
  .route('/:id')
  .get(controller.getSong)
  .put(validate(validateSong), controller.replaceSong)
  .patch(validate(validateSong, { partial: true }), controller.patchSong)
  .delete(controller.deleteSong)
  .all(methodNotAllowed(['GET', 'PUT', 'PATCH', 'DELETE']));

module.exports = router;
