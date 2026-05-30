# group_engine.py
import numpy as np
from typing import List, Dict, Any

def calculate_collective_coverage(profiles: List[Dict[str, Any]]) -> float:
    """
    Computes the collective group coverage score across all concepts to 
    ensure peer assistance options are fully maximized.
    """
    if not profiles:
        return 0.0
    
    all_topics = profiles[0]['mastery'].keys()
    max_scores = []
    
    for topic in all_topics:
        topic_scores = [student['mastery'].get(topic, 0.0) for student in profiles]
        max_scores.append(max(topic_scores))
        
    return float(np.mean(max_scores) * 100)

def form_complementary_groups(active_pool: List[Dict[str, Any]], group_size: int = 3) -> List[Dict[str, Any]]:
    """
    Optimizes workspace distribution by grouping students with complementary profiles.
    Matches students facing specific conceptual gaps with peers who have achieved a 
    mastery level of 80%+ on that topic.
    """
    # Sort students by average mastery ascending so that vulnerable student anchors are grouped first
    pool = sorted(active_pool, key=lambda x: float(np.mean(list(x['mastery'].values()))))
    optimized_groups = []
    
    while len(pool) >= group_size:
        anchor = pool.pop(0) # Select the primary student anchor
        # Find their main opportunity area (lowest performance metric)
        vulnerability_topic = min(anchor['mastery'], key=anchor['mastery'].get)
        
        # Locate an optimized peer leader who has surpassed the 80% mastery threshold
        designated_lead = None
        for candidate in pool:
            if candidate['mastery'].get(vulnerability_topic, 0.0) >= 0.80:
                designated_lead = candidate
                break
                
        if designated_lead:
            pool.remove(designated_lead)
            # Pull the next available peer to round out the triad
            third_peer = pool.pop(0)
            assigned_triad = [anchor, designated_lead, third_peer]
            
            optimized_groups.append({
                "members": [student['id'] for student in assigned_triad],
                "coverage_score": calculate_collective_coverage(assigned_triad),
                "designated_lead": designated_lead['id'],
                "focus_opportunity_topic": vulnerability_topic
            })
        else:
            # Fallback configuration: build a group with the next available match if no optimal leader is found
            next_available_peer = pool.pop(0) if pool else None
            assigned_pair = [anchor, next_available_peer] if next_available_peer else [anchor]
            
            optimized_groups.append({
                "members": [student['id'] for student in assigned_pair],
                "coverage_score": calculate_collective_coverage(assigned_pair),
                "designated_lead": None,
                "focus_opportunity_topic": vulnerability_topic
            })
            
    # Clean up and group any remaining students from the pool
    if pool:
        optimized_groups.append({
            "members": [student['id'] for student in pool],
            "coverage_score": calculate_collective_coverage(pool),
            "designated_lead": None,
            "focus_opportunity_topic": "General Platform Review"
        })
        pool.clear()
        
    return optimized_groups