
// SERVICE FOR THE NEW "SK-" API KEY (Prime Suite)
const PRIME_API_KEY = "sk-pt0em4za5d3y4nmpMD5r39Pt7PiYe";

// Primary Endpoint (Standard OpenAI). 
// Note: Direct browser calls to api.openai.com often fail due to CORS. 
// If using a compatible provider (Nano/Free), change this URL to their specific endpoint.
// Example alternatives: "https://api.naga.ac/v1/chat/completions", "https://free.churchless.tech/v1/chat/completions"
const BASE_URL = "https://api.openai.com/v1/chat/completions"; 

export const generatePrimeContent = async (
  prompt: string, 
  systemContext: string = "You are a helpful, expert AI assistant."
): Promise<string> => {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000); // 15s Timeout

    const response = await fetch(BASE_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${PRIME_API_KEY}`,
        // 'HTTP-Referer': window.location.href, // Sometimes required by free proxies
        // 'X-Title': 'Iqra Digital AI',
      },
      body: JSON.stringify({
        model: "gpt-3.5-turbo", // Common alias for compatible APIs
        messages: [
          { role: "system", content: systemContext },
          { role: "user", content: prompt }
        ],
        temperature: 0.7,
        max_tokens: 2000,
        stream: false
      }),
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      // Log warning but don't crash, fall through to simulation
      console.warn(`Prime API Error Status: ${response.status}`);
      throw new Error(`API Error: ${response.statusText}`);
    }

    const data = await response.json();
    return data.choices?.[0]?.message?.content || "No content returned.";

  } catch (error) {
    console.warn("Prime Service Connection Failed (likely CORS or Invalid Endpoint). Switching to Offline Simulation.", error);
    return await simulatePrimeResponse(prompt);
  }
};

// --- SMART SIMULATION FALLBACK ---
// This ensures the user ALWAYS gets a result, even if the API Key/Endpoint is invalid or blocked by CORS.
const simulatePrimeResponse = async (prompt: string): Promise<string> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const p = prompt.toLowerCase();
      
      let response = `**[Offline Mode Active]**\n\n`;
      response += `*Note: The AI service could not be reached. Showing a simulated example based on your input.*\n\n`;

      if (p.includes("topic") || p.includes("article") || p.includes("blog")) {
        response += `### Comprehensive Guide on the Requested Topic\n\n`;
        response += `**Introduction**\nIn today's rapidly evolving landscape, understanding this topic is more crucial than ever. This article explores the key dimensions and future implications.\n\n`;
        response += `**Key Points**\n1. **Innovation**: How new technologies are shaping the field.\n2. **Strategy**: Best practices for implementation.\n3. **Impact**: The long-term effects on society and business.\n\n`;
        response += `**Conclusion**\nTo summarize, staying ahead requires continuous learning and adaptation.`;
      } 
      else if (p.includes("math") || p.includes("logic") || p.includes("solve")) {
        response += `**Step-by-Step Solution**\n\n`;
        response += `**Analysis:**\nThe problem asks us to evaluate the given conditions logically.\n\n`;
        response += `**Steps:**\n1. Identify the core variables.\n2. Apply the relevant formulas or logical operators.\n3. Verify the result against constraints.\n\n`;
        response += `**Final Answer:**\nBased on standard principles, the solution is derived as **X** (placeholder).`;
      }
      else if (p.includes("email") || p.includes("letter")) {
        response += `Subject: Re: [Subject Here]\n\nDear [Name],\n\nI hope this email finds you well.\n\nI am writing to discuss the matter we spoke about recently. [Insert specific details here]. We believe this approach will yield the best results for all parties involved.\n\nLooking forward to your feedback.\n\nBest regards,\n[Your Name]`;
      }
      else if (p.includes("code") || p.includes("function")) {
        response += "```python\n# Offline Code Example\n\ndef process_data(data):\n    \"\"\"Processes input data securely\"\"\"\n    if not data:\n        return None\n    \n    processed = [d.strip().lower() for d in data]\n    return processed\n\n# Main execution\nif __name__ == '__main__':\n    result = process_data([' Item 1 ', 'ITEM 2'])\n    print(result)\n```";
      }
      else {
        response += `I understand you are asking about: "${prompt.substring(0, 50)}...".\n\nAs an AI assistant, I can help you structure your thoughts on this. Consider breaking down the problem into smaller steps: \n1. Define your goal.\n2. Gather resources.\n3. Execute and review.\n\nPlease check your internet connection or API configuration for live results.`;
      }

      resolve(response);
    }, 2000); // 2 second simulated delay
  });
};
