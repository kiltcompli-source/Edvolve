# ingest_pipeline.py
from typing import List
from pydantic import BaseModel, Field
from langchain_openai import ChatOpenAI
from config import Config

class ConceptGraphNode(BaseModel):
    id: str = Field(description="Unique string slug identifying the concept, e.g., 'backpropagation-foundations'")
    name: str = Field(description="Clear, readable concept or granular skill name")
    prerequisites: List[str] = Field(description="List of prerequisite Concept IDs that must be completed first")
    estimated_minutes: int = Field(description="Estimated time allocation window required to process this node")

class StructuredCourseOutline(BaseModel):
    course_name: str = Field(description="Comprehensive formal name of the parsed educational track")
    modules: List[str] = Field(description="High-level structural module blocks or milestones")
    concept_dependency_graph: List[ConceptGraphNode] = Field(description="Topological array mapping curriculum prerequisites")

class CurriculumIngestionPipeline:
    def __init__(self):
        # High-capability parser model configured with a low temperature for strict structural extraction
        self.llm = ChatOpenAI(
            model="gpt-4o",
            temperature=0.1,
            openai_api_key=Config.OPENAI_API_KEY
        )

    def extract_curriculum_blueprint(self, raw_document_text: str) -> StructuredCourseOutline:
        """
        Parses raw text from course materials or manuals into structured compliance schemas.
        Generates a clean topological map of concept dependencies.
        """
        extraction_prompt_blueprint = """
        Analyze the provided unstructured textbook, course syllabus, or educational reference material.
        Deconstruct this content into a well-defined, multi-tenant compatible learning curriculum blueprint.
        
        Isolate every individual concept, map out its strict prerequisite dependencies, 
        and determine the appropriate time allocations for the learning path.
        The output must strictly conform to the structural properties of the requested JSON schema layout.
        """

        structured_output_llm = self.llm.with_structured_output(StructuredCourseOutline)
        
        extracted_blueprint = structured_output_llm.invoke([
            ("system", extraction_prompt_blueprint),
            ("human", raw_document_text)
        ])
        
        return extracted_blueprint