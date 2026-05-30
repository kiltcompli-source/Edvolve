# test_architecture.py
import torch
from models import DeepKnowledgeTracer
from group_engine import form_complementary_groups

def verify_ai_ml_suite():
    print("=== [1/2] Verifying Deep Knowledge Tracing Vector Logic ===")
    # Initialize DKT engine assuming a 10-concept space and a 32-dimension hidden layer
    dkt_engine = DeepKnowledgeTracer(num_concepts=10, hidden_dim=32)
    
    # Simulate a batch of 2 students, sequence tracking duration of 4 iterations, 20 vector interaction inputs
    mock_student_tensors = torch.randn(2, 4, 20)
    with torch.no_grad():
        prediction_matrix = dkt_engine(mock_student_tensors)
    
    print(f"✓ PyTorch Tensor Forward-Pass Operational. Output Shape: {prediction_matrix.shape}\n")

    print("=== [2/2] Verifying Peer Group Triad Optimization Heuristics ===")
    mock_student_pool = [
        {"id": "stu_01", "mastery": {"Python": 0.15, "Statistics": 0.85, "Linear_Algebra": 0.40}},
        {"id": "stu_02", "mastery": {"Python": 0.90, "Statistics": 0.30, "Linear_Algebra": 0.50}},
        {"id": "stu_03", "mastery": {"Python": 0.45, "Statistics": 0.40, "Linear_Algebra": 0.88}},
        {"id": "stu_04", "mastery": {"Python": 0.82, "Statistics": 0.20, "Linear_Algebra": 0.30}}
    ]
    
    grouped_results = form_complementary_groups(mock_student_pool, group_size=3)
    for index, workspace in enumerate(grouped_results):
        print(f"  → Cluster Group #{index + 1}: {workspace['members']}")
        print(f"    - Lead Target Area: {workspace['focus_opportunity_topic']}")
        print(f"    - Collective Coverage Matrix Score: {workspace['coverage_score']:.2f}%")

if __name__ == "__main__":
    verify_ai_ml_suite()