export async function onRequestGet({ env }) {
  const raw = await env.NOTES_KV.get("notes");
  const notes = raw ? JSON.parse(raw) : [];
  return Response.json(notes);
}

export async function onRequestPost({ request, env }) {
  const body = await request.json();
  const name = String(body.name || "anon").trim().slice(0, 25) || "anon";
  const text = String(body.text || "").trim().slice(0, 250);
  if (!text) {
    return Response.json({ error: "Empty note" }, { status: 400 });
  }

  const raw = await env.NOTES_KV.get("notes");
  const notes = raw ? JSON.parse(raw) : [];

  const date = new Date().toLocaleDateString([], { month: "short", day: "numeric" });
  const newNote = { name, text, date };
  notes.unshift(newNote);
  await env.NOTES_KV.put("notes", JSON.stringify(notes.slice(0, 100)));

  return Response.json(newNote, { status: 201 });
}
