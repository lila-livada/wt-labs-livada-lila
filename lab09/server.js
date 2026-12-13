const path = require("path");
const express = require("express");

const app = express();
const PORT = process.env.PORT || 3000;

const MAX_TEAM = 6;
const ROLES = ["Attacker", "Defender", "Support", "Speedster"];

// Echipa ținută în memorie pe server (în Lab 10 va trece în bază de date)
let team = [];

app.use(express.json());
app.use(express.static(path.join(__dirname, "team")));

function validateNewMember(body) {
  if (!body || typeof body !== "object") {
    return { status: 400, error: "Invalid request body." };
  }

  const id = Number(body.id);
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const nickname = typeof body.nickname === "string" ? body.nickname.trim() : "";
  const role = typeof body.role === "string" ? body.role.trim() : "";
  const types = Array.isArray(body.types) ? body.types : [];
  const stats = body.stats && typeof body.stats === "object" ? body.stats : null;

  if (!Number.isInteger(id) || id <= 0 || !name || !stats) {
    return { status: 400, error: "Missing or invalid Pokémon data." };
  }

  if (nickname.length > 15) {
    return { status: 400, error: "Nickname must be at most 15 characters." };
  }

  if (!ROLES.includes(role)) {
    return { status: 400, error: "Choose a valid role." };
  }

  if (team.length >= MAX_TEAM) {
    return { status: 409, error: `Team is full (max ${MAX_TEAM} members).` };
  }

  if (team.some((member) => member.id === id)) {
    return { status: 409, error: "This Pokémon is already in the team." };
  }

  return {
    status: 200,
    member: {
      id,
      name: name.toLowerCase(),
      nickname,
      role,
      types,
      stats,
      image: typeof body.image === "string" ? body.image : null,
      height: typeof body.height === "number" ? body.height : 0,
      weight: typeof body.weight === "number" ? body.weight : 0,
    },
  };
}

// GET /api/team - returnează echipa curentă
app.get("/api/team", (req, res) => {
  res.json({ team, maxTeam: MAX_TEAM });
});

// POST /api/team - validează pe server și adaugă un membru
app.post("/api/team", (req, res) => {
  const check = validateNewMember(req.body);
  if (check.error) {
    return res.status(check.status).json({ error: check.error });
  }

  team.push(check.member);
  return res.status(201).json({ member: check.member, team });
});

// DELETE /api/team/:id - scoate un membru după id
app.delete("/api/team/:id", (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: "Invalid member id." });
  }

  const index = team.findIndex((member) => member.id === id);
  if (index === -1) {
    return res.status(404).json({ error: "Member not found in team." });
  }

  const [removed] = team.splice(index, 1);
  return res.json({ removed, team });
});

app.listen(PORT, () => {
  console.log(`Pokédex 2.0 server running at http://localhost:${PORT}`);
});