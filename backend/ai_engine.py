import os
from google import genai
from dotenv import load_dotenv

# Load variables from .env
load_dotenv()

# Get the key
api_key = os.getenv("GEMINI_API_KEY")

# Initialize the new Client
if api_key:
    client = genai.Client(api_key=api_key)
else:
    client = None
    print("CRITICAL WARNING: GEMINI_API_KEY not found in .env")

def get_tactical_recommendation(event_cause: str, priority: str, severity: float, radius: int) -> str:
    """Sends incident data to Gemini and returns a tactical deployment strategy."""
    
    # Fallback in case the API key is missing
    if not client:
        return "WARNING: AI Copilot offline. Standard operating procedures apply. Dispatch nearest traffic unit."
    
    # The "System Prompt" - This forces Gemini to act like a military/police advisor
    prompt = f"""
    You are ATLAS, an AI tactical advisor for the Bengaluru Traffic Police.
    A traffic anomaly has just been logged into the system.
    
    Incident Details:
    - Cause: {event_cause}
    - Priority: {priority}
    - Severity Score: {severity} / 1.0 (Higher is worse)
    - Impact Radius: {radius} meters
    
    Provide a concise, operational deployment strategy (maximum 2 sentences). 
    Suggest specific resource allocations (e.g., tow trucks, water pumps, traffic wardens, barricades) based on the cause.
    Do not use markdown, bullet points, or pleasantries. Output ONLY the raw tactical command.
    """
    
    try:
        # The new SDK syntax for generating content
        response = client.models.generate_content(
            model='gemini-2.5-flash',
            contents=prompt
        )
        return response.text.strip()
    except Exception as e:
        print(f"Gemini API Error: {e}")
        return "AI Communication failure. Dispatch rapid response team to assess visually."