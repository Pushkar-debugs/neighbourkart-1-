import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini Client
// Using lazy loading in case the API key is not yet set up, to prevent crash on startup.
let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("GEMINI_API_KEY is not defined. AI features will fallback to smart simulated templates.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey || "MOCK_KEY",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// 1. AI Hyperlocal Chatbot Endpoint
app.post("/api/ai/chat", async (req, res) => {
  try {
    const { messages, context } = req.body;
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "Messages array is required" });
    }

    const hasApiKey = process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY";
    if (!hasApiKey) {
      // Fallback response for instant out-of-the-box working experience
      const lastMsg = messages[messages.length - 1]?.content || "";
      const lower = lastMsg.toLowerCase();
      let reply = "Hello neighbor! I am your NeighbourKart AI Assistant. How can I help you find, rent, share, or list items today?";
      if (lower.includes("rent") || lower.includes("price")) {
        reply = "I suggest renting high-use tools (like lawnmowers or drills) for ₹150-₹300/day. You can easily set your rental duration and security deposit in our Listings tab. What item are you planning to list or rent?";
      } else if (lower.includes("ride") || lower.includes("car")) {
        reply = "NeighbourKart ridesharing helps you save fuel and split costs. You can post a ride with custom routes, available seats, and fuel sharing rules. Would you like to create a ride or search for one nearby?";
      } else if (lower.includes("donate") || lower.includes("ngo")) {
        reply = "It's wonderful that you want to donate! You can mark items as 'Donation' to list them for free or route them directly to partner NGOs (like Goonj or local shelters). Listing donations earns you 50 Reward Points!";
      } else if (lower.includes("service") || lower.includes("cook")) {
        reply = "We have local tutors, cooks, plumbers, and gardeners in your neighborhood. You can view their verified badges, ratings, and book them directly without middleman commissions.";
      }
      return res.json({ text: reply, isMock: true });
    }

    const ai = getAiClient();
    const formattedHistory = messages.slice(0, -1).map((m: any) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));

    const lastMessage = messages[messages.length - 1].content;
    const systemInstruction = `You are "Kartik", the smart, friendly AI Neighborhood Guide for NeighbourKart. 
NeighbourKart is an AI-powered hyperlocal neighborhood marketplace within 2-5 km radius.
Users can: Buy, Sell, Rent, Borrow, Exchange, Donate items (with NGO integration), Share Rides (carpooling), and hire Local Services (cook, tutor, painter, plumber).
Be extremely polite, helpful, community-focused, and answer contextually based on Indian neighborhood dynamics (using Rupees ₹, local contexts like societies, apartments, nearby areas).
If the user asks for suggestions, give actual creative ideas. Keep answers concise, highly helpful, and conversational.
Here is current context about the user if available: ${JSON.stringify(context || {})}`;

    const chat = ai.chats.create({
      model: "gemini-3.5-flash",
      config: {
        systemInstruction,
        temperature: 0.7,
      }
    });

    // Feed previous history manually or use chat messaging
    // Since we want simple robust chat:
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        { role: "system", parts: [{ text: systemInstruction }] },
        ...formattedHistory,
        { role: "user", parts: [{ text: lastMessage }] }
      ],
      config: {
        temperature: 0.7
      }
    });

    res.json({ text: response.text || "I'm here to help you connect with neighbors!", isMock: false });
  } catch (error: any) {
    console.error("Gemini Chat API Error:", error);
    res.status(500).json({ error: error.message || "Internal server error" });
  }
});

// 2. AI Description and Listing Auto-Generation & Price Prediction
app.post("/api/ai/generate-details", async (req, res) => {
  try {
    const { itemTitle, itemType } = req.body; // e.g. "drilling machine", "rent"
    if (!itemTitle) {
      return res.status(400).json({ error: "itemTitle is required" });
    }

    const hasApiKey = process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY";
    if (!hasApiKey) {
      // Mock generated info
      return res.json({
        title: `Premium ${itemTitle.trim()}`,
        description: `Excellent condition ${itemTitle.trim()} available in our local neighborhood. Perfect for quick tasks, clean and fully operational. Pick up near our society gate.`,
        category: "Tools & Utilities",
        suggestedPrice: 350,
        suggestedRentalDaily: 50,
        suggestedDeposit: 500,
        isMock: true,
      });
    }

    const ai = getAiClient();
    const prompt = `Act as an expert marketplace analyzer for NeighbourKart. 
Based on the item title: "${itemTitle}" and listing purpose: "${itemType || 'sell'}", generate listing details in Indian market standards (using INR ₹).
Provide a highly compelling Title, structured and engaging description with pickup/return instructions, optimal category (e.g., Electronics, Home & Kitchen, Tools, Books, Rides, Services, Fitness), estimated purchase price (suggestedPrice in INR), daily rental estimation (suggestedRentalDaily in INR), and recommended security deposit (suggestedDeposit in INR).`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            category: { type: Type.STRING },
            suggestedPrice: { type: Type.INTEGER, description: "Suggested fair sale price in INR (e.g. 500)" },
            suggestedRentalDaily: { type: Type.INTEGER, description: "Suggested daily rental rate in INR (e.g. 80)" },
            suggestedDeposit: { type: Type.INTEGER, description: "Suggested security deposit for rentals in INR" }
          },
          required: ["title", "description", "category", "suggestedPrice", "suggestedRentalDaily", "suggestedDeposit"]
        }
      }
    });

    const resultText = response.text || "{}";
    const resultObj = JSON.parse(resultText);
    res.json({ ...resultObj, isMock: false });
  } catch (error: any) {
    console.error("Gemini Details Generator Error:", error);
    res.status(500).json({ error: error.message || "Failed to generate details" });
  }
});

// 3. AI Hyperlocal Demand & Analytics Forecast Endpoint
app.post("/api/ai/forecast", async (req, res) => {
  try {
    const { itemTitle } = req.body;
    if (!itemTitle) {
      return res.status(400).json({ error: "itemTitle is required" });
    }

    const hasApiKey = process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY";
    if (!hasApiKey) {
      // Return smart fallback analytics
      return res.json({
        demandScore: 84, // out of 100
        interestTrend: "Increasing",
        recommendation: `High demand item! Neighbors are actively searching for ${itemTitle} for home upgrades. We recommend listing it as 'Rent' or 'Borrow' with ₹150/day.`,
        seasonalPeak: "Summer & Weekends",
        estimatedMatchTimeHours: 4,
        isMock: true,
      });
    }

    const ai = getAiClient();
    const prompt = `Analyze hyperlocal neighborhood marketplace demand in India for the item: "${itemTitle}". 
Provide:
1. demandScore (1-100 rating)
2. interestTrend ("Increasing", "Stable", "Decreasing")
3. recommendation (Advice on whether to Sell, Rent, or Donate, and pricing advice)
4. seasonalPeak (When is the demand highest?)
5. estimatedMatchTimeHours (How many hours before a neighbor claims it or makes an offer?)`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            demandScore: { type: Type.INTEGER },
            interestTrend: { type: Type.STRING },
            recommendation: { type: Type.STRING },
            seasonalPeak: { type: Type.STRING },
            estimatedMatchTimeHours: { type: Type.INTEGER }
          },
          required: ["demandScore", "interestTrend", "recommendation", "seasonalPeak", "estimatedMatchTimeHours"]
        }
      }
    });

    const resultObj = JSON.parse(response.text || "{}");
    res.json({ ...resultObj, isMock: false });
  } catch (error: any) {
    console.error("Gemini Forecast API Error:", error);
    res.status(500).json({ error: error.message || "Failed to forecast demand" });
  }
});

const RESEND_EMAIL_API_ENDPOINT = process.env.RESEND_EMAIL_API_ENDPOINT || process.env.RESEND_EMAIL_URL || process.env.RESEND_API_URL;
const RESEND_EMAIL_API_KEY = process.env.RESEND_API_KEY;
const SEND_EMAIL_API_ENDPOINT = process.env.SEND_EMAIL_API_ENDPOINT;
const SEND_EMAIL_API_KEY = process.env.SEND_EMAIL_API_KEY;

app.post("/api/resend-email", async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ error: "Email is required to resend verification." });
    }

    if (!RESEND_EMAIL_API_KEY) {
      return res.status(500).json({ error: "Resend email API key is not configured." });
    }

    if (!RESEND_EMAIL_API_ENDPOINT) {
      return res.status(500).json({ error: "Resend email API endpoint is not configured." });
    }

    const response = await fetch(RESEND_EMAIL_API_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${RESEND_EMAIL_API_KEY}`,
      },
      body: JSON.stringify({ email }),
    });

    const payload = await response.text();
    if (!response.ok) {
      return res.status(response.status).json({ error: payload || "Failed to resend verification email." });
    }

    let data;
    try {
      data = JSON.parse(payload);
    } catch {
      data = { message: payload || "Verification email resend request succeeded." };
    }

    return res.json({ message: data.message || "Verification email resent successfully." });
  } catch (error: any) {
    console.error("Resend email API Error:", error);
    res.status(500).json({ error: error.message || "Failed to resend verification email." });
  }
});

app.post("/api/send-email", async (req, res) => {
  try {
    const { fromEmail, toEmail, subject, message } = req.body;
    if (!fromEmail || !toEmail || !subject || !message) {
      return res.status(400).json({ error: "fromEmail, toEmail, subject, and message are required." });
    }

    if (!SEND_EMAIL_API_KEY) {
      return res.status(500).json({ error: "Send email API key is not configured." });
    }

    if (!SEND_EMAIL_API_ENDPOINT) {
      return res.status(500).json({ error: "Send email API endpoint is not configured." });
    }
console.log("Endpoint:", SEND_EMAIL_API_ENDPOINT);
console.log("API Key exists:", !!SEND_EMAIL_API_KEY);
  const response = await fetch("https://api.resend.com/emails", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    Authorization: `Bearer ${SEND_EMAIL_API_KEY}`,
  },
  body: JSON.stringify({
    from: "NeighbourKart <onboarding@resend.dev>", // Change this after verifying your own domain
    to: [toEmail], // Resend expects an array
    subject: subject,
    html: `
      <div style="font-family:Arial,sans-serif;">
        <p><strong>From:</strong> ${fromEmail}</p>
        <hr/>
        <p>${message}</p>
      </div>
    `,
  }),
});

    const payload = await response.text();
    if (!response.ok) {
      return res.status(response.status).json({ error: payload || "Failed to send email." });
    }

    let data;
    try {
      data = JSON.parse(payload);
    } catch {
      data = { message: payload || "Email sent successfully." };
    }

    return res.json({ message: data.message || "Email sent successfully." });
  } catch (error: any) {
    console.error("Send email API Error:", error);
    res.status(500).json({ error: error.message || "Failed to send email." });
  }
});

// Serve static assets & Vite middleware configuration
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`NeighbourKart Full-Stack Server running on port ${PORT}`);
  });
}

startServer();
