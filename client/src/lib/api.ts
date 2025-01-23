export async function generateSticker(prompt: string) {
  const response = await fetch("/api/stickers/generate", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ prompt }),
  });

  if (!response.ok) {
    throw new Error(await response.text());
  }

  return response.json();
}

export async function getRecentStickers() {
  const response = await fetch("/api/stickers/recent");
  
  if (!response.ok) {
    throw new Error(await response.text());
  }

  return response.json();
}
