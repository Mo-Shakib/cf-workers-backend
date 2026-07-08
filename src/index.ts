export interface Env {}

type Todo = {
  id: number;
  title: string;
  completed: boolean;
};

let todos: Todo[] = [
  { id: 1, title: "Learn Cloudflare Workers", completed: false },
];

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: {
      "content-type": "application/json",
      "access-control-allow-origin": "*",
      "access-control-allow-methods": "GET,POST,OPTIONS",
      "access-control-allow-headers": "content-type",
    },
  });
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    if (request.method === "OPTIONS") {
      return new Response(null, {
        headers: {
          "access-control-allow-origin": "*",
          "access-control-allow-methods": "GET,POST,OPTIONS",
          "access-control-allow-headers": "content-type",
        },
      });
    }

    if (url.pathname === "/" && request.method === "GET") {
      return json({
        message: "Cloudflare Workers backend is running 🚀",
        routes: ["GET /todos", "POST /todos"],
      });
    }

    if (url.pathname === "/todos" && request.method === "GET") {
      return json(todos);
    }

    if (url.pathname === "/todos" && request.method === "POST") {
      const body = await request.json<{ title?: string }>();

      if (!body.title) {
        return json({ error: "title is required" }, 400);
      }

      const todo: Todo = {
        id: Date.now(),
        title: body.title,
        completed: false,
      };

      todos.push(todo);

      return json(todo, 201);
    }

    return json({ error: "Not found" }, 404);
  },
};