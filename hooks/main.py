import logging
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import uvicorn
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse

# Assuming your BFA instance is created in a way that can be imported.
# Let's adjust the conceptual bfa/main.py to make bfa_instance accessible.
from bfa.main import bfa_instance

logging.basicConfig(level=logging.INFO)

app = FastAPI()

# --- CORS Middleware ---
# This allows your frontend (e.g., running on localhost:3000) to communicate with this API.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, restrict this to your frontend's domain
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class KnowledgeQuery(BaseModel):
    question: str

@app.post("/api/query-knowledge")
async def query_knowledge(query: KnowledgeQuery):
    """
    API endpoint to allow the frontend to query the unified knowledge pool.
    """
    try:
        logging.info(f"Received knowledge query: {query.question}")
        context = await bfa_instance.knowledge.query_knowledge_pool(query.question)
        return {"context": context}
    except Exception as e:
        logging.error(f"Error during knowledge query: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail="An error occurred while querying the knowledge base.")

# --- Serve Static Frontend Files ---
# This must be placed after all your API routes.
# It assumes your built React app is in a folder named 'dist' at the project root.
app.mount("/assets", StaticFiles(directory="dist/assets"), name="assets")

@app.get("/{full_path:path}")
async def serve_react_app(full_path: str):
    """
    Serves the index.html for any path not matched by an API route.
    """
    return FileResponse("dist/index.html")