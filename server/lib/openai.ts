import OpenAI from "openai";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
export { openai };

const STYLE_GUIDE = {
  characters: ["cute cat", "friendly dragon", "kawaii bunny", "chibi panda", "playful puppy", "magical unicorn", "baby owl", "tiny fox", "robot companion", "space alien"],
  expressions: ["joyful smile", "excited grin", "curious look", "sleepy yawn", "silly face", "gentle smile", "surprised gasp", "playful wink", "loving gaze", "mischievous smirk"],
  styles: ["kawaii chibi", "soft watercolor", "cute pixel art", "pastel doodle", "anime inspired", "hand-drawn cartoon", "minimalist line art", "paper cut-out", "3D cartoon", "comic book"],
  colorSchemes: ["soft pastel rainbow", "cotton candy pink and blue", "magical purple and gold", "mint and coral", "dreamy lavender and yellow", "neon pop art", "sunset oranges and pinks", "ocean blues and teals", "forest greens and browns", "monochromatic pastels"]
};

export async function analyzeImage(base64Image: string): Promise<string> {
  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: [
      {
        role: "user",
        content: [
          {
            type: "text",
            text: `Analyze this image and create a detailed sticker generation prompt. Consider these aspects:

1. Main Character/Subject: Identify the primary subject and match it to the closest option: ${STYLE_GUIDE.characters.join(', ')}
2. Expression/Emotion: Describe the expression that best matches: ${STYLE_GUIDE.expressions.join(', ')}
3. Style Recommendation: Suggest the most suitable style from: ${STYLE_GUIDE.styles.join(', ')}
4. Color Scheme: Recommend a color palette from: ${STYLE_GUIDE.colorSchemes.join(', ')}

Focus on creating a sticker-appropriate design that:
- Maintains simplicity while capturing essential character
- Emphasizes cute and appealing features
- Ensures clear outlines and defined shapes
- Creates a cohesive, printable design

Provide a concise, specific description that captures these elements while ensuring sticker-appropriate simplification.`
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
    max_tokens: 300,
    temperature: 0.7,
  });

  return response.choices[0].message.content || "A simple, cute sticker";
}

export async function generateImage(prompt: string): Promise<{ url: string }> {
  // Enhance the prompt with technical specifications for sticker production
  const enhancedPrompt = `Create a high-quality sticker illustration with these specifications:

Main Design:
${prompt}

Technical Requirements:
- Use bold, clean vector-style outlines for clear sticker cutting
- Maintain adequate white space around the main element (15-20% padding)
- Ensure high contrast between elements for clear definition
- Keep details crisp and visible at various sizes
- Create smooth, continuous shapes suitable for die-cutting

Style Guidelines:
- Implement a cohesive, harmonious color palette
- Balance detail with simplicity for sticker printing
- Ensure all elements are family-friendly and appealing
- Create depth through subtle shading rather than complex shadows
- Maintain consistent line weights throughout the design

Output Specifications:
- Center the design with balanced composition
- Optimize for sticker production with clear edges
- Ensure background elements don't interfere with the main subject
- Create a design that works both with and without a background`;

  const response = await openai.images.generate({
    model: "dall-e-3",
    prompt: enhancedPrompt,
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
