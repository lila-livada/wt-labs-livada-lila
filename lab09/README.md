# Lab 9 – Pokédex Team Builder (Node.js & Express)

Backend built with Node.js and Express for managing the Pokémon team:
- `GET /api/team` – returns the current team and max capacity
- `POST /api/team` – validates rules on the server and adds a member
- `DELETE /api/team/:id` – removes a member by ID

## How to run

```bash
npm install
node server.js