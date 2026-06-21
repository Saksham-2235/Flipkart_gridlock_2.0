import os
import time 
import traceback
from google import genai
from dotenv import load_dotenv

# load env vars (docker handles this via compose normally)
load_dotenv()

# sanity check api key
if not os.getenv("GEMINI_API_KEY"):
    print("CRITICAL WARNING: GEMINI_API_KEY is completely empty or missing in the active environment scope.")

try:
    # init gemini client (auto-picks up GEMINI_API_KEY from env)
    client = genai.Client()
except Exception as init_err:
    client = None
    print(f"Failed to initialize GenAI Client Wrapper: {init_err}")

def get_tactical_recommendation(event_cause: str, priority: str, severity: float, radius: int, start_time: str) -> str:
    """Gets tactical strategy from Gemini."""
    
    if not client:
        return "WARNING: AI Copilot offline. Standard operating procedures apply. Dispatch nearest traffic unit."
    
    # format payload safely
    prompt = f"""
    You are ATLAS, an AI tactical advisor for the Bengaluru Traffic Police.
    A traffic anomaly (either a live crisis or a scheduled future event) has been logged into the system.
    
    Incident Details:
    - Cause / Event Type: {str(event_cause)}
    - Priority: {str(priority)}
    - Start Time: {str(start_time)}
    - Severity Score: {float(severity)} / 1.0
    - Impact Radius: {int(radius)} meters

    If the Start Time is in the future, provide a PRE-DEPLOYMENT strategy (e.g., "Schedule barricades and traffic wardens 30 minutes prior to event start").
    If the Start Time is now/past, provide an IMMEDIATE DISPATCH strategy.
    
    Provide a concise, operational deployment strategy (maximum 2 sentences). 
    Do not use markdown, bullet points, or pleasantries. Output ONLY the raw tactical command.
    """
    
    # retry loop to dodge connection drops
    for attempt in range(3):
        try:
            response = client.models.generate_content(
                model='gemini-2.5-flash',
                contents=prompt
            )
            if response and response.text:
                return response.text.strip()
                
        except Exception as e:
            print(f"Network glitch on attempt {attempt + 1}. Retrying in 1 second...")
            time.sleep(1)
            
    print("\n--- 🚨 GEMINI API PIPELINE CRASHED AFTER 3 RETRIES 🚨 ---")
    return "AI Communication failure. Dispatch rapid response team to assess visually."
    
# COPILOT SECONDARY CLIENT

# init dedicated client for the chat interface
try:
    copilot_api_key = os.getenv("COPILOT_API_KEY")
    if copilot_api_key:
        copilot_client = genai.Client(api_key=copilot_api_key)
    else:
        copilot_client = None
        print("WARNING: COPILOT_API_KEY missing. Copilot tab will be offline.")
except Exception as init_err:
    copilot_client = None
    print(f"Failed to initialize secondary GenAI Client: {init_err}")

# copilot chat handler
def get_copilot_response(user_message: str, context: str = "") -> str:
    """Handles chat queries via secondary client."""
    if not copilot_client:
        return "SYSTEM ERROR: Secondary Copilot API key not configured in .env file."
    
    # system prompt for persona
    prompt = f"""
    You are ATLAS (Automated Traffic Logistics & Analysis System), a military-grade AI assistant for the Bengaluru City Traffic Police Command Center. 
    
    Keep your answers brief, operational, and highly tactical. 
    Do not use pleasantries. Use terminology like 'divert', 'containment', 'telemetry', and 'dispatch'.

    CURRENT INCIDENT CONTEXT (Focus your advice on this if the user asks about it):
    {context}
    
    Operator Query: {user_message}
    """
    
    # retry loop for copilot
    for attempt in range(3):
        try:
            response = copilot_client.models.generate_content(
                model='gemini-2.5-flash',
                contents=prompt
            )
            if response and response.text:
                return response.text.strip()
                
        except Exception as e:
            print(f"Copilot network glitch on attempt {attempt + 1}. Retrying in 1.5 seconds...")
            time.sleep(1.5)
            
    print("\n--- 🚨 COPILOT API CRASHED AFTER 3 RETRIES 🚨 ---")
    return "COMMUNICATION FAILURE: ATLAS neural link degraded. Please try again."