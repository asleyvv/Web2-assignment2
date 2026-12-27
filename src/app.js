const express = require('express');
const requestId = require('./middleware/requestId');
const logger = require('./middleware/logger');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');
const infoRoutes = require('./routes/info.routes');
const songRoutes = require('./routes/songs.routes');

const app = express();

app.disable('x-powered-by');
app.set('case sensitive routing', true);

app.use(requestId);
app.use(logger);
// Parse every body as JSON, whatever the Content-Type, as Assignment 1 did.
// strict: false lets the validation middleware reject non-objects.
app.use(express.json({ type: () => true, strict: false }));

app.use('/', infoRoutes);
app.use('/api/songs', songRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
