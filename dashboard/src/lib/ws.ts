type MessageHandler = (data: unknown) => void;

let socket: WebSocket | null = null;
const handlers = new Map<string, Set<MessageHandler>>();

export function connect(url = 'ws://127.0.0.1:18789') {
  if (socket?.readyState === WebSocket.OPEN) return;

  socket = new WebSocket(url);

  socket.onmessage = (event) => {
    try {
      const msg = JSON.parse(event.data);
      const type = msg.type as string;
      handlers.get(type)?.forEach(fn => fn(msg.data));
    } catch {
      // ignore non-JSON messages
    }
  };

  socket.onclose = () => {
    setTimeout(() => connect(url), 3000);
  };
}

export function send(type: string, data: unknown) {
  if (socket?.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify({ type, data }));
  }
}

export function on(type: string, handler: MessageHandler) {
  if (!handlers.has(type)) handlers.set(type, new Set());
  handlers.get(type)!.add(handler);
  return () => handlers.get(type)?.delete(handler);
}
