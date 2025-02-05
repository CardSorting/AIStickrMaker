import OpenAI from "openai";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
export { openai };

const STYLE_GUIDE = {
  characters: [
    "cute cat", "friendly dragon", "kawaii bunny", "chibi panda", "playful puppy", 
    "magical unicorn", "baby owl", "tiny fox", "robot companion", "space alien",
    "happy cloud", "sleepy sloth", "dancing star", "musical bird", "ninja hamster"
  ],
  expressions: [
    "joyful smile", "excited grin", "curious look", "sleepy yawn", "silly face", 
    "gentle smile", "surprised gasp", "playful wink", "loving gaze", "mischievous smirk",
    "determined face", "peaceful expression", "adventurous spirit", "dreamy look", "confident pose"
  ],
  styles: [
    "kawaii chibi", "soft watercolor", "cute pixel art", "pastel doodle", "anime inspired", 
    "hand-drawn cartoon", "minimalist line art", "paper cut-out", "3D cartoon", "comic book",
    "geometric shapes", "retro sticker", "pop art", "flat design", "brush stroke"
  ],
  colorSchemes: [
    "soft pastel rainbow", "cotton candy pink and blue", "magical purple and gold", 
    "mint and coral", "dreamy lavender and yellow", "neon pop art", 
    "sunset oranges and pinks", "ocean blues and teals", "forest greens and browns", 
    "monochromatic pastels", "retro neons", "earthy naturals", "candy brights",
    "cosmic purples", "vintage muted tones"
  ],
  compositions: [
    "centered portrait", "dynamic diagonal", "symmetrical design", "floating elements",
    "layered shapes", "circular frame", "heart-shaped arrangement", "star burst layout",
    "wave pattern", "spiral design"
  ]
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
            text: `Create a sticker design prompt by selecting exactly one option from each category below. Format your response in this exact structure:

CHARACTER: [Select ONE character option that best matches the visual elements, e.g. "cute cat"]
EXPRESSION: [Select ONE expression that best captures the mood, e.g. "joyful smile"]
STYLE: [Select ONE art style that would work best, e.g. "kawaii chibi"]
COLORS: [Select ONE color scheme that would enhance the design, e.g. "soft pastel rainbow"]
COMPOSITION: [Select ONE layout that would frame it best, e.g. "centered portrait"]

Your selection options:
Characters: ${STYLE_GUIDE.characters.join(', ')}
Expressions: ${STYLE_GUIDE.expressions.join(', ')}
Styles: ${STYLE_GUIDE.styles.join(', ')}
Colors: ${STYLE_GUIDE.colorSchemes.join(', ')}
Compositions: ${STYLE_GUIDE.compositions.join(', ')}

Instructions:
1. Pick exactly ONE option from each category
2. Focus on key visual shapes and elements
3. Ensure selections work together cohesively
4. Format response using the exact structure above
5. Do not add any additional text or explanations

Example Response:
CHARACTER: cute cat
EXPRESSION: joyful smile
STYLE: kawaii chibi
COLORS: soft pastel rainbow
COMPOSITION: centered portrait`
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

IMPORTANT - Single Character Focus:
- Generate EXACTLY ONE main character or element
- No duplicate instances or repeated elements
- Single, centered focal point only
- No secondary characters or background elements

Main Design:
${prompt}

Technical Requirements for Sticker Production:
- Use bold, clean vector-style outlines (2-3 pixel thickness) for clear cutting
- Maintain adequate white space around the main element (15-20% padding)
- Ensure high contrast between elements for clear definition
- Keep details crisp and visible at various sizes (1-3 inch range)
- Create smooth, continuous shapes suitable for die-cutting
- Avoid intricate details smaller than 1mm when scaled
- Include a subtle drop shadow or rim light for depth (1-2 pixel width)

Style Guidelines:
- Focus entirely on ONE central character/element
- Implement a cohesive, harmonious color palette with no more than 5 main colors
- Balance detail with simplicity for sticker printing
- Ensure the single element is family-friendly and appealing
- Create depth through subtle shading rather than complex shadows
- Maintain consistent line weights throughout the design
- Use gradients sparingly and only for subtle effects
- Incorporate small highlights for dimensional feel
- Keep textures simple and print-friendly

Output Specifications:
- Center the single character/element with balanced composition
- Optimize for sticker production with clear edges
- Use minimal or no background elements to maintain focus on the single subject
- Create a design that works both with and without a background
- Maintain a clear silhouette for easy recognition
- Include a subtle border or edge treatment (optional)
- Ensure all text is legible at 1-inch size
- Keep the overall design within a virtual safe zone (80% of canvas)
- Strictly enforce single character/element policy - no duplicates or multiples`;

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
