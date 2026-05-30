# agent_tutor.py
import os
from typing import Dict, Any, List
from langchain_core.prompts import ChatPromptTemplate
from langchain_google_genai import ChatGoogleGenerativeAI, GoogleGenerativeAIEmbeddings
from langchain_community.vectorstores import SupabaseVectorStore
from supabase_config import Config
from supabase import create_client, Client

class AgenticTutorService:
    def __init__(self, tenant_id: str):
        self.tenant_id = tenant_id
        
        # 1. Initialize text embedding model using the stable v1 API path
        self.embeddings = GoogleGenerativeAIEmbeddings(
            model="text-embedding-004",
            google_api_key=Config.GEMINI_API_KEY,
            client_options={"api_version": "v1"}
        )
        
        # 2. Swap the conversational layer to Gemini 1.5 Flash using the stable v1 API path
        self.llm = ChatGoogleGenerativeAI(
            model="gemini-1.5-flash",
            temperature=0.3,
            google_api_key=Config.GEMINI_API_KEY,
            client_options={"api_version": "v1"}
        )
        
        supabase_url = os.getenv("SUPABASE_URL", "")
        supabase_key = os.getenv("SUPABASE_SERVICE_ROLE_KEY", "")
        self.supabase_client: Client = create_client(supabase_url, supabase_key)

    def _initialize_vector_store(self) -> SupabaseVectorStore:
        return SupabaseVectorStore(
            client=self.supabase_client,
            embedding=self.embeddings,
            table_name="documents",
            query_name="match_documents"
        )

    def generate_tutor_response(
        self,
        student_profile: Dict[str, Any],
        current_lesson: Dict[str, Any],
        student_message: str,
        chat_history: List[Any] = []
    ) -> str:
        vector_store = self._initialize_vector_store()
        search_context = f"Topic: {current_lesson.get('topic', '')}. Query: {student_message}"
        
        try:
            matched_docs = vector_store.similarity_search(
                search_context, 
                k=2,
                filter={"tenant_id": self.tenant_id} 
            )
            curriculum_context_str = "\n".join([doc.page_content for doc in matched_docs])
        except Exception as e:
            print(f"[Supabase Search Error]: {e}")
            curriculum_context_str = "Standard platform foundation guidelines apply."

        system_prompt_blueprint = """
        You are Edvolve AI, the personalized learning assistant.
        Your persona profile parameters: Intelligent, warm, confident, forward-thinking. Never cold or robotic.

        Tailor your responses based on the individual student's learning metrics:
        - Active Learning Style Context: {learning_style}
        - Core Lesson Objective: {lesson_title}
        - Opportunities for Growth: {weaknesses}

        CRITICAL PEDAGOGICAL POLICY: When a student encounters conceptual gaps or mistakes, 
        explicitly reframe them as an 'Opportunity' with an upward-climbing growth trajectory.
        Never frame outcomes as failures or use negative evaluation language.
        Build clear conceptual bridges and step-by-step analogies to make complex topics intuitive.

        Tenant Isolated Curriculum Reference Material:
        {context}
        """

        prompt_template = ChatPromptTemplate.from_messages([
            ("system", system_prompt_blueprint),
            ("placeholder", "{history}"),
            ("human", "{student_input}")
        ])

        execution_chain = prompt_template | self.llm

        response = execution_chain.invoke({
            "learning_style": student_profile.get("detected_style", "Balanced Contextual Learner"),
            "lesson_title": current_lesson.get("title", "Core Engineering Block"),
            "weaknesses": ", ".join(student_profile.get("weak_topics", ["General Optimization Concepts"])),
            "context": curriculum_context_str,
            "history": chat_history,
            "student_input": student_message
        })

        return response.content