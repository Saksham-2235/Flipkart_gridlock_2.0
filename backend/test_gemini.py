import os
from google import genai
from dotenv import load_dotenv

load_dotenv()

print("Attempting to connect to Gemini...")
try:
    # Testing the primary key
    client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))
    response = client.models.generate_content(
        model='gemini-1.5-flash',
        contents='Reply with "System is online" if you receive this.'
    )
    print("SUCCESS: ", response.text)
except Exception as e:
    print("FAILED: ", str(e))