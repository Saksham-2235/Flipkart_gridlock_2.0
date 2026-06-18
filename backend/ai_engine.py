import os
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


def get_tactical_recommendation(event_cause: str, priority: str, severity: float, radius: int) -> str:
    """Sends incident data to Gemini and returns a tactical deployment strategy."""
    
    if not client:
        return "WARNING: AI Copilot offline. Standard operating procedures apply. Dispatch nearest traffic unit."
    
    # Clean string fields to prevent unexpected payload structural breakages
    prompt = f"""
    You are ATLAS, an AI tactical advisor for the Bengaluru Traffic Police.
    A traffic anomaly has just been logged into the system.
    
    Incident Details:
    - Cause: {str(event_cause)}
    - Priority: {str(priority)}
    - Severity Score: {float(severity)} / 1.0
    - Impact Radius: {int(radius)} meters
    
    Provide a concise, operational deployment strategy (maximum 2 sentences). 
    Suggest specific resource allocations (e.g., tow trucks, water pumps, traffic wardens, barricades) based on the cause.
    Do not use markdown, bullet points, or pleasantries. Output ONLY the raw tactical command.
    """
    
    try:
        response = client.models.generate_content(
            model='gemini-2.5-flash',
            contents=prompt
        )
        
        if not response or not response.text:
            raise ValueError("Empty or null response payload returned from the Google generation channel.")
            
        return response.text.strip()

    except Exception as e:
        # This will print the raw, unedited crash log to your Docker terminal if it fails again
        print("\n--- 🚨 GEMINI API PIPELINE CRASH TRACEBACK 🚨 ---")
        traceback.print_exc()
        print("---------------------------------------------------\n")
        return "AI Communication failure. Dispatch rapid response team to assess visually."