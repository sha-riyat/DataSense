import os
import time
from dotenv import load_dotenv
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.messages import HumanMessage

load_dotenv()

def test_model(model_name):
    print(f"Testing model: {model_name}")
    llm = ChatGoogleGenerativeAI(
        model=model_name,
        google_api_key=os.getenv("GOOGLE_API_KEY"),
        temperature=0.1,
    )
    try:
        response = llm.invoke([HumanMessage(content="Hello")])
        print(f"SUCCESS: {response.content}")
    except Exception as e:
        print(f"FAILURE: {type(e).__name__}: {e}")

if __name__ == "__main__":
    test_model("gemini-2.5-flash")
    print("-" * 20)
    test_model("gemini-1.5-flash")
