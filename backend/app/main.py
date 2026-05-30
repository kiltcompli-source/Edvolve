from fastapi import FastAPI
from app.api.v1 import quiz

app = FastAPI(title="Edvolve Backend")

# Include our Quiz and Tracing routes
app.include_router(quiz.router, prefix="/api/v1/quiz", tags=["Diagnostic"])

@app.get("/")
async def root():
    return {"message": "Edvolve API is evolving!"}