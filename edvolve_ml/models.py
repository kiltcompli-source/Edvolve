# models.py
import torch
import torch.nn as nn
from typing import List, Dict, Any
from supabase_config import supabase_db_manager as db_manager

class DeepKnowledgeTracer(nn.Module):
    def __init__(self, num_concepts: int, hidden_dim: int):
        """
        Deep Knowledge Tracing (DKT) via a Long Short-Term Memory Network.
        Input features dimension = num_concepts * 2.
        First half of indices represent an incorrect answer for a specific concept; 
        the second half denotes a correct answer.
        """
        super(DeepKnowledgeTracer, self).__init__()
        self.num_concepts = num_concepts
        self.input_dim = num_concepts * 2
        self.hidden_dim = hidden_dim
        
        self.lstm = nn.LSTM(self.input_dim, self.hidden_dim, batch_first=True)
        self.fc = nn.Linear(self.hidden_dim, num_concepts)
        self.sigmoid = nn.Sigmoid()

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        """
        Forward Pass.
        :param x: Interaction tensors matching shape: (batch_size, sequence_length, input_dim)
        :return: Probabilities matrix matching shape: (batch_size, sequence_length, num_concepts)
        """
        lstm_out, _ = self.lstm(x)
        logits = self.fc(lstm_out)
        return self.sigmoid(logits)

def execute_comprehension_trace(tenant_id: str, course_id: str, concept_failed_id: str) -> List[Dict[str, Any]]:
    """
    Backtracks through the tenant's Neo4j schema tree when a student hits an Opportunity point.
    Traverses 1 to 2 prerequisite levels upward to spot exactly where comprehension broke down.
    """
    driver = db_manager.get_neo4j_driver()
    
    # Cyber-secure cypher mapping traversing strict multi-tenant course graph networks
    query = """
    MATCH (c:Concept {id: $concept_failed_id, course_id: $course_id, tenant_id: $tenant_id})
    MATCH (c)-[:REQUIRES*1..2]->(prereq:Concept)
    RETURN DISTINCT prereq.id AS id, prereq.name AS name
    """
    
    prerequisites = []
    try:
        with driver.session() as session:
            result = session.run(
                query, 
                concept_failed_id=concept_failed_id, 
                course_id=course_id, 
                tenant_id=tenant_id
            )
            for record in result:
                prerequisites.append({
                    "concept_id": record["id"],
                    "concept_name": record["name"],
                    "design_frame": "OPPORTUNITY_AMBER" # Map to brand hex requirements
                })
    except Exception as e:
        print(f"[Engine Error] Failed tracing graph nodes for tenant {tenant_id}: {e}")
        
    return prerequisites