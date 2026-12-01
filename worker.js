export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // API: criar agendamento
    if (url.pathname === "/api/agendamentos" && request.method === "POST") {
      try {
        const data = await request.json();

        const required = ["name", "whatsapp", "service", "professional", "date", "time"];
        for (const field of required) {
          if (!data[field] || String(data[field]).trim() === "") {
            return Response.json(
              { success: false, error: `Campo obrigatório: ${field}` },
              { status: 400 }
            );
          }
        }

        await env.DB.prepare(`
          INSERT INTO agendamentos
          (name, whatsapp, email, service, professional, date, time, created_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'))
        `).bind(
          String(data.name).trim(),
          String(data.whatsapp).trim(),
          String(data.email || "").trim(),
          String(data.service).trim(),
          String(data.professional).trim(),
          String(data.date).trim(),
          String(data.time).trim()
        ).run();

        return Response.json({ success: true });
      } catch (error) {
        return Response.json(
          { success: false, error: "Não foi possível salvar o agendamento." },
          { status: 500 }
        );
      }
    }

    // API: listar agendamentos
    if (url.pathname === "/api/agendamentos" && request.method === "GET") {
      try {
        const result = await env.DB.prepare(`
          SELECT id, name, whatsapp, email, service, professional, date, time, created_at
          FROM agendamentos
          ORDER BY date ASC, time ASC
        `).all();

        return Response.json({
          success: true,
          agendamentos: result.results || []
        });
      } catch (error) {
        return Response.json(
          { success: false, error: "Não foi possível carregar os agendamentos." },
          { status: 500 }
        );
      }
    }

    // API: apagar todos os agendamentos
    if (url.pathname === "/api/agendamentos" && request.method === "DELETE") {
      try {
        await env.DB.prepare("DELETE FROM agendamentos").run();
        return Response.json({ success: true });
      } catch (error) {
        return Response.json(
          { success: false, error: "Não foi possível apagar os agendamentos." },
          { status: 500 }
        );
      }
    }

    // O restante continua sendo o site estático.
    return env.ASSETS.fetch(request);
  }
};
