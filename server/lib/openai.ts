import OpenAI from "openai";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
export { openai };

export async function analyzeImage(base64Image: string): Promise<string> {
  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: [
      {
        role: "user",
        content: [
          {
            type: "text",
            text: "Given this image, write a creative and descriptive prompt to generate a sticker version of it. The prompt should emphasize making it cute, simple, and sticker-like. Focus on the main subject and essential details only."
          },
          {
            type: "image_url",
            image_url: {
              url: `data:image/jpeg;base64,${base64Image}`,
              detail: "high"
            }
          }
        ],
      },
    ],
    max_tokens: 150,
  });

  return response.choices[0].message.content || "A simple, cute sticker";
}

export async function generateImage(prompt: string): Promise<{ url: string }> {
  const response = await openai.images.generate({
    model: "dall-e-3",
    prompt: `Create a cute and friendly cartoon sticker illustration of: ${prompt}. The style should be simple, cheerful, and suitable for all ages. Use clean lines, bright colors, and ensure it's appropriate for printing as a sticker with a clear background.`,
    n: 1,
    size: "1024x1024",
    quality: "standard",
  });

  const imageUrl = response.data[0]?.url;
  if (!imageUrl) {
    throw new Error("Failed to generate image: No URL returned from OpenAI");
  }

  return { url: imageUrl };
}
