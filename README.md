# Assignment 2 - Songs API (Express)

Web Technologies 2 (Back End), Assignment 2: Web Application Architecture with Express.

| | |
|---|---|
| Full name | Duman Zhanybekov |
| Group | SE-2530 |
| Last digit of student ID | 7 |
| Variant | 7 - Songs, `/api/songs` |

## Install and run

Requires Node.js 22 or newer.

```bash
npm install
npm start      # http://localhost:3000, or the PORT environment variable
npm run dev    # restarts on file changes
```

## Endpoints

| Method | Path | Success | Errors |
|---|---|---|---|
| GET | `/` | 200, API info | |
| GET | `/api/songs` (optional `?artist=`) | 200 | |
| GET | `/api/songs/:id` | 200 | 404 |
| POST | `/api/songs` | 201 + `Location` | 400 |
| PUT | `/api/songs/:id` | 200 | 400, 404 |
| PATCH | `/api/songs/:id` | 200 | 400, 404 |
| DELETE | `/api/songs/:id` | 204 | 404 |

An unsupported method on a known path returns 405 with `Allow`. An unknown path returns 404.

Fields: `title` and `artist` are required non-empty strings, `genre` is an optional string, `durationSec` is an optional integer greater than 0.

## Architecture

A request first gets an ID, is registered with the logger and has its body parsed by `express.json()`. The router matches the method and path, and for POST, PUT and PATCH runs the validation middleware with the model's rules. The controller reads `req`, calls the model and sends the JSON response with a status code. The model is the only layer that reads or writes `data/songs.json`. Unknown paths reach the not-found middleware, and every error ends up in the central error handler.

## What Express replaced

1. My path matcher for `:id` (`matchPattern` in `router.js`): now route parameters in `req.params`.
2. My route table and method lookup: now `express.Router()` and `router.route()`.
3. Reading the request stream and calling `JSON.parse`: now `express.json()`.
4. My `sendJson()` helper with manual headers: now `res.status().json()`.
5. Parsing the query string with `new URL()`: now `req.query`.
6. The `try/catch` around every request: Express 5 passes errors from async handlers to the error handler.

## Testing

Import `postman/assignment2.postman_collection.json` into Postman, start the server and run the collection from top to bottom.

## AI usage statement

I used Claude (Anthropic) to write README and Postman collection, based on my Assignment 1 repository.
