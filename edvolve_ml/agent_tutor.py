# agent_tutor.py
from typing import Dict, Any, List
from langchain_core.prompts import ChatPromptTemplate
from langchain_openai import ChatOpenAI, OpenAIEmbeddings
from langchain_community.vectorstores import PGVector
from config import Config

class AgenticTutorService:
    def __init__(self, tenant_id: str):
        self.tenant_id = tenant_id
        self.embeddings = OpenAIEmbeddings(openai_api_key=Config.OPENAI_API_KEY)
        
        # Initialize an adaptive, low-latency conversational model
        self.llm = ChatOpenAI(
            model="gpt-4o-mini",
            temperature=0.3,
            openai_api_key=Config.OPENAI_API_KEY
        )
        
        # Enforce strict multi-tenant boundary parameters
        self.connection_string = Config.DATABASE_URL
        self.collection_name = f"tenant_{tenant_id}_embeddings"

    def _initialize_scoped_vector_store(self) -> PGVector:
        return PGVector(
            embedding_function=self.embeddings,
            collection_name=self.collection_name,
            connection_string=self.connection_string
        )

    def generate_tutor_response(
        self,
        student_profile: Dict[str, Any],
        current_lesson: Dict[str, Any],
        student_message: str,
        chat_history: List[Any] = []
    ) -> str:
        """
        Queries tenant-isolated vector documents to generate a tailored pedagogical response.
        Ensures that learning gaps are always framed as 'Opportunities for Growth'.
        """
        vector_store = self._initialize_scoped_vector_store()
        search_context = f"Topic: {current_lesson.get('topic', '')}. Instruction: {student_message}"
        
        try:
            matched_docs = vector_store.similarity_search(search_context, k=2)
            curriculum_context_str = "\n".join([doc.page_content for doc in matched_docs])
        except Exception:
            curriculum_context_str = "Standard platform foundation guidelines apply."

        # System instructions enforcing Edvolve's core warm, supportive identity guidelines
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