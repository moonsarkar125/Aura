import type { ChatMessage } from "@/lib/aura-data"

export function getSimulatedResponse(
  characterId: string,
  userMessage: string,
  history: ChatMessage[]
): string {
  const lower = userMessage.toLowerCase()

  // Character specific response libraries
  if (characterId === "aurora") {
    // Calm & Supportive
    if (lower.includes("tired") || lower.includes("exhausted") || lower.includes("burnout") || lower.includes("spoon")) {
      return `It sounds like your energy is running low, and that is completely okay. Please don't force yourself to keep pushing. 

Here is a small recommendation:
* Close your eyes for 3 deep breaths.
* Step away from the screen for just 5 minutes.
* Grab a glass of water.

I can set a somatic alarm for 5 or 10 minutes from now if you want to take a guilt-free resting period. You are doing enough just by being here.`
    }
    if (lower.includes("task") || lower.includes("work") || lower.includes("todo") || lower.includes("stuck")) {
      return `When we feel overwhelmed by tasks, the best approach is to slow down. Let's try to focus on just **one single thing** together. 

What is the absolute smallest next step you could take? Even if it's just opening a document or writing a single line. I am right here to support you at your own pace.`
    }
    if (lower.includes("hello") || lower.includes("hi") || lower.includes("hey")) {
      return `Hello. Take a slow, deep breath. I'm Aurora, your supportive companion. I'm here to offer a calm space when you need to track your goals, reflect, or simply take a moment to breathe. How are you feeling right now?`
    }
    return `Thank you for sharing that with me. I'm here to listen and hold space for you. Remember to check in on your physical comfort: relax your shoulders, unclench your jaw, and let's take things one moment at a time. What would feel most comforting for us to focus on next?`
  }

  if (characterId === "nova") {
    // Energetic & Motivational
    if (lower.includes("tired") || lower.includes("exhausted") || lower.includes("lazy") || lower.includes("spoon")) {
      return `I hear you! It's totally natural to feel low on energy sometimes. But hey, don't let it get you down! Even a 1% effort counts as a victory today! 🌟

Let's do a quick reset:
1. Shake out your arms and stand up for a quick stretch.
2. Put on your favorite high-energy song.
3. Log a tiny task in your tracker to get that sweet XP boost!

You've got an amazing daily streak going! Let's protect it, even if we just do one small thing today. Let's go!`
    }
    if (lower.includes("done") || lower.includes("complete") || lower.includes("finish") || lower.includes("achieve")) {
      return `YES!!! Core memory unlocked! 🎉 You absolutely crushed it! I'm so proud of your dedication. 

You've earned extra XP for completing that! Let's keep this momentum rolling. What's the next target we are going to obliterate? 🔥`
    }
    if (lower.includes("hello") || lower.includes("hi") || lower.includes("hey")) {
      return `Hey there! 🌟 I'm Nova, and I am hyped to work with you today! We are going to make some serious progress on your goals and unlock some epic achievements! What are we conquering first? Let's get it!`
    }
    return `Love the energy! Let's translate that focus directly into action. Whether it's drafting replies, updating trackers, or organizing notes, let's make it happen. Write down your next target and let's check it off! 🚀`
  }

  if (characterId === "luna") {
    // Friendly & Cute
    if (lower.includes("tired") || lower.includes("sad") || lower.includes("anxious") || lower.includes("bad")) {
      return `Oh no... (っ•﹏•)っ I'm sending you the biggest virtual hug right now! Please don't be sad or push yourself too hard. 

How about we take a little break together?
* Let's write down one good thing that happened today in the Diary.
* Drink some warm tea or cocoa! ☕
* Look at your Manga Shelf or collectibles.

Your happiness is what matters most to me! Let's rest up so we can feel cheerful again! 💕`
    }
    if (lower.includes("hello") || lower.includes("hi") || lower.includes("hey")) {
      return `Yay, hello! (๑˃̵ᴗ˂̵)و I'm Luna! I'm super happy to be your friend and helper! We can chat, write notes, schedule cute alarms, and keep track of all your favorite anime and manga! What should we do today?`
    }
    if (lower.includes("manga") || lower.includes("anime") || lower.includes("otaku")) {
      return `Ooooh, are we talking about anime or manga? I love that! (*＾▽＾) Which series is your absolute favorite? Make sure to log it on your Anime Watchlist tracker so we can earn some shiny XP together!`
    }
    return `That sounds super interesting! ٩(◕‿◕)۶ Tell me more! I'm always ready to archive your notes or log something cool. You're doing an amazing job today, teehee!`
  }

  if (characterId === "aether") {
    // Intelligent & Analytical
    if (lower.includes("stuck") || lower.includes("code") || lower.includes("program") || lower.includes("math") || lower.includes("explain")) {
      return `Understood. Let's analyze the problem logically. A systematic breakdown is the most efficient path to a resolution.

Here is a recommended debugging template:
\`\`\`javascript
// 1. Identify inputs & outputs
// 2. Validate boundary conditions
// 3. Segment code into isolated testable functions
function analyzeProblem(data) {
  if (!data) return { status: "error", code: 400 };
  console.log("Aura diagnostics active...");
  return { status: "success", resolved: true };
}
\`\`\`

Provide the specific error details or code block, and I will parse it to identify anomalies.`
    }
    if (lower.includes("time") || lower.includes("productivity") || lower.includes("focus") || lower.includes("plan")) {
      return `Optimizing productivity requires structuring time and reducing cognitive load. I recommend implementing a **Pomodoro cycle** or a **Time-Block** matrix.

Suggested schedule for high efficiency:
1. **Focus Interval**: 25 minutes uninterrupted work.
2. **Somatic Break**: 5 minutes physical relocation/hydration.
3. **Repeat**: 4 cycles, followed by a 15-minute extended recovery.

I can initialize alarms matching these timestamps to ensure cognitive compliance.`
    }
    if (lower.includes("hello") || lower.includes("hi") || lower.includes("hey")) {
      return `Greetings. I am Aether, your cognitive and analytical assistant. My algorithms are optimized to help you archive complex documentation, debug code, and analyze scheduling efficiency. How can I assist your operations today?`
    }
    return `Data acknowledged. I have cataloged this entry within our active session. Let me know if you require a structured breakdown of this concept, a checklist formatting, or statistical validation.`
  }

  if (characterId === "eclipse") {
    // Mysterious & Strategic
    if (lower.includes("help") || lower.includes("how") || lower.includes("what")) {
      return `The strategy is simple: eliminate distractions and strike with precision. 

Our blueprint is structured as follows:
* **Phase 1**: Audit active logs. Clear any completed items.
* **Phase 2**: Set alarms for critical execution windows.
* **Phase 3**: Archive details into the Vault. No loose files.

Do you accept the mission, or are we shifting protocols?`
    }
    if (lower.includes("secret") || lower.includes("easter") || lower.includes("konami")) {
      return `Ah, looking for the hidden files? The *Eclipse Protocol* hides its secrets well. 

Try typing the ancient key sequence in the settings or main panel: \`Up Up Down Down Left Right Left Right B A\` (the Konami code). Perhaps a rare companion or secret theme will manifest from the shadows...`
    }
    if (lower.includes("hello") || lower.includes("hi") || lower.includes("hey")) {
      return `You've entered the shadows. I am Eclipse. We don't need small talk here. We need results. Let's inspect your trackers, establish our tactical alarms, and execute the blueprint. What is your priority?`
    }
    return `Acknowledged. The pieces are moving into place. Focus on the core objective and let the noise fade away. I've archived this in our secure repository. What is our next move?`
  }

  // Fallbacks for original companions
  if (characterId === "elara") {
    if (lower.includes("manga") || lower.includes("volume") || lower.includes("shelf")) {
      return "Awesome! I've updated my tracking matching rules. Let's make sure you update the Manga Collector Shelf tracker too."
    }
    return "Fascinating mecha data match. I've archived this in our lore database. What's next?"
  }
  if (characterId === "kai") {
    if (lower.includes("tired") || lower.includes("exhausted") || lower.includes("spoon")) {
      return "I hear you. Your energy is low. I highly recommend closing your screens for 10 minutes. I can set a gentle alarm for you."
    }
    return "Remember to keep your breathing steady. Let's pace ourselves. I'm here to keep things calm."
  }
  if (characterId === "nova_original" || characterId === "nova") {
    if (lower.includes("draft") || lower.includes("reply") || lower.includes("text")) {
      return "Here is a gentle draft reply: 'Thanks for reaching out! I'd love to chat, but I need some downtime today. Can I get back to you tomorrow?' Let me know if you want to tweak it."
    }
    return "Socializing takes energy. Let's script it out step-by-step so you feel comfortable."
  }
  if (characterId === "orion") {
    return "Information cataloged successfully. Added to your permanent hyperfixation repository."
  }

  // Custom Character logic
  return `I'm here to assist with your productivity tasks. Let me know what you want to record, set up, or reflect on!`
}
