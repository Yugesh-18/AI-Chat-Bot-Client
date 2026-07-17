const API_BASE = "http://localhost:5000";

/**
 * Sends a message plus prior conversation history to the backend,
 * which forwards it to Gemini and returns the assistant's reply.
 *
 * @param {string} message
 * @param {{role: 'user'|'model', text: string}[]} history
 * @returns {Promise<string>} the assistant's reply text
 */
export async function sendChatMessage(message, history) {
  let response;
  try {
    response = await fetch(`${API_BASE}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, history }),
    });
  } catch (err) {
    throw new Error("couldn't reach the server");
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || "couldn't reach the server");
  }

  return data.reply;
}
