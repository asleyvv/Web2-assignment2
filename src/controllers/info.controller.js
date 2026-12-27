function getInfo(req, res) {
  res.json({
    data: {
      name: 'Duman Zhanybekov',
      group: 'SE-2530',
      variant: 7,
      resource: 'songs',
      endpoints: [
        'GET /',
        'GET /api/songs',
        'GET /api/songs?artist=<name>',
        'GET /api/songs/:id',
        'POST /api/songs',
        'PUT /api/songs/:id',
        'PATCH /api/songs/:id',
        'DELETE /api/songs/:id',
      ],
    },
  });
}

module.exports = { getInfo };
