import os
import time 
import traceback
from google import genai
from dotenv import load_dotenv

# Load local variables if running outside Docker (Docker handles this via docker-compose env_file)
load_dotenv()

# Double check initialization parameters safely
if not os.getenv("GEMINI_API_KEY"):
    print("CRITICAL WARNING: GEMINI_API_KEY is completely empty or missing in the active environment scope.")

try:
    # By passing NO arguments, the SDK natively hooks into the environment variable GEMINI_API_KEY.
    # This enables automated cryptographic handshake cycling across multi-session API posts.
    client = genai.Client()
except Exception as init_err:
    client = None
    print(f"Failed to initialize GenAI Client Wrapper: {init_err}")


def get_tactical_recommendation(event_cause: str, priority: str, severity: float, radius: int, start_time: str) -> str:
    """Sends incident data to Gemini and returns a tactical deployment strategy."""
    
    if not client:
        return "WARNING: AI Copilot offline. Standard operating procedures apply. Dispatch nearest traffic unit."
    
    # Clean string fields to prevent unexpected payload structural breakages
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
    
    # try:
    #     response = client.models.generate_content(
    #         model='gemini-2.5-flash',
    #         contents=prompt
    #     )
        
    #     if not response or not response.text:
    #         raise ValueError("Empty or null response payload returned from the Google generation channel.")
            
    #     return response.text.strip()

    # except Exception as e:
    #     # This will print the raw, unedited crash log to your Docker terminal if it fails again
    #     print("\n--- 🚨 GEMINI API PIPELINE CRASH TRACEBACK 🚨 ---")
    #     traceback.print_exc()
    #     print("---------------------------------------------------\n")
    #     return "AI Communication failure. Dispatch rapid response team to assess visually."

    # 3-Attempt Resilience Loop to beat Errno 104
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
    
# =================================================================
# ATLAS COPILOT: DUAL-CLIENT ARCHITECTURE
# =================================================================

# 1. Initialize the secondary client strictly for the chat interface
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

# 2. The new function to handle conversational queries
def get_copilot_response(user_message: str, context: str = "") -> str:
    """Routes conversational queries to the secondary Gemini client."""
    if not copilot_client:
        return "SYSTEM ERROR: Secondary Copilot API key not configured in .env file."
    
    # System prompt to give the AI its persona
    prompt = f"""
    You are ATLAS (Automated Traffic Logistics & Analysis System), a military-grade AI assistant for the Bengaluru City Traffic Police Command Center. 
    
    Keep your answers brief, operational, and highly tactical. 
    Do not use pleasantries. Use terminology like 'divert', 'containment', 'telemetry', and 'dispatch'.

    CURRENT INCIDENT CONTEXT (Focus your advice on this if the user asks about it):
    {context}
    
    Operator Query: {user_message}
    """
    
    # try:
    #     # Using 2.5-flash here for raw speed (if it's show stopping, we can switch to 2.5 or 1.5 which are more robust but slightly slower)
    #     response = copilot_client.models.generate_content(
    #         model='gemini-1.5-flash',
    #         contents=prompt
    #     )
        
    #     # if not response or not response.text:
    #     #     raise ValueError("Empty response payload.")
            
    #     return response.text.strip()

    # except Exception as e:
    #     print("\n--- 🚨 COPILOT API CRASH 🚨 ---")
    #     # traceback.print_exc()
    #     # print("-----------------------------------\n")
    #     return "COMMUNICATION FAILURE: ATLAS neural link degraded. Please try again."

    # 3-Attempt Resilience Loop to beat Errno 104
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