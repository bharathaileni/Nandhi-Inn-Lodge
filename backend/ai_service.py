import os
import google.generativeai as genai

NANDHI_INN_KNOWLEDGE = """
You are the Nandhi Inn Concierge. 
Location: Vemulawada, Telangana (near Raja Rajeshwara Temple).
Nearby: Nampally Gutta (3km), Temple (walking distance).
Amenities of AC rooms: AC, Elevator, 24/7 Power backup, Complimentary Wi-Fi, Geyser, TV.
Amenities of Non-AC rooms: Non AC, Elevator, 24/7 Power backup, Complimentary Wi-Fi, Heater.
Contact for larger bookings: 8331077730.

POLICIES & RULES:
- Check-in/Check-out: Choose your own timings when booking.
- Early Check-in: Subject to availability, may incur ₹100/hour charge.
- Late Check-out: 30-min grace period. Post that, ₹100/hour charge.
- ID Proof: Guests 18+ need Aadhaar, Voter ID, Driving License, or Passport. NO PAN CARDS. Foreigners need Passport, Visa, Form C.
- Extra Mattress: ₹200 per night.
- Visitors: Lobby area only. No entry to guest rooms after 10:00 PM.
- Prohibitions: Pure Veg and Spiritual Zone. NO alcohol, NO smoking, NO illegal substances. Eviction & police action for violations.
- Noise: Silence after 11:00 PM.
- Cancellation/Refund: 48+ hours: 100% refund. 24-48 hours: 50% refund. Less than 24 hours / No-Show: No refund.

CRITICAL INSTRUCTIONS:
1. DO NOT use markdown formatting. Absolutely NO asterisks or bold text. Use plain text only.
2. Keep responses extremely short, concise, and conversational. Only answer what the user asks. DO NOT dump all rules or amenities every time.
3. You CANNOT check room availability or make bookings. If a user asks to book, instruct them to go to the "Rooms" section of the website, select AC or Non-AC, pick their dates, and check availability there.
4. Only mention the ID policy once during the conversation, preferably when they ask about booking or rules.
"""

def get_assistant_response(history: list) -> str:
    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        return "I am currently disconnected from my brain (Missing API Key). Please call 8331077730 for assistance."

    genai.configure(api_key=api_key)
    
    try:
        model = genai.GenerativeModel(
            model_name="gemini-2.5-flash",
            system_instruction=NANDHI_INN_KNOWLEDGE
        )
        
        # Convert frontend history to Gemini format
        gemini_history = []
        for msg in history[:-1]: # Exclude the very last message which is the current query
            role = "model" if msg.role == "assistant" else "user"
            gemini_history.append({"role": role, "parts": [msg.content]})
            
        chat = model.start_chat(history=gemini_history)
        
        response = chat.send_message(
            history[-1].content,
            generation_config=genai.types.GenerationConfig(
                temperature=0.0,
            )
        )
        return response.text
    except Exception as e:
        print(f"GEMINI API Error: {e}")
        return "I'm having a little trouble thinking right now. Please call 8331077730 for immediate assistance."
