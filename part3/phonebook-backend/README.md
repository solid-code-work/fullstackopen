# Phonebook backend

Set `MONGODB_URI` in a local `.env` file, then run `npm start`. For development run `npm run dev`; for linting run `npm run lint`.

Build the frontend in `../phonebook-frontend`, then run `npm run build:ui` here. The server serves the full application at `http://localhost:3001`.

## Deployment preparation

For Render, create a Node web service rooted at `part3/phonebook-backend`, set `MONGODB_URI`, use build command `npm install && npm run build:ui`, and start command `npm start`. Deployment is intentionally not performed.
